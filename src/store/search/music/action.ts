import state, { type InitState, type Source } from './state'
import { sortInsert, similar } from '@/utils/common'
import { deduplicationList, toNewMusicInfo } from '@/utils'
import { rankSearchList } from '@/utils/searchRank'


export interface SearchResult {
  list: LX.Music.MusicInfoOnline[]
  allPage: number
  limit: number
  total: number
  source: LX.OnlineSource
}


/**
 * 旧排序（保留做回退）：按 similar(keyword, "歌名 歌手") 打分。
 * 缺陷：歌手名被算进分母，"青花瓷 刘芳" = 0.50 > "青花瓷 周杰伦" = 0.43，
 * 精确匹配的原唱反被压后。默认已改用 rankSearchList。
 * 回退方式：把 setLists 里的 rankSearchList 换成 handleSortList，并去掉 _srcIdx 注入。
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const handleSortList = (list: LX.Music.MusicInfoOnline[], keyword: string) => {
  let arr: any[] = []
  for (const item of list) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    sortInsert(arr, {
      num: similar(keyword, `${item.name} ${item.singer}`),
      data: item,
    })
  }
  return arr.map(item => item.data).reverse()
}


const setLists = (results: SearchResult[], page: number, text: string): LX.Music.MusicInfoOnline[] => {
  let pages = []
  let totals = []
  let limit = 0
  const list = [] as LX.Music.MusicInfoOnline[]
  for (const source of results) {
    state.maxPages[source.source] = source.allPage
    limit = Math.max(source.limit, limit)
    if (source.allPage < page) continue
    // 注入源内原始下标：各音乐站自己的搜索排序已经带了相关度 + 热度，
    // 原实现直接拼平丢掉了这个信号，这里保留下来给排序用。
    for (let i = 0; i < source.list.length; i++) {
      const item = source.list[i] as LX.Music.MusicInfoOnline & { _srcIdx?: number }
      item._srcIdx = i
      list.push(item)
    }
    pages.push(source.allPage)
    totals.push(source.total)
  }
  // 分层加权排序：歌名精确 > 版本纯净 > 跨源歌手投票 > 源内排名
  const sorted = rankSearchList(list, text)
  for (const item of sorted) delete (item as any)._srcIdx
  const newList = sorted.map(s => toNewMusicInfo(s) as LX.Music.MusicInfoOnline)
  let listInfo = state.listInfos.all
  listInfo.maxPage = Math.max(0, ...pages)
  const total = Math.max(0, ...totals)
  if (page == 1 || (total && newList.length)) listInfo.total = total
  else listInfo.total = limit * page
  // listInfo.limit = limit
  listInfo.page = page
  listInfo.list = deduplicationList(page > 1 ? [...listInfo.list, ...newList] : newList)
  state.source = 'all'

  return listInfo.list
}

const setList = (datas: SearchResult, page: number, text: string): LX.Music.MusicInfoOnline[] => {
  // console.log(datas.source, datas.list)
  let listInfo = state.listInfos[datas.source]!
  // 单源同样走排序（否则切到单个音源就退回"源站原始顺序"，与聚合搜索体验不一致）
  const raw = datas.list.map((item, i) => {
    (item as LX.Music.MusicInfoOnline & { _srcIdx?: number })._srcIdx = i
    return item
  })
  const sortedList = rankSearchList(raw, text)
  for (const item of sortedList) delete (item as any)._srcIdx
  const list = sortedList.map(s => toNewMusicInfo(s) as LX.Music.MusicInfoOnline)
  listInfo.list = deduplicationList(page == 1 ? list : [...listInfo.list, ...list])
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
    let listInfo = state.listInfos[sourceId]!
    listInfo.list = []
    listInfo.page = 0
    listInfo.maxPage = 0
    listInfo.total = 0
  },
}
