import { useEffect, useRef } from 'react'
import { View } from 'react-native'
// import { getWindowSise, onDimensionChange } from '@/utils/tools'
import DrawerNav from './DrawerNav'
import Header from './Header'
import Main from './Main'
import { useSettingValue } from '@/store/setting/hook'
import { COMPONENT_IDS } from '@/config/constant'
import DrawerLayoutFixed, { type DrawerLayoutFixedType } from '@/components/common/DrawerLayoutFixed'
import { scaleSizeW } from '@/utils/pixelRatio'
import { createStyle } from '@/utils/tools'
import { M, glow, getSkinMode, useMimicrySkin } from '@/theme/mimicry'

const MAX_WIDTH = scaleSizeW(300)

const Content = () => {
  const drawer = useRef<DrawerLayoutFixedType>(null)
  const drawerLayoutPosition = useSettingValue('common.drawerLayoutPosition')
  useMimicrySkin()
  // 光晕只属于深色墨底；浅色皮肤下这类大圆会露出硬边，直接不渲染
  const showGlow = getSkinMode() === 'dark'

  useEffect(() => {
    const changeVisible = (visible: boolean) => {
      if (visible) {
        drawer.current?.openDrawer()
      } else {
        drawer.current?.closeDrawer()
      }
    }

    global.app_event.on('changeMenuVisible', changeVisible)

    return () => {
      global.app_event.off('changeMenuVisible', changeVisible)
    }
  }, [])

  const navigationView = () => <DrawerNav />
  // console.log('render drawer content')

  return (
    <View style={styles.container}>
      {/* 拟物皮肤：底色光晕层（规范 3 节，渐变用叠加半透明 View 模拟；仅深色皮肤） */}
      {showGlow ? (
        <>
          <View pointerEvents="none" style={{ ...glow(M.copper, 760, 0.05), bottom: -430, left: -260 }} />
          <View pointerEvents="none" style={{ ...glow(M.jade, 680, 0.035), top: -420, right: -300 }} />
        </>
      ) : null}
      <DrawerLayoutFixed
        ref={drawer}
        widthPercentage={0.7}
        widthPercentageMax={MAX_WIDTH}
        visibleNavNames={[COMPONENT_IDS.home]}
        // drawerWidth={width}
        drawerPosition={drawerLayoutPosition}
        renderNavigationView={navigationView}
      >
        <Header />
        <Main />
        {/* <View style={styles.container}>
        </View> */}
      </DrawerLayoutFixed>
    </View>
  )
}

const styles = createStyle({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: M.ink0,
  },
})

export default Content
