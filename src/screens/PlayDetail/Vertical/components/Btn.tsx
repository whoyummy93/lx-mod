import { Pressable } from 'react-native'
import { Icon } from '@/components/common/Icon'
import { createStyle } from '@/utils/tools'
import { scaleSizeH } from '@/utils/pixelRatio'
import { HEADER_HEIGHT as _HEADER_HEIGHT } from '@/config/constant'
import { M, inset } from '@/theme/mimicry'

export const HEADER_HEIGHT = scaleSizeH(_HEADER_HEIGHT)

export default ({ icon, color, onPress }: {
  icon: string
  color?: string
  onPress: () => void
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed ? styles.pressed : null]}
      hitSlop={6}
    >
      <Icon name={icon} color={color ?? M.text2} size={18} />
    </Pressable>
  )
}

const styles = createStyle({
  // 36 内凹圆
  button: {
    ...inset(999),
    width: 36,
    height: 36,
    flexGrow: 0,
    flexShrink: 0,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
    marginRight: 4,
  },
  pressed: {
    opacity: 0.75,
  },
})
