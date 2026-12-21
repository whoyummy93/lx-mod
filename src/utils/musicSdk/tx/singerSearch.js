import { signRequest } from './utils'
import musicSearch from './musicSearch'

// search_type: 0=单曲 1=歌手 2=专辑 7=歌单（实测只有 1 返回 singer 列表）
const SEARCH_TYPE_SINGER = 1
// GetSingerSongList 服务端固定返回 30 条（number 被忽略），翻页靠 begin 偏移
const SINGER_SONG_PAGE_SIZE = 30

const buildComm = () => ({
  _channelid: '0',
  _os_version: '6.2.9200-2',
  ct: '19',
  cv: '2151',
  guid: '1F70E520B2EAA7D25E11760783C53CA9',
  patch: '118',
  psrf_access_token_expiresAt: 0,
  psrf_qqaccess_token: '',
  psrf_qqopenid: '',
  psrf_qqunionid: '',
  tmeAppID: 'qqmusic',
  tmeLoginType: 0,
  uin: '0',
  wid: '7223299733393904640',
})

// 32 位大写 hex GUID + 5 位补零随机数
const getSearchId = () => {
  let guid = ''
  for (let i = 0; i < 32; i++) guid += Math.floor(Math.random() * 16).toString(16)
  return guid.toUpperCase() + String(Math.floor(Math.random() * 100000)).padStart(5, '0')
}

const request = (module, method, param) => {
  return signRequest({
    comm: buildComm(),
    [module]: { module, method, param },
  }).then(({ body, statusCode }) => {
    if (statusCode !== 200 || !body) throw new Error('请求失败')
    const req = body[module] ?? body.req
    if (!req || body.code !== 0 || req.code !== 0) throw new Error('请求失败')
    return req.data
  })
}

const toImgUrl = singerMid => singerMid
  ? `https://y.gtimg.cn/music/photo_new/T001R500x500M000${singerMid}.jpg`
  : ''

export default {
  limit: 30,
  total: 0,
  page: 0,
  allPage: 1,
  source: 'tx',

  /**
   * 搜索歌手
   * @returns {Promise<{list: LX.Singer.Item[], total: number, allPage: number, limit: number, source: 'tx'}>}
   */
  async search(keyword, page = 1, limit) {
    if (limit == null) limit = this.limit

    const data = await request('music.search.SearchCgiService', 'DoSearchForQQMusicDesktop', {
      grp: 1,
      num_per_page: limit,
      page_num: page,
      query: keyword,
      remoteplace: 'txt.newclient.top',
      search_type: SEARCH_TYPE_SINGER,
      searchid: getSearchId(),
    })

    const rawList = data?.body?.singer?.list ?? []
    const list = rawList.map(item => {
      const singerId = String(item.singerID || '')
      return {
        id: `tx__${singerId}`,
        singerId,
        // 顺带保留 mid：GetSingerSongList 只认 singerMid
        singerMid: item.singerMID || '',
        name: item.singerName || '',
        imgUrl: toImgUrl(item.singerMID),
        source: 'tx',
        total: item.songNum || 0,
        alias: '',
      }
    }).filter(item => item.singerId && item.name)

    // 歌手搜索的 total 在 data.meta.sum（body.singer 只有 list，没有 total）
    this.total = Number(data?.meta?.sum) || (page - 1) * limit + list.length
    this.page = page
    this.allPage = Math.max(Math.ceil(this.total / limit), 1)

    return { list, total: this.total, allPage: this.allPage, limit, source: 'tx' }
  },

  /**
   * 歌手歌曲列表（order=1 热门排序）
   * @param {string} singerMid 歌手 mid（搜索结果里的 singerMid）
   * @param {string|number} singerId 歌手数字 id —— 必须是 number，传字符串服务端返回 code 10006
   */
  async getSingerSongList(singerMid, singerId, page = 1, limit) {
    if (!singerMid) throw new Error('歌手不存在')
    if (limit == null) limit = this.limit

    const data = await request('musichall.song_list_server', 'GetSingerSongList', {
      singerMid,
      singerID: Number(singerId) || 0,
      order: 1,
      number: limit,
      begin: (page - 1) * SINGER_SONG_PAGE_SIZE,
    })

    const rawList = (data?.songList ?? []).map(item => item.songInfo).filter(Boolean)
    // songInfo 字段与单曲搜索一致（含 file/singer/album），直接复用 musicSearch 的解析
    const list = musicSearch.handleResult(rawList)

    const total = Number(data?.totalNum) || list.length
    return {
      list,
      total,
      allPage: Math.max(Math.ceil(total / limit), 1),
      limit,
      page,
      source: 'tx',
      id: `tx__singer_${singerMid}`,
      singerMid,
      singerId,
    }
  },
}
