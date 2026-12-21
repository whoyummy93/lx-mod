import music from '@/utils/musicSdk'

/** 歌手条目（跨源统一结构） */
export interface SingerItem {
  /** 全局唯一 id：`${source}__${singerId}` */
  id: string
  /** 该源内部的歌手 id */
  singerId: string | number
  name: string
  imgUrl: string
  source: LX.OnlineSource
  /** 歌曲数（部分源给） */
  total?: number
  /** 粉丝数（部分源给） */
  fans?: number
  /** 别名/英文名 */
  alias?: string
}

export interface SearchListInfo {
  page: number
  limit: number
  total: number
  list: SingerItem[]
  key: string | null
  maxPage: number
}

interface ListInfos extends Partial<Record<LX.OnlineSource, SearchListInfo>> {
  all: SearchListInfo
}

export type Source = LX.OnlineSource | 'all'

export interface InitState {
  searchText: string
  source: Source
  sources: Source[]
  listInfos: ListInfos
  maxPages: Partial<Record<Source, number>>
}

const state: InitState = {
  searchText: '',
  source: 'kw',
  sources: [],
  listInfos: {
    all: {
      page: 1,
      limit: 20,
      total: 0,
      list: [],
      key: null,
      maxPage: 0,
    },
  },
  maxPages: {},
}

for (const source of music.sources) {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!(music[source.id as LX.OnlineSource] as any)?.singerSearch) continue
  state.sources.push(source.id as LX.OnlineSource)
  state.listInfos[source.id as LX.OnlineSource] = {
    page: 1,
    limit: 20,
    total: 0,
    list: [],
    key: null,
    maxPage: 0,
  }
  state.maxPages[source.id as LX.OnlineSource] = 0
}
state.sources.push('all')

export default state
