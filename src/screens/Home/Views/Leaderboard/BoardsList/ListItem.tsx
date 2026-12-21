import { useCallback, useRef } from 'react'
import { View } from 'react-native'
import Text from '@/components/common/Text'
import Button, { type BtnType } from '@/components/common/Button'
import { createStyle } from '@/utils/tools'
import { type BoardItem } from '@/store/leaderboard/state'
import { M, activeMark } from '@/theme/mimicry'

// index={index}
// longPressIndex={longPressIndex}
// activeId={activeId}
// showMenu={showMenu}
// onBoundChange={handleBoundChange}
export interface ListItemProps {
  item: BoardItem
  index: number
  longPressIndex: number
  activeId: string
  onShowMenu: (id: string, name: string, index: number, position: { x: number, y: number, w: number, h: number }) => void
  onBoundChange: (item: BoardItem) => void
}

export default ({ item, activeId, index, longPressIndex, onBoundChange, onShowMenu }: ListItemProps) => {
  const buttonRef = useRef<BtnType>(null)

  const setPosition = useCallback(() => {
    if (buttonRef.current?.measure) {
      buttonRef.current.measure((fx, fy, width, height, px, py) => {
        // console.log(fx, fy, width, height, px, py)
        onShowMenu(item.id, item.name, index, { x: Math.ceil(px), y: Math.ceil(py), w: Math.ceil(width), h: Math.ceil(height) })
      })
    }
  }, [index, item, onShowMenu])

  const active = activeId == item.id

  return (
    <Button
      ref={buttonRef}
      style={{ ...styles.button, backgroundColor: active ? M.ink2 : index == longPressIndex ? M.ink3 : 'rgba(0,0,0,0)' }}
      key={item.id} onLongPress={setPosition}
      onPress={() => { onBoundChange(item) }}
    >
      <View style={active ? styles.activeBar : styles.barSpace} />
      <Text style={styles.listName} size={14} textBreakStrategy="simple" color={active ? M.copper : M.text2} numberOfLines={1}>{item.name}</Text>
    </Button>
  )
}

const styles = createStyle({
  // 拟物皮肤：榜单来源抽屉行（选中 M.ink2 + 铜色竖条）
  button: {
    height: 44,
    marginLeft: 10,
    marginRight: 10,
    paddingLeft: 4,
    paddingRight: 10,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeBar: {
    ...activeMark,
    marginRight: 6,
  },
  barSpace: {
    width: 3,
    height: 16,
    marginRight: 6,
  },
  listName: {
    height: '100%',
    justifyContent: 'center',
    flexShrink: 1,
  },
})
