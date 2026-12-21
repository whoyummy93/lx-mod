import { memo, useState, useRef, useMemo, useEffect } from 'react'
import { View, AppState } from 'react-native'

import Header from './components/Header'
// import Aside from './components/Aside'
// import Main from './components/Main'
import Player from './Player'
import PagerView, { type PagerViewOnPageSelectedEvent } from 'react-native-pager-view'
import Pic from './Pic'
import Lyric from './Lyric'
import { screenkeepAwake, screenUnkeepAwake } from '@/utils/nativeModules/utils'
import commonState, { type InitState as CommonState } from '@/store/common/state'
import { createStyle } from '@/utils/tools'
import { useWindowSize } from '@/utils/hooks'
import { M, glow, getSkinMode, useMimicrySkin } from '@/theme/mimicry'

const LyricPage = ({ activeIndex }: { activeIndex: number }) => {
  const initedRef = useRef(false)
  const lyric = useMemo(() => <Lyric />, [])
  switch (activeIndex) {
    // case 3:
    case 1:
      if (!initedRef.current) initedRef.current = true
      return lyric
    default:
      return initedRef.current ? lyric : null
  }
  // return activeIndex == 0 || activeIndex == 1 ? setting : null
}

// global.iskeep = false
export default memo(({ componentId }: { componentId: string }) => {
  const [pageIndex, setPageIndex] = useState(0)
  const showLyricRef = useRef(false)
  const { width: winWidth } = useWindowSize()
  useMimicrySkin()
  // 灯箱光晕只在墨底深色皮肤下有意义；浅色下大圆会留下可见硬边
  const showGlow = getSkinMode() === 'dark'

  const onPageSelected = ({ nativeEvent }: PagerViewOnPageSelectedEvent) => {
    setPageIndex(nativeEvent.position)
    showLyricRef.current = nativeEvent.position == 1
    if (showLyricRef.current) {
      screenkeepAwake()
    } else {
      screenUnkeepAwake()
    }
  }

  useEffect(() => {
    let appstateListener = AppState.addEventListener('change', (state) => {
      switch (state) {
        case 'active':
          if (showLyricRef.current && !commonState.componentIds.comment) screenkeepAwake()
          break
        case 'background':
          screenUnkeepAwake()
          break
      }
    })

    const handleComponentIdsChange = (ids: CommonState['componentIds']) => {
      if (ids.comment) screenUnkeepAwake()
      else if (AppState.currentState == 'active') screenkeepAwake()
    }

    global.state_event.on('componentIdsUpdated', handleComponentIdsChange)

    return () => {
      global.state_event.off('componentIdsUpdated', handleComponentIdsChange)
      appstateListener.remove()
      screenUnkeepAwake()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 底部灯箱式光晕：纯几何圆形 View 叠加，不用渐变库
  const glowStyles = useMemo(() => ({
    a: {
      ...glow(M.copper, winWidth * 1.9, 0.055),
      left: -winWidth * 0.55,
      bottom: -winWidth * 0.95,
    },
    b: {
      ...glow(M.copperDeep, winWidth * 1.5, 0.05),
      right: -winWidth * 0.6,
      bottom: -winWidth * 0.85,
    },
    c: {
      ...glow(M.jade, winWidth * 1.1, 0.035),
      left: winWidth * 0.25,
      bottom: -winWidth * 0.55,
    },
  }), [winWidth])

  return (
    <View style={styles.root}>
      {showGlow ? (
        <View style={styles.glowLayer} pointerEvents="none">
          <View style={glowStyles.a} />
          <View style={glowStyles.b} />
          <View style={glowStyles.c} />
        </View>
      ) : null}
      <Header />
      <View style={styles.container}>
        <PagerView
          onPageSelected={onPageSelected}
          // onPageScrollStateChanged={onPageScrollStateChanged}
          style={styles.pagerView}
        >
          <View collapsable={false}>
            <Pic componentId={componentId} />
          </View>
          <View collapsable={false}>
            <LyricPage activeIndex={pageIndex} />
          </View>
        </PagerView>
        <Player />
      </View>
    </View>
  )
})

const styles = createStyle({
  root: {
    flex: 1,
    backgroundColor: M.ink0,
    overflow: 'hidden',
  },
  glowLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 0,
  },
  container: {
    flex: 1,
    flexDirection: 'column',
    zIndex: 1,
  },
  pagerView: {
    flex: 1,
  },
})
