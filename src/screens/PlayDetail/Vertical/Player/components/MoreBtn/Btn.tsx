import { Pressable } from 'react-native'
import { Icon } from '@/components/common/Icon'
import { createStyle } from '@/utils/tools'
import { scaleSizeW } from '@/utils/pixelRatio'
import { M, inset } from '@/theme/mimicry'

export const BTN_WIDTH = scaleSizeW(40)
export const BTN_ICON_SIZE = 18

export default ({ icon, color, onPress, onLongPress }: {
  icon: string
  color?: string
  onPress: () => void
  onLongPress?: () => void
}) => {
  return (
    <Pressable
      style={({ pressed }) => [styles.cotrolBtn, pressed ? styles.pressed : null]}
      onPress={onPress}
      onLongPress={onLongPress}
      hitSlop={6}
    >
      <Icon name={icon} color={color ?? M.text2} size={BTN_ICON_SIZE} />
    </Pressable>
  )
}

const styles = createStyle({
  // 40 内凹圆
  cotrolBtn: {
    ...inset(999),
    width: BTN_WIDTH,
    height: BTN_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
})
