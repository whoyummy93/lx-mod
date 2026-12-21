declare namespace LX {
  namespace Singer {
    /** 跨源统一的歌手条目 */
    interface Item {
      /** 全局唯一 id：`${source}__${singerId}` */
      id: string
      /** 该源内部的歌手 id */
      singerId: string | number
      name: string
      imgUrl: string
      source: LX.OnlineSource
      /** 歌曲数（部分源提供） */
      total?: number
      /** 粉丝数（部分源提供） */
      fans?: number
      /** 别名 / 英文名 */
      alias?: string
    }

    interface SearchResult {
      list: Item[]
      limit: number
      total: number
      allPage: number
      source: LX.OnlineSource
    }
  }
}
