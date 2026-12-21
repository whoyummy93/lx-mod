import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { View, PanResponder } from 'react-native'
import { useDrag } from '@/utils/hooks'
import { createStyle } from '@/utils/tools'
import { M } from '@/theme/mimicry'


// 拟物配色（令牌按深/浅皮肤取色，render 时求值）
const skin = () => ({
  track: M.track,
  buffer: M.buffer,
  fill: M.copper,
  dragTrack: M.dragTrack,
  dragFill: M.dragFill,
  thumb: M.copper,
})

interface BarProps {
  barHeight?: number
}

const DefaultBar = memo(({ barHeight, trackColor, hideTrack }: BarProps & { trackColor?: string, hideTrack?: boolean }) => {
  if (hideTrack) return null
  return <View style={{
    ...styles.progressBar,
    height: barHeight ?? '100%',
    backgroundColor: trackColor ?? skin().track,
    position: 'absolute',
    width: '100%',
    left: 0,
    top: 0,
  }}></View>
})

const BufferedBar = memo(({ progress, barHeight, hideBuffered }: BarProps & { progress: number, hideBuffered?: boolean }) => {
  if (hideBuffered) return null
  return <View style={{
    ...styles.progressBar,
    height: barHeight ?? '100%',
    backgroundColor: skin().buffer,
    position: 'absolute',
    width: `${progress * 100}%`,
    left: 0,
    top: 0,
  }}></View>
})

const PreassBar = memo(({ onDragState, setDragProgress, onSetProgress }: {
  onDragState: (drag: boolean) => void
  setDragProgress: (progress: number) => void
  onSetProgress: (progress: number) => void
}) => {
  const {
    onLayout,
    onDragStart,
    onDragEnd,
    onDrag,
  } = useDrag(onSetProgress, onDragState, setDragProgress)

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
      onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,

      onPanResponderMove: (evt, gestureState) => {
        onDrag(gestureState.dx)
      },
      onPanResponderGrant: (evt, gestureState) => {
        onDragStart(gestureState.dx, evt.nativeEvent.locationX)
      },
      onPanResponderRelease: () => {
        onDragEnd()
      },
    }),
  ).current

  return <View onLayout={onLayout} style={styles.pressBar} {...panResponder.panHandlers} />
})


export const ProgressPlain = ({ progress, duration, buffered, paddingTop, barHeight, showThumb = true, trackColor, hideTrack, hideBuffered }: {
  progress: number
  duration: number
  buffered: number
  paddingTop?: number
  barHeight?: number
  /** 是否显示拖拽圆点（迷你播放栏建议关掉，否则圆点会戳出细槽） */
  showThumb?: boolean
  trackColor?: string
  /** 隐藏未播放的底槽，只留已播放的进度线（更干净） */
  hideTrack?: boolean
  /** 隐藏缓冲进度 */
  hideBuffered?: boolean
}) => {
  const progressStr: `${number}%` = `${progress * 100}%`

  const durationRef = useRef(duration)
  useEffect(() => {
    durationRef.current = duration
  }, [duration])

  return (
    <View style={{ ...styles.progress, paddingTop }}>
      <View style={{ flex: 1 }}>
        <DefaultBar barHeight={barHeight} trackColor={trackColor} hideTrack={hideTrack} />
        <BufferedBar progress={buffered} barHeight={barHeight} hideBuffered={hideBuffered} />
        <View style={{
          ...styles.progressBar,
          height: barHeight ?? '100%',
          backgroundColor: skin().fill,
          width: progressStr,
          position: 'absolute',
          left: 0,
          top: 0,
        }} />
        {showThumb ? <View style={{ ...styles.thumb, left: progressStr, backgroundColor: skin().thumb }} /> : null}
      </View>
      <View style={styles.pressBar} />
    </View>
  )
}

const Progress = ({ progress, duration, buffered, paddingTop, barHeight, showThumb = true, trackColor, hideTrack, hideBuffered }: {
  progress: number
  duration: number
  buffered: number
  paddingTop?: number
  barHeight?: number
  showThumb?: boolean
  trackColor?: string
  hideTrack?: boolean
  hideBuffered?: boolean
}) => {
  const [draging, setDraging] = useState(false)
  const [dragProgress, setDragProgress] = useState(0)
  const progressStr: `${number}%` = `${progress * 100}%`

  const durationRef = useRef(duration)
  useEffect(() => {
    durationRef.current = duration
  }, [duration])
  const onSetProgress = useCallback((progress: number) => {
    global.app_event.setProgress(progress * durationRef.current)
  }, [])

  return (
    <View style={{ ...styles.progress, paddingTop }}>
      <View style={{ flex: 1 }}>
        <DefaultBar barHeight={barHeight} trackColor={trackColor} hideTrack={hideTrack} />
        <BufferedBar progress={buffered} barHeight={barHeight} hideBuffered={hideBuffered} />
        {
          draging
            ? (
                <>
                  <View style={{
                    ...styles.progressBar,
                    height: barHeight ?? '100%',
                    backgroundColor: skin().dragTrack,
                    width: progressStr,
                    position: 'absolute',
                    left: 0,
                    top: 0,
                  }} />
                  <View style={{
                    ...styles.progressBar,
                    height: barHeight ?? '100%',
                    backgroundColor: skin().dragFill,
                    width: `${dragProgress * 100}%`,
                    position: 'absolute',
                    left: 0,
                    top: 0,
                  }} />
                </>
              ) : (
                <>
                  <View style={{
                    ...styles.progressBar,
                    height: barHeight ?? '100%',
                    backgroundColor: skin().fill,
                    width: progressStr,
                    position: 'absolute',
                    left: 0,
                    top: 0,
                  }} />
                  {showThumb ? <View style={{ ...styles.thumb, left: progressStr, backgroundColor: skin().thumb }} /> : null}
                </>
              )
        }
      </View>
      <PreassBar onDragState={setDraging} setDragProgress={setDragProgress} onSetProgress={onSetProgress} />
    </View>
  )
}


const styles = createStyle({
  progress: {
    flex: 1,
    zIndex: 1,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  thumb: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
    marginLeft: -4.5,
    top: -2.5,
    borderWidth: 1,
    borderColor: M.thumbRing,
  },
  // 拖拽热区：向上多覆盖 8px。
  // 迷你播放栏的进度线只有 3px 高，若热区也只剩 3px 基本点不中。
  pressBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -8,
    bottom: 0,
  },
})

export default Progress
