import { similar } from '@/utils/common'
import type { InitState, SingerItem, Source } from './state'
import state from './state'

export interface SearchResult {
  list: SingerItem[]
  limit: number
  total: number
  allPage: number
  source: LX.OnlineSource
}

/** 归一化：去空格/标点，小写 */
const normalizeName = (str: unknown): string => typeof str == 'string'
  ? str.toLowerCase().replace(/[\s'".,，。&、()（）\[\]【】`~\-_<>|/\\!！?？:：;；·•*#@+]/g, '')
  : ''

/** 歌手名匹配层级：0 精确 / 1 前缀 / 2 包含 / 3 无关 */
const matchLevel = (name: string, keyword: string): number => {
  if (!name || !keyword) return 3
  if (name == keyword) return 0
  if (name.startsWith(keyword)) return 1
  if (name.includes(keyword)) return 2
  return 3
}

/**
 * 歌手列表排序 + 跨源去重。
 * 同名歌手在多个源都会出现（周杰伦在 4 个源各一条），这里合并成一条，
 * 只保留排在最前面的那条（通常是搜索匹配度最高、数据最全的源）。
 */
const mergeAndSort = (list: SingerItem[], keyword: string): SingerItem[] => {
  const fKw = normalizeName(keyword)
  const scored = list.map((item, i) => {
    const fName = normalizeName(item.name)
    const level = matchLevel(fName, fKw)
    // 层内分：有头像 + 有歌曲数 + 名字越短越像正主
    let score = 0
    if (item.imgUrl) score += 1000
    if (item.total) score += Math.min(item.total, 2000) / 10
    if (item.fans) score += Math.min(item.fans, 100000) / 1000
    score -= fName.length * 2
    return { item, level, score, i, fName }
  })

  scored.sort((a, b) => a.level - b.level || b.score - a.score || a.i - b.i)

  const seen = new Set<string>()
  const result: SingerItem[] = []
  for (const s of scored) {
    // 同名歌手（归一化后）跨源合并
    const key = s.fName
    if (key && seen.has(key)) continue
    if (key) seen.add(key)
    result.push(s.item)
  }
  return result
}

const setLists = (results: SearchResult[], page: number, text: string): SingerItem[] => {
  const pages: number[] = []
  const totals: number[] = []
  let limit = 0
  const list: SingerItem[] = []
  for (const source of results) {
    state.maxPages[source.source] = source.allPage
    limit = Math.max(source.limit, limit)
    if (source.allPage < page) continue
    list.push(...source.list)
    pages.push(source.allPage)
    totals.push(source.total)
  }
  const listInfo = state.listInfos.all
  listInfo.maxPage = Math.max(0, ...pages)
  const total = Math.max(0, ...totals)
  if (page == 1 || (total && list.length)) listInfo.total = total
  else listInfo.total = limit * page
  listInfo.page = page
  const sorted = mergeAndSort(list, text)
  listInfo.list = page > 1 ? [...listInfo.list, ...sorted] : sorted
  state.source = 'all'
  return listInfo.list
}

const setList = (datas: SearchResult, page: number, text: string): SingerItem[] => {
  const listInfo = state.listInfos[datas.source]!
  const list = mergeAndSort(datas.list, text)
  listInfo.list = page == 1 ? list : [...listInfo.list, ...list]
  if (page == 1 || (datas.total && datas.list.length)) listInfo.total = datas.total
  else listInfo.total = datas.limit * page
  listInfo.maxPage = datas.allPage
  listInfo.page = page
  listInfo.limit = datas.limit
  state.source = datas.source
  return listInfo.list
}

export default {
  setSource(source: InitState['source']) {
    state.source = source
  },
  setSearchText(searchText: InitState['searchText']) {
    state.searchText = searchText
  },
  setListInfo(result: SearchResult | SearchResult[], page: number, text: string) {
    if (Array.isArray(result)) {
      return setLists(result, page, text)
    } else {
      return setList(result, page, text)
    }
  },
  clearListInfo(sourceId: Source) {
    const listInfo = state.listInfos[sourceId]!
    listInfo.list = []
    listInfo.page = 1
    listInfo.maxPage = 0
    listInfo.total = 0
    listInfo.key = null
  },
}
