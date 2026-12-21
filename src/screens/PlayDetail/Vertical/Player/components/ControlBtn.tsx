import { Pressable, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
// import { useIsPlay } from '@/store/player/hook'
import { playNext, playPrev, togglePlay } from '@/core/player/player'
import { useIsPlay } from '@/store/player/hook'
import { createStyle } from '@/utils/tools'
import { scaleSizeW } from '@/utils/pixelRatio'
import { M, copperBtn, neu } from '@/theme/mimicry'

const SIDE_SIZE = scaleSizeW(52)
const MAIN_SIZE = scaleSizeW(72)
const ICON_ON_COPPER = '#1a1207'

const PrevBtn = () => {
  const handlePlayPrev = () => {
    void playPrev()
  }
  return (
    <Pressable style={({ pressed }) => [styles.sideBtn, pressed ? styles.pressed : null]} onPress={handlePlayPrev}>
      <Icon name='prevMusic' color={M.text2} rawSize={SIDE_SIZE * 0.42} />
    </Pressable>
  )
}
const NextBtn = () => {
  const handlePlayNext = () => {
    void playNext()
  }
  return (
    <Pressable style={({ pressed }) => [styles.sideBtn, pressed ? styles.pressed : null]} onPress={handlePlayNext}>
      <Icon name='nextMusic' color={M.text2} rawSize={SIDE_SIZE * 0.42} />
    </Pressable>
  )
}

const TogglePlayBtn = () => {
  const isPlay = useIsPlay()
  return (
    <Pressable style={({ pressed }) => [styles.playBtn, pressed ? styles.pressedPlay : null]} onPress={togglePlay}>
      <Icon name={isPlay ? 'pause' : 'play'} color={ICON_ON_COPPER} rawSize={MAIN_SIZE * 0.4} />
    </Pressable>
  )
}

export default () => {
  return (
    <View style={styles.conatiner}>
      <PrevBtn />
      <TogglePlayBtn />
      <NextBtn />
    </View>
  )
}


const styles = createStyle({
  conatiner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexGrow: 1,
    flexShrink: 1,
    paddingVertical: 14,
    gap: 26,
  },
  // 上/下一首：52 抬起圆
  sideBtn: {
    ...neu(999),
    width: 52,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // 中键：72 铜质圆
  playBtn: {
    ...copperBtn(999),
    width: 72,
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.82,
    shadowOpacity: 0.2,
    elevation: 3,
  },
  pressedPlay: {
    opacity: 0.85,
    shadowOpacity: 0.25,
    elevation: 5,
  },
})
