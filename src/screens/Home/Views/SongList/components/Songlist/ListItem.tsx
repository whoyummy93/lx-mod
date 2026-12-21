import { memo } from 'react'
import { View, TouchableOpacity } from 'react-native'
import { createStyle } from '@/utils/tools'
import { type ListInfoItem } from '@/store/songlist/state'
import Text from '@/components/common/Text'
import { scaleSizeW } from '@/utils/pixelRatio'
import { NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import Image from '@/components/common/Image'
import { M, neu } from '@/theme/mimicry'

const gap = scaleSizeW(4)
// 拟物皮肤：卡片内 padding 与封面圆角（规范 4.3 / 5 节）
// 收紧外边距，让封面横向尽量铺满两列格子
const CARD_PADDING = 5
const CARD_MARGIN = 2

export default memo(({ item, index, width, showSource, onPress }: {
  item: ListInfoItem
  index: number
  showSource: boolean
  width: number
  onPress: (item: ListInfoItem, index: number) => void
}) => {
  const itemWidth = width - gap
  const coverSize = itemWidth - CARD_PADDING * 2
  const metaText = [item.total ? `${item.total}首` : '', item.play_count ? `${item.play_count}播放` : ''].filter(Boolean).join(' · ')
  const handlePress = () => {
    onPress(item, index)
  }
  return (
    item.source
      ? (
          <View style={{ ...styles.card, width: itemWidth, ...neu(20) }}>
            <TouchableOpacity activeOpacity={0.6} onPress={handlePress}>
              <View style={styles.coverWrap}>
                <Image
                  url={item.img}
                  nativeID={`${NAV_SHEAR_NATIVE_IDS.songlistDetail_pic}_from_${item.id}`}
                  style={{ width: coverSize, height: coverSize, borderRadius: 14 }}
                />
                { showSource ? <Text style={styles.sourceLabel} size={9} color={M.text2} >{item.source}</Text> : null }
              </View>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.6} onPress={handlePress}>
              <Text style={styles.listItemTitle} size={14} color={M.text} numberOfLines={ 2 }>{item.name}</Text>
              { item.author || metaText
                ? <Text style={styles.listItemSubTitle} size={11} color={M.text2} numberOfLines={ 1 }>{item.author || metaText}</Text>
                : null }
              { item.author && metaText
                ? <Text style={styles.listItemMeta} size={10} color={M.text3} numberOfLines={ 1 }>{metaText}</Text>
                : null }
            </TouchableOpacity>
            {/* <Text>{JSON.stringify(item)}</Text> */}
          </View>
        )
      : <View style={{ ...styles.card, width: itemWidth, opacity: 0 }} />
  )
})

const styles = createStyle({
  card: {
    margin: CARD_MARGIN,
    padding: CARD_PADDING,
  },
  coverWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: M.ink3,
  },
  sourceLabel: {
    paddingLeft: 5,
    paddingBottom: 2,
    paddingRight: 5,
    position: 'absolute',
    top: 0,
    right: 0,
    borderBottomLeftRadius: 10,
    backgroundColor: 'rgba(13,16,19,0.7)',
  },
  listItemTitle: {
    marginTop: 7,
    fontWeight: '500',
  },
  listItemSubTitle: {
    marginTop: 3,
  },
  listItemMeta: {
    marginTop: 2,
  },
})
