import { memo } from 'react'
import { View } from 'react-native'
import Button from '@/components/common/Button'

import { createStyle } from '@/utils/tools'
import { pop } from '@/navigation'
import commonState from '@/store/common/state'
import Text from '@/components/common/Text'
import { handleCollect, handlePlay } from './listAction'
import songlistState from '@/store/songlist/state'
import { useI18n } from '@/lang'
import { useListInfo } from './state'
import { M, copperBtn, inset } from '@/theme/mimicry'
// import { NAV_SHEAR_NATIVE_IDS } from '@/config/constant'

export default memo(() => {
  const t = useI18n()
  const info = useListInfo()

  const back = () => {
    void pop(commonState.componentIds.songlistDetail!)
  }

  const handlePlayAll = () => {
    if (!songlistState.listDetailInfo.info.name) return
    void handlePlay(info.id, info.source, songlistState.listDetailInfo.list)
  }

  const handleCollection = () => {
    if (!songlistState.listDetailInfo.info.name) return
    void handleCollect(info.id, info.source, songlistState.listDetailInfo.info.name || info.name)
  }

  return (
    <View style={styles.container}>
      <Button onPress={handleCollection} style={{ ...styles.controlBtn, ...inset(999) }}>
        <Text style={styles.controlBtnText} size={13} color={M.text2}>{t('collect_songlist')}</Text>
      </Button>
      <Button onPress={handlePlayAll} style={{ ...styles.controlBtn, ...styles.playAllBtn, ...copperBtn(999) }}>
        <Text style={styles.controlBtnText} size={13} color={'#1a1207'}>{t('play_all')}</Text>
      </Button>
      <Button onPress={back} style={{ ...styles.controlBtn, ...inset(999) }}>
        <Text style={styles.controlBtnText} size={13} color={M.text2}>{t('back')}</Text>
      </Button>
    </View>
  )
})

const styles = createStyle({
  // 拟物皮肤：三等分胶囊操作条
  container: {
    flexDirection: 'row',
    width: '100%',
    flexGrow: 0,
    flexShrink: 0,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 14,
    gap: 8,
  },
  controlBtn: {
    flexGrow: 1,
    flexShrink: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playAllBtn: {
    borderWidth: 1,
  },
  controlBtnText: {
    textAlign: 'center',
    fontWeight: '600',
  },
})

