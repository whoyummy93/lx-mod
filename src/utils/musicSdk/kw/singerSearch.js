import { httpFetch } from '../../request'
import { decodeName } from '../../index'
import musicSearch from './musicSearch'

// 酷我歌手头像 CDN 前缀（搜索结果的 PICPATH 是相对路径，如 240/s4s56/58/291211030.jpg）
const IMG_BASE = 'http://img1.kuwo.cn/star/starheads/'

const buildArtistSearchUrl = (keyword, page, limit) => {
  return `http://search.kuwo.cn/r.s?client=kt&all=${encodeURIComponent(keyword)}&pn=${page - 1}&rn=${limit}` +
    '&uid=794762570&ver=kwplayer_ar_9.2.2.1&vipver=1&show_copyright_off=1&newver=1' +
    '&ft=artist&cluster=0&strategy=2012&encoding=utf8&rformat=json&vermerge=1&mobi=1&issubtitle=1'
}

// 注意：kw 的歌手歌曲接口必须同时带 all(歌手名) 与 artistid。
// 只给 artistid、all 为空时服务端返回的 TOTAL/排序都不稳定（实测 TOTAL 在 25 / 571 之间跳变）。
const buildArtistSongUrl = (singerName, singerId, page, limit) => {
  return `http://search.kuwo.cn/r.s?client=kt&all=${encodeURIComponent(singerName)}&pn=${page - 1}&rn=${limit}` +
    '&uid=794762570&ver=kwplayer_ar_9.2.2.1&vipver=1&show_copyright_off=1&newver=1' +
    `&ft=music&cluster=0&strategy=2012&encoding=utf8&rformat=json&vermerge=1&mobi=1&issubtitle=1&artistid=${singerId}`
}

export default {
  limit: 30,
  total: 0,
  page: 0,
  allPage: 1,
  source: 'kw',

  /**
   * 搜索歌手
   * @param {string} keyword 关键词
   * @param {number} page 页码，从 1 开始
   * @param {number} limit 每页数量
   * @returns {Promise<{list: LX.Singer.Item[], total: number, allPage: number, limit: number, source: 'kw'}>}
   */
  async search(keyword, page = 1, limit) {
    if (limit == null) limit = this.limit
    const { body, statusCode } = await httpFetch(buildArtistSearchUrl(keyword, page, limit)).promise
    if (statusCode !== 200 || !body || !Array.isArray(body.abslist)) throw new Error('搜索歌手失败')

    const list = body.abslist.map(item => {
      const name = decodeName(item.ARTIST || '')
      const singerId = String(item.ARTISTID || '')
      const picPath = item.PICPATH || ''
      return {
        id: `kw__${singerId}`,
        singerId,
        name,
        imgUrl: picPath ? IMG_BASE + picPath : '',
        source: 'kw',
        // 歌曲数（kw 直接给 SONGNUM）
        total: Number(item.SONGNUM) || 0,
        alias: decodeName(item.COUNTRY || ''),
      }
    }).filter(item => item.singerId && item.name)

    this.total = Number(body.TOTAL) || list.length
    this.page = page
    this.allPage = Math.max(Math.ceil(this.total / limit), 1)

    return { list, total: this.total, allPage: this.allPage, limit, source: 'kw' }
  },

  /**
   * 歌手歌曲列表（按相关度/热度排序）
   * @param {string} singerId 歌手 id，如 '336'
   * @param {string} singerName 歌手名（该接口必需）
   */
  async getSingerSongList(singerId, singerName, page = 1, limit) {
    if (limit == null) limit = this.limit
    if (!singerId) throw new Error('歌手不存在')
    if (!singerName) throw new Error('酷我歌手歌曲接口需要歌手名')

    const { body, statusCode } = await httpFetch(buildArtistSongUrl(singerName, singerId, page, limit)).promise
    if (statusCode !== 200 || !body) throw new Error('获取歌手歌曲列表失败')

    // 复用 musicSearch 的解析，types/_types/interval 等字段与单曲搜索保持一致
    const list = (musicSearch.handleResult(body.abslist) || []).filter(item => item && item.songmid)

    const total = Number(body.TOTAL) || list.length
    return {
      list,
      total,
      allPage: Math.max(Math.ceil(total / limit), 1),
      limit,
      page,
      source: 'kw',
      id: `kw__singer_${singerId}`,
      singerId,
      singerName,
    }
  },
}
