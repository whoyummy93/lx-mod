import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { View, PanResponder, type ViewStyle } from 'react-native'
import { createStyle } from '@/utils/tools'
import { scaleSizeW, scaleSizeH } from '@/utils/pixelRatio'
import { useDrag } from '@/utils/hooks'
import { M } from '@/theme/mimicry'


// 内凹细槽：高 6，铜色填充，14 铜色圆钮（色值随深/浅皮肤取，见 @/theme/mimicry）

const DefaultBar = memo(() => {
  return <View style={{ ...styles.progressBar, backgroundColor: M.track, position: 'absolute', width: '100%', left: 0, top: 0 }}></View>
})

const BufferedBar = memo(({ progress }: { progress: number }) => {
  return <View style={{ ...styles.progressBar, backgroundColor: M.buffer, position: 'absolute', width: `${progress * 100}%`, left: 0, top: 0 }}></View>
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


const Progress = ({ progress, duration, buffered }: {
  progress: number
  duration: number
  buffered: number
}) => {
  const [draging, setDraging] = useState(false)
  const [dragProgress, setDragProgress] = useState(0)
  const progressStr: `${number}%` = `${progress * 100}%`

  const progressDotStyle = useMemo<ViewStyle>(() => ({
    width: progressDotSize,
    height: progressDotSize,
    borderRadius: progressDotSize / 2,
    position: 'absolute',
    right: -progressDotSize / 2,
    top: (progressBarSize - progressDotSize) / 2,
    backgroundColor: M.copper,
    borderWidth: 1,
    borderTopColor: M.knobHi,
    borderBottomColor: M.copperDeep,
    shadowColor: M.copperDeep,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 4,
  }), [])

  const durationRef = useRef(duration)
  useEffect(() => {
    durationRef.current = duration
  }, [duration])
  const onSetProgress = useCallback((progress: number) => {
    global.app_event.setProgress(progress * durationRef.current)
  }, [])

  return (
    <View style={styles.progress}>
      <View style={styles.rail}>
        <DefaultBar />
        <BufferedBar progress={buffered} />
        {
          draging
            ? (
                <>
                  <View style={{ ...styles.progressBar, backgroundColor: M.dragTrack, width: progressStr, position: 'absolute', left: 0, top: 0 }} />
                  <View style={{ ...styles.progressBar, backgroundColor: M.dragFill, width: `${dragProgress * 100}%`, position: 'absolute', left: 0, top: 0 }}>
                    <View style={progressDotStyle} />
                  </View>
                </>
              ) : (
                <View style={{ ...styles.progressBar, backgroundColor: M.copper, width: progressStr, position: 'absolute', left: 0, top: 0 }}>
                  <View style={progressDotStyle} />
                </View>
              )
        }
      </View>
      {/* 槽下 1px 高光，强化内凹感 */}
      <View style={styles.railEdge} />
      <PreassBar onDragState={setDraging} setDragProgress={setDragProgress} onSetProgress={onSetProgress} />
    </View>
  )
}


const progressContentPadding = 11
const progressHeight = 6
const progressBarSize = scaleSizeH(progressHeight)
const progressDotSize = scaleSizeW(14)
const progressContentHeight = progressContentPadding * 2 + progressHeight

const styles = createStyle({
  progress: {
    width: '100%',
    height: progressContentHeight,
    paddingTop: progressContentPadding,
    paddingBottom: progressContentPadding,
    zIndex: 1,
  },
  rail: {
    height: progressHeight,
    borderRadius: 3,
    backgroundColor: M.track,
  },
  railEdge: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: progressContentPadding + progressHeight,
    height: 1,
    backgroundColor: M.trackEdge,
  },
  progressBar: {
    height: progressHeight,
    borderRadius: 3,
  },
  pressBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: progressContentHeight,
    paddingTop: progressContentPadding,
    paddingBottom: progressContentPadding,
    width: '100%',
    zIndex: 6,
  },
})

export default Progress
