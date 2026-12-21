import { useEffect, useMemo, useState } from 'react'
import { View } from 'react-native'
import { createStyle } from '@/utils/tools'
import { usePlayerMusicInfo } from '@/store/player/hook'
import { useWindowSize } from '@/utils/hooks'
import { NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import { useNavigationComponentDidAppear } from '@/navigation'
import { HEADER_HEIGHT } from './components/Header'
import Image from '@/components/common/Image'
import { useStatusbarHeight } from '@/store/common/hook'
import commonState from '@/store/common/state'
import { M } from '@/theme/mimicry'

/**
 * 播放页封面。
 *
 * 之前的版本是「黑胶唱片」造型：封面正中叠了一个 16% 直径的深色圆孔
 * （rgba(13,16,19,0.42) + 铜色描边），外面再套 4 层同心圆环 + 1 条铜色弧线。
 * 结果就是封面上有个突兀的色块、外面一圈黑线，把专辑图本身盖住了。
 *
 * 现在只保留封面本体 + 落地投影：圆形裁切、无任何内嵌装饰。
 * 想恢复唱片造型的话，把下面注释掉的 groove / ring / arc 三层加回来即可。
 */
export default ({ componentId }: { componentId: string }) => {
  const musicInfo = usePlayerMusicInfo()
  const { width: winWidth, height: winHeight } = useWindowSize()
  const statusBarHeight = useStatusbarHeight()

  const [animated, setAnimated] = useState(!!commonState.componentIds.playDetail)
  const [pic, setPic] = useState(musicInfo.pic)
  useEffect(() => {
    if (animated) setPic(musicInfo.pic)
  }, [musicInfo.pic, animated])

  useNavigationComponentDidAppear(componentId, () => {
    setAnimated(true)
  })

  // 封面直径：min(屏宽*0.72, 可用高*0.34)
  const discSize = useMemo(() => {
    const availableHeight = Math.max(winHeight - statusBarHeight - HEADER_HEIGHT, 0)
    return Math.round(Math.min(winWidth * 0.72, availableHeight * 0.34))
  }, [statusBarHeight, winHeight, winWidth])

  const discStyle = useMemo(() => ({
    width: discSize,
    height: discSize,
    borderRadius: discSize / 2,
  }), [discSize])

  return (
    <View style={styles.container}>
      <View style={[styles.stage, discStyle]}>
        <View style={[styles.disc, discStyle, { elevation: animated ? 14 : 0 }]}>
          <Image url={pic} nativeID={NAV_SHEAR_NATIVE_IDS.playDetail_pic} style={[styles.image, discStyle]} />
        </View>
      </View>
    </View>
  )
}

const styles = createStyle({
  container: {
    flexGrow: 1,
    flexShrink: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // 预留给投影的溢出空间，避免被 PagerView 裁切
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 10,
  },
  stage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  disc: {
    borderRadius: 999,
    backgroundColor: M.ink2,
    // 圆形裁切：Image 的 borderRadius 在 Android 上不总生效，
    // 父级必须 overflow:hidden，否则专辑图上印刷的字会溢出圆外
    overflow: 'hidden',
    shadowColor: M.shadow,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
  },
  image: {
    backgroundColor: M.ink2,
  },
})
