import searchSingerState, { type Source } from '@/store/search/singer/state'
import searchSingerActions, { type SearchResult } from '@/store/search/singer/action'
import musicSdk from '@/utils/musicSdk'

export const setSource: typeof searchSingerActions['setSource'] = (source) => {
  searchSingerActions.setSource(source)
}
export const setSearchText: typeof searchSingerActions['setSearchText'] = (text) => {
  searchSingerActions.setSearchText(text)
}
const setListInfo: typeof searchSingerActions.setListInfo = (result, page, text) => {
  return searchSingerActions.setListInfo(result, page, text)
}

export const clearListInfo: typeof searchSingerActions['clearListInfo'] = (source) => {
  searchSingerActions.clearListInfo(source)
}

const emptyResult = (source: LX.OnlineSource, limit: number): SearchResult => ({
  list: [],
  allPage: 1,
  limit,
  source,
  total: 0,
})

export const search = async(text: string, page: number, sourceId: Source): Promise<LX.Singer.Item[]> => {
  const listInfo = searchSingerState.listInfos[sourceId]!
  if (!text) return []
  const key = `${page}__${sourceId}__${text}`

  if (sourceId == 'all') {
    listInfo.key = key
    const tasks: Array<Promise<SearchResult>> = []
    for (const source of searchSingerState.sources) {
      if (source == 'all') continue
      if (!(musicSdk[source] as any)?.singerSearch) continue
      const limit = searchSingerState.listInfos.all.limit
      tasks.push(
        ((musicSdk[source] as any).singerSearch.search(text, page, limit) as Promise<SearchResult>)
          .catch((error: any) => {
            console.log(error)
            return emptyResult(source, limit)
          }),
      )
    }
    return Promise.all(tasks).then((results) => {
      if (key != listInfo.key) return []
      setSearchText(text)
      setSource(sourceId)
      return setListInfo(results, page, text)
    })
  }

  if (listInfo.key == key && listInfo.list.length) return listInfo.list
  listInfo.key = key
  const mod = (musicSdk[sourceId] as any)?.singerSearch
  if (!mod) throw new Error('source not found: ' + sourceId)
  return (mod.search(text, page, listInfo.limit) as Promise<SearchResult>).then((data) => {
    if (key != listInfo.key) return []
    return setListInfo(data, page, text)
  }).catch((err: any) => {
    if (listInfo.list.length && page == 1) clearListInfo(sourceId)
    throw err
  })
}
