import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, TouchableOpacity, View } from 'react-native'

import Image from '@/components/common/Image'
import Text from '@/components/common/Text'
import { search } from '@/core/search/singer'
import searchSingerState, { type Source, type SingerItem } from '@/store/search/singer/state'
import { createStyle } from '@/utils/tools'
import { M } from '@/theme/mimicry'
import { useI18n } from '@/lang'

export interface SingerListType {
  loadList: (text: string, source: Source) => void
}

interface SingerListProps {
  /** 点击歌手：把歌手名带回去做歌曲搜索 */
  onPickSinger: (name: string) => void
}

export default forwardRef<SingerListType, SingerListProps>(({ onPickSinger }, ref) => {
  const t = useI18n()
  const [list, setList] = useState<SingerItem[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'refreshing' | 'end' | 'error'>('idle')
  const infoRef = useRef<{ text: string, source: Source }>({ text: '', source: 'all' })
  const isUnmountedRef = useRef(false)

  const load = (text: string, source: Source, page: number) => {
    setStatus(page == 1 ? 'loading' : 'loading')
    return search(text, page, source).then((res) => {
      if (isUnmountedRef.current) return
      setList([...res])
      const maxPage = searchSingerState.listInfos[searchSingerState.source]?.maxPage ?? 1
      setStatus(maxPage <= page ? 'end' : 'idle')
    }).catch(() => {
      if (isUnmountedRef.current) return
      setStatus('error')
    })
  }

  useImperativeHandle(ref, () => ({
    loadList(text, source) {
      infoRef.current = { text, source }
      const cached = searchSingerState.searchText == text &&
        searchSingerState.source == source &&
        searchSingerState.listInfos[searchSingerState.source]?.list.length
      if (cached) {
        setList([...searchSingerState.listInfos[searchSingerState.source]!.list])
        const maxPage = searchSingerState.listInfos[searchSingerState.source]?.maxPage ?? 1
        setStatus(maxPage <= 1 ? 'end' : 'idle')
        return
      }
      setList([])
      void load(text, source, 1)
    },
  }), [])

  useEffect(() => {
    isUnmountedRef.current = false
    return () => { isUnmountedRef.current = true }
  }, [])

  const handleLoadMore = () => {
    if (status != 'idle') return
    const info = searchSingerState.listInfos[searchSingerState.source]
    if (!info) return
    const page = info.list.length ? info.page + 1 : 1
    if (page > (info.maxPage || 1)) {
      setStatus('end')
      return
    }
    void load(infoRef.current.text, infoRef.current.source, page)
  }

  const handleRefresh = () => {
    setStatus('refreshing')
    void load(infoRef.current.text, infoRef.current.source, 1)
  }

  const renderItem = ({ item }: { item: SingerItem }) => (
    <TouchableOpacity style={styles.row} activeOpacity={0.6} onPress={() => { onPickSinger(item.name) }}>
      <View style={styles.avatarWrap}>
        {item.imgUrl
          ? <Image style={styles.avatar} url={item.imgUrl} resizeMode="cover" />
          : <View style={styles.avatar}><Text size={16} color={M.text3}>{item.name.slice(0, 1)}</Text></View>}
      </View>
      <View style={styles.info}>
        <Text size={15} color={M.text} numberOfLines={1}>{item.name}</Text>
        <View style={styles.subRow}>
          <Text size={11} color={M.copper} style={styles.sourceTag}>{t(('source_real_' + item.source) as any)}</Text>
          <Text size={11} color={M.text3}>{t('search_type_singer')}</Text>
          {item.total ? <Text size={11} color={M.text3}>{` · ${item.total} ${t('search_singer_songs')}`}</Text> : null}
        </View>
      </View>
      <Text size={16} color={M.text3}>{'›'}</Text>
    </TouchableOpacity>
  )

  if (status == 'error') {
    return (
      <View style={styles.center}>
        <Text size={13} color={M.text3}>{t('list_error')}</Text>
      </View>
    )
  }

  return (
    <FlatList
      data={list}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={styles.content}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.3}
      onRefresh={handleRefresh}
      refreshing={status == 'refreshing'}
      ListEmptyComponent={status == 'loading' ? null : (
        <View style={styles.center}><Text size={13} color={M.text3}>{t('search_no_singer')}</Text></View>
      )}
      ListFooterComponent={status == 'loading' ? (
        <View style={styles.footer}><ActivityIndicator color={M.copper} size="small" /></View>
      ) : status == 'end' && list.length ? (
        <View style={styles.footer}><Text size={11} color={M.text3}>{t('list_end')}</Text></View>
      ) : null}
    />
  )
})

const styles = createStyle({
  content: {
    paddingBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  sourceTag: {
    marginRight: 6,
  },
  center: {
    paddingTop: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
})
