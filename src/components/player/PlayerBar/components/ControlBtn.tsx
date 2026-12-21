import { Pressable, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import { useIsPlay } from '@/store/player/hook'
import { playNext, playPrev, togglePlay } from '@/core/player/player'
import { createStyle } from '@/utils/tools'
import { useHorizontalMode } from '@/utils/hooks'
import { M, copperBtn, inset } from '@/theme/mimicry'

const ICON_SIZE = 16
const PLAY_ICON_SIZE = 18
const ICON_ON_COPPER = '#1a1207'

const handlePlayPrev = () => {
  void playPrev()
}
const handlePlayNext = () => {
  void playNext()
}

const PlayPrevBtn = () => {
  return (
    <Pressable style={({ pressed }) => [styles.sideBtn, pressed ? styles.pressed : null]} onPress={handlePlayPrev}>
      <Icon name='prevMusic' color={M.text2} size={ICON_SIZE} />
    </Pressable>
  )
}

const PlayNextBtn = () => {
  return (
    <Pressable style={({ pressed }) => [styles.sideBtn, pressed ? styles.pressed : null]} onPress={handlePlayNext}>
      <Icon name='nextMusic' color={M.text2} size={ICON_SIZE} />
    </Pressable>
  )
}

const TogglePlayBtn = () => {
  const isPlay = useIsPlay()

  return (
    <Pressable style={({ pressed }) => [styles.playBtn, pressed ? styles.pressedPlay : null]} onPress={togglePlay}>
      <Icon name={isPlay ? 'pause' : 'play'} color={ICON_ON_COPPER} size={PLAY_ICON_SIZE} />
    </Pressable>
  )
}

export default () => {
  const isHorizontalMode = useHorizontalMode()
  return (
    <View style={styles.container}>
      { isHorizontalMode ? <PlayPrevBtn /> : null }
      <TogglePlayBtn />
      <PlayNextBtn />
    </View>
  )
}


const styles = createStyle({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  // 右侧次级键：32 内凹圆
  sideBtn: {
    ...inset(999),
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // 播放键：38 铜质圆
  playBtn: {
    ...copperBtn(999),
    width: 38,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  pressedPlay: {
    opacity: 0.85,
    shadowOpacity: 0.25,
    elevation: 5,
  },
})
