import { httpFetch } from '../../request'
import { decodeName } from '../../index'
import singer from './singer'

const SEARCH_URL = (keyword, page, limit) =>
  `http://mobilecdn.kugou.com/api/v3/search/singer?keyword=${encodeURIComponent(keyword)}&page=${page}&pagesize=${limit}`

const SINGER_INFO_URL = singerid => `http://mobiles.kugou.com/api/v5/singer/info?singerid=${singerid}`

/**
 * kg 搜索接口只返回 { singername, singerid }，没有头像也没有歌曲数。
 * 头像/歌曲数需要额外请求 /api/v5/singer/info（单条约 40ms，10 条并发约 150ms）。
 */
const getSingerInfo = async singerid => {
  try {
    const { body, statusCode } = await httpFetch(SINGER_INFO_URL(singerid)).promise
    if (statusCode !== 200 || !body?.data) return null
    const d = body.data
    return {
      imgUrl: d.imgurl ? d.imgurl.replace('{size}', '480') : '',
      total: d.songcount || 0,
      albumNum: d.albumcount || 0,
      mvNum: d.mvcount || 0,
      desc: d.intro || d.profile || '',
    }
  } catch {
    return null
  }
}

export default {
  limit: 10,
  total: 0,
  page: 0,
  allPage: 1,
  source: 'kg',

  /**
   * 搜索歌手
   * 限制：该接口固定返回 10 条，page/pagesize 均被服务端忽略，也没有 total 字段
   *      —— 只支持第一页，total 取实际条数。
   * @returns {Promise<{list: LX.Singer.Item[], total: number, allPage: number, limit: number, source: 'kg'}>}
   */
  async search(keyword, page = 1, limit, { withImg = true } = {}) {
    if (limit == null) limit = this.limit

    // page > 1 时服务端返回的仍是第一页数据，直接返回空列表避免列表重复
    if (page > 1) return { list: [], total: this.total, allPage: 1, limit, source: 'kg' }

    const { body, statusCode } = await httpFetch(SEARCH_URL(keyword, 1, limit)).promise
    if (statusCode !== 200 || !body || !Array.isArray(body.data)) throw new Error('搜索歌手失败')

    const raw = body.data.slice(0, limit)
    const infos = withImg ? await Promise.all(raw.map(item => getSingerInfo(item.singerid))) : []

    const list = raw.map((item, i) => {
      const info = infos[i]
      const singerId = String(item.singerid || '')
      return {
        id: `kg__${singerId}`,
        singerId,
        name: decodeName(item.singername || ''),
        imgUrl: info?.imgUrl || '',
        source: 'kg',
        total: info?.total || 0,
        alias: '',
      }
    }).filter(item => item.singerId && item.name)

    this.total = list.length
    this.page = 1
    this.allPage = 1

    return { list, total: this.total, allPage: 1, limit, source: 'kg' }
  },

  /**
   * 歌手歌曲列表：直接复用 kg/singer.js 里已验证可用的实现
   * （/api/v5/singer/song?singerid=&page=&pagesize= → data.total + data.info[]）
   */
  async getSingerSongList(singerid, page = 1, limit) {
    if (limit == null) limit = this.limit
    return singer.getSingerSongList(singerid, page, limit)
  },

  /** 歌手详情（头像/简介/歌曲数） */
  async getSingerInfo(singerid) {
    return singer.getSingerInfo(singerid)
  },
}
