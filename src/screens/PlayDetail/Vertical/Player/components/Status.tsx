// import { useLrcPlay } from '@/plugins/lyric'
import { useStatusText } from '@/store/player/hook'
import { createStyle } from '@/utils/tools'
import Text from '@/components/common/Text'
import { M } from '@/theme/mimicry'


export default () => {
  const statusText = useStatusText()

  return <Text style={styles.text} numberOfLines={1} size={12} color={M.text2}>{statusText}</Text>
}

const styles = createStyle({
  text: {
    textAlign: 'center',
  },
})
