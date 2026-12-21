import { memo, useCallback, useMemo } from 'react'
import { TouchableOpacity, View } from 'react-native'
import { useKeyboard } from '@/utils/hooks'

import Pic from './components/Pic'
import Title from './components/Title'
import PlayInfo from './components/PlayInfo'
import ControlBtn from './components/ControlBtn'
import ProgressLine from './components/ProgressLine'
import { createStyle } from '@/utils/tools'
import { useSettingValue } from '@/store/setting/hook'
import { M, neu } from '@/theme/mimicry'
import { navigations } from '@/navigation'
import { usePlayerMusicInfo } from '@/store/player/hook'
import commonState from '@/store/common/state'


export default memo(({ isHome = false }: { isHome?: boolean }) => {
  const { keyboardShown } = useKeyboard()
  const autoHidePlayBar = useSettingValue('common.autoHidePlayBar')
  const musicInfo = usePlayerMusicInfo()

  const handleOpenDetail = useCallback(() => {
    if (!musicInfo.id) return
    navigations.pushPlayDetailScreen(commonState.componentIds.home!)
  }, [musicInfo.id])

  const playerComponent = useMemo(() => (
    <View style={styles.wrap}>
      <View style={styles.capsule}>
        <View style={styles.row}>
          <Pic isHome={isHome} />
          <TouchableOpacity style={styles.center} activeOpacity={0.8} onPress={handleOpenDetail}>
            <Title isHome={isHome} />
            <PlayInfo isHome={isHome} />
          </TouchableOpacity>
          <View style={styles.right}>
            <ControlBtn />
          </View>
        </View>
        {/* 进度线贴胶囊底边，贯穿整条（Apple Music / Spotify 的 mini player 都是这个做法） */}
        <ProgressLine isHome={isHome} />
      </View>
    </View>
  ), [isHome, handleOpenDetail])

  return autoHidePlayBar && keyboardShown ? null : playerComponent
})


const styles = createStyle({
  // 悬浮胶囊：左右 12 / 底部 8 外边距
  wrap: {
    marginLeft: 12,
    marginRight: 12,
    marginTop: 2,
    marginBottom: 8,
  },
  capsule: {
    ...neu(M.r22),
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 8,
  },
  center: {
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 1,
    paddingLeft: 10,
    paddingRight: 4,
    justifyContent: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 0,
    flexShrink: 0,
    paddingLeft: 2,
  },
})
