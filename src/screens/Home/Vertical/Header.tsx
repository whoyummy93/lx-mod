import { View, TouchableOpacity } from 'react-native'
// import Button from '@/components/common/Button'
// import { navigations } from '@/navigation'
// import { BorderWidths } from '@/theme'
import { useNavActiveId, useStatusbarHeight } from '@/store/common/hook'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import StatusBar from '@/components/common/StatusBar'
import { useSettingValue } from '@/store/setting/hook'
import { scaleSizeH } from '@/utils/pixelRatio'
import { type InitState as CommonState } from '@/store/common/state'
import SearchTypeSelector from '@/screens/Home/Views/Search/SearchTypeSelector'
import { M, inset } from '@/theme/mimicry'

const headerComponents: Partial<Record<CommonState['navActiveId'], React.ReactNode>> = {
  nav_search: <SearchTypeSelector />,
}

// 拟物皮肤：固定的品牌副标题（规范 4.3：22px 大标题 + 12px M.text3 副标题）
const SUB_TITLE = 'MIMICRY · 拟声'

const BrandMark = () => (
  <View style={{ ...styles.avatar, ...inset(999) }}>
    <Icon color={M.copper} name="logo" size={16} />
  </View>
)

const MenuButton = ({ onPress }: { onPress: () => void }) => (
  <TouchableOpacity style={{ ...styles.iconBtn, ...inset(999) }} activeOpacity={0.7} onPress={onPress}>
    <Icon color={M.text2} name="menu" size={16} />
  </TouchableOpacity>
)

const TitleBlock = ({ onPress }: { onPress: () => void }) => {
  const id = useNavActiveId()
  const t = useI18n()

  return (
    <TouchableOpacity style={styles.titleBtn} activeOpacity={0.7} onPress={onPress}>
      <Text style={styles.title} size={22} color={M.text} numberOfLines={1}>{t(id)}</Text>
      <Text style={styles.subTitle} size={12} color={M.text3} numberOfLines={1}>{SUB_TITLE}</Text>
    </TouchableOpacity>
  )
}

const LeftHeader = () => {
  const id = useNavActiveId()
  const statusBarHeight = useStatusbarHeight()

  const openMenu = () => {
    global.app_event.changeMenuVisible(true)
  }

  return (
    <View style={{
      ...styles.container,
      height: scaleSizeH(64) + statusBarHeight,
      paddingTop: statusBarHeight,
    }}>
      <MenuButton onPress={openMenu} />
      <TitleBlock onPress={openMenu} />
      {headerComponents[id] ?? null}
      <BrandMark />
    </View>
  )
}

const RightHeader = () => {
  const id = useNavActiveId()
  const statusBarHeight = useStatusbarHeight()

  const openMenu = () => {
    global.app_event.changeMenuVisible(true)
  }
  return (
    <View style={{
      ...styles.container,
      height: scaleSizeH(64) + statusBarHeight,
      paddingTop: statusBarHeight,
    }}>
      <BrandMark />
      <TitleBlock onPress={openMenu} />
      {headerComponents[id] ?? null}
      <MenuButton onPress={openMenu} />
    </View>
  )
}

const Header = () => {
  const drawerLayoutPosition = useSettingValue('common.drawerLayoutPosition')

  return (
    <>
      <StatusBar />
      {
        drawerLayoutPosition == 'left'
          ? <LeftHeader />
          : <RightHeader />
      }

    </>
  )
}


const styles = createStyle({
  container: {
    paddingLeft: 10,
    paddingRight: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  titleBtn: {
    flex: 1,
    flexShrink: 1,
    height: '100%',
    paddingLeft: 12,
    justifyContent: 'center',
  },
  title: {
    fontWeight: '600',
  },
  subTitle: {
    paddingTop: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    marginLeft: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default Header
