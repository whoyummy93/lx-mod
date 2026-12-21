import { memo, useCallback, useState } from 'react'
import { View } from 'react-native'

import Status from './Status'
import { useProgress } from '@/store/player/hook'
import { createStyle } from '@/utils/tools'
import Text from '@/components/common/Text'
import { COMPONENT_IDS } from '@/config/constant'
import { usePageVisible } from '@/store/common/hook'
import { M } from '@/theme/mimicry'

const FONT_SIZE = 11

const PlayTimeCurrent = ({ timeStr }: { timeStr: string }) => {
  return <Text size={FONT_SIZE} color={M.text3} style={styles.time}>{timeStr}</Text>
}

const PlayTimeMax = memo(({ timeStr }: { timeStr: string }) => {
  return <Text size={FONT_SIZE} color={M.text3} style={styles.time}>{timeStr}</Text>
})

export default ({ isHome }: { isHome: boolean }) => {
  const [autoUpdate, setAutoUpdate] = useState(true)
  const { maxPlayTimeStr, nowPlayTimeStr } = useProgress(autoUpdate)

  usePageVisible([COMPONENT_IDS.home], useCallback((visible) => {
    if (isHome) setAutoUpdate(visible)
  }, [isHome]))

  return (
    <View style={styles.container}>
      <View style={styles.status}>
        <Status autoUpdate={autoUpdate} />
      </View>
      <View style={styles.timeRow} >
        <PlayTimeCurrent timeStr={nowPlayTimeStr} />
        <Text size={FONT_SIZE} color={M.text3} style={styles.time}> / </Text>
        <PlayTimeMax timeStr={maxPlayTimeStr} />
      </View>
    </View>
  )
}


const styles = createStyle({
  container: {
    maxHeight: 36,
    flexGrow: 1,
    flexShrink: 0,
    paddingHorizontal: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  status: {
    flexGrow: 1,
    flexShrink: 1,
    paddingRight: 6,
  },
  timeRow: {
    flexGrow: 0,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  time: {
    fontVariant: ['tabular-nums'],
  },
})
