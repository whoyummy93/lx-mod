import { View } from 'react-native'

import Button from '@/components/common/Button'
import { type TagInfoItem } from '@/store/songlist/state'
import { createStyle } from '@/utils/tools'
import Text from '@/components/common/Text'
import { M, inset } from '@/theme/mimicry'

export interface TagGroupProps {
  name: string
  list: TagInfoItem[]
  onTagChange: (name: string, id: string) => void
  activeId: string
}

export default ({ name, list, onTagChange, activeId }: TagGroupProps) => {
  return (
    <View>
      {
        name
          ? <Text style={styles.tagTypeTitle} size={11} color={M.text3}>{name}</Text>
          : null
      }
      <View style={styles.tagTypeList}>
        {list.map(item => (
          activeId == item.id
            ? (
                <View style={{ ...styles.tagButton, ...styles.tagButtonActive }} key={item.id}>
                  <Text style={styles.tagButtonText} size={12} color={M.copper}>{item.name}</Text>
                </View>
              )
            : (
                <Button
                  style={{ ...styles.tagButton, ...inset(15) }}
                  key={item.id}
                  onPress={() => { onTagChange(item.name, item.id) }}
                >
                  <Text style={styles.tagButtonText} size={12} color={M.text2} >{item.name}</Text>
                </Button>
              )

        ))}
      </View>
    </View>
  )
}

const styles = createStyle({
  // 拟物皮肤：标签抽屉（胶囊 chip，选中铜色描边）
  tagTypeTitle: {
    marginTop: 16,
    marginBottom: 10,
    letterSpacing: 1,
  },
  tagTypeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagButton: {
    marginRight: 8,
    marginBottom: 8,
  },
  tagButtonActive: {
    backgroundColor: M.ink2,
    borderWidth: 1,
    borderColor: M.copperDeep,
    borderRadius: 15,
  },
  tagButtonText: {
    paddingLeft: 12,
    paddingRight: 12,
    paddingTop: 7,
    paddingBottom: 7,
  },
})
