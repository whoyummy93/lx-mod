import { memo, useCallback, useState } from 'react'
import { View } from 'react-native'

import Progress, { ProgressPlain } from '@/components/player/Progress'
import { useProgress } from '@/store/player/hook'
import { useBufferProgress } from '@/plugins/player'
import { useSettingValue } from '@/store/setting/hook'
import { usePageVisible } from '@/store/common/hook'
import { COMPONENT_IDS } from '@/config/constant'
import { createStyle } from '@/utils/tools'

// 迷你播放栏进度：只画一条已播放的铜色细线
//   - 高度 3，不画底槽（hideTrack）也不画圆点（showThumb=false）
//     底槽是纯黑（#0a0d10），贴在胶囊顶部会像一道裂缝；9px 圆点在 3px 细槽上
//     会上下各戳出 3px，视觉上像"线上顶了个球" —— 这两个是原来丑的主因。
//   - 拖拽热区仍由 Progress 内部的 PreassBar 覆盖整条，手势不受影响
const BAR_HEIGHT = 3
const BAR_PADDING_TOP = 0
const SIDE_PADDING = 0

export default memo(({ isHome }: { isHome: boolean }) => {
  const [autoUpdate, setAutoUpdate] = useState(true)
  const { maxPlayTime, progress } = useProgress(autoUpdate)
  const buffered = useBufferProgress()
  const allowProgressBarSeek = useSettingValue('common.allowProgressBarSeek')

  usePageVisible([COMPONENT_IDS.home], useCallback((visible) => {
    if (isHome) setAutoUpdate(visible)
  }, [isHome]))

  return (
    <View style={styles.container}>
      {
        allowProgressBarSeek
          ? <Progress progress={progress} duration={maxPlayTime} buffered={buffered} paddingTop={BAR_PADDING_TOP} barHeight={BAR_HEIGHT} showThumb={false} hideTrack hideBuffered />
          : <ProgressPlain progress={progress} duration={maxPlayTime} buffered={buffered} paddingTop={BAR_PADDING_TOP} barHeight={BAR_HEIGHT} showThumb={false} hideTrack hideBuffered />
      }
    </View>
  )
})

const styles = createStyle({
  container: {
    height: BAR_HEIGHT,
    paddingHorizontal: SIDE_PADDING,
    zIndex: 5,
  },
})
