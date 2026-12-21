import { httpFetch } from '../../request'

const HEADERS = {
  Referer: 'https://music.163.com/',
  Origin: 'https://music.163.com',
}

const SEARCH_URL = (keyword, page, limit) => {
  return `https://music.163.com/api/search/get/web?s=${encodeURIComponent(keyword)}&type=100` +
    `&limit=${limit}&offset=${(page - 1) * limit}`
}

// order: hot=热门（默认） / time=最新
const ARTIST_SONG_URL = (singerId, page, limit, order = 'hot') => {
  return `https://music.163.com/api/v1/artist/songs?id=${singerId}` +
    `&offset=${(page - 1) * limit}&limit=${limit}&order=${order}`
}

export default {
  limit: 30,
  total: 0,
  page: 0,
  allPage: 1,
  source: 'wy',

  /**
   * 搜索歌手（type=100）
   * @returns {Promise<{list: LX.Singer.Item[], total: number, allPage: number, limit: number, source: 'wy'}>}
   */
  async search(keyword, page = 1, limit) {
    if (limit == null) limit = this.limit

    const { body, statusCode } = await httpFetch(SEARCH_URL(keyword, page, limit), { headers: HEADERS }).promise
    if (statusCode !== 200 || !body || body.code !== 200 || !body.result) throw new Error('搜索歌手失败')

    const result = body.result
    const list = (result.artists || []).map(item => {
      const singerId = String(item.id || '')
      return {
        id: `wy__${singerId}`,
        singerId,
        name: item.name || '',
        imgUrl: item.picUrl || item.img1v1Url || '',
        source: 'wy',
        total: item.musicSize || 0,
        alias: (item.alias || []).join(' / '),
      }
    }).filter(item => item.singerId && item.name)

    this.total = Number(result.artistCount) || list.length
    this.page = page
    this.allPage = Math.max(Math.ceil(this.total / limit), 1)

    return { list, total: this.total, allPage: this.allPage, limit, source: 'wy' }
  },

  /**
   * 歌手歌曲列表
   * 注意：/api/v1/artist/songs 的结构（songs[].artists / album / duration 为毫秒）
   * 与 wy/musicSearch.js 里 eapi 的 baseInfo.simpleSongData 不同，需要单独映射。
   */
  async getSingerSongList(singerId, page = 1, limit, order = 'hot') {
    if (!singerId) throw new Error('歌手不存在')
    if (limit == null) limit = this.limit

    const { body, statusCode } = await httpFetch(ARTIST_SONG_URL(singerId, page, limit, order), { headers: HEADERS }).promise
    if (statusCode !== 200 || !body || body.code !== 200) throw new Error('获取歌手歌曲列表失败')

    const list = (body.songs || []).map(item => {
      const types = []
      const _types = {}
      const push = (type, br, size) => {
        if (!br) return
        types.push({ type, size })
        _types[type] = { size }
      }
      push('128k', item.lMusic?.bitrate, item.lMusic?.size)
      push('320k', item.hMusic?.bitrate, item.hMusic?.size)
      push('flac', item.sqMusic?.bitrate, item.sqMusic?.size)
      push('flac24bit', item.hrMusic?.bitrate, item.hrMusic?.size)

      return {
        singer: (item.artists || []).map(a => a.name).join('、'),
        name: item.name,
        albumName: item.album?.name || '',
        albumId: item.album?.id,
        source: 'wy',
        interval: item.duration ? Math.floor(item.duration / 1000) : 0,
        songmid: item.id,
        img: item.album?.picUrl || null,
        lrc: null,
        types,
        _types,
        typeUrl: {},
      }
    })

    const total = Number(body.total) || list.length
    return {
      list,
      total,
      allPage: Math.max(Math.ceil(total / limit), 1),
      limit,
      page,
      source: 'wy',
      id: `wy__singer_${singerId}`,
      singerId,
    }
  },
}
