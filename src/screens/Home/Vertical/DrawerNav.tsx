import { memo } from 'react'
import { ScrollView, TouchableOpacity, View } from 'react-native'
import { useI18n } from '@/lang'
import { useNavActiveId, useStatusbarHeight } from '@/store/common/hook'
import { Icon } from '@/components/common/Icon'
import { confirmDialog, createStyle, exitApp as backHome } from '@/utils/tools'
import { NAV_MENUS } from '@/config/constant'
import type { InitState } from '@/store/common/state'
// import { navigations } from '@/navigation'
// import commonState from '@/store/common/state'
import { exitApp, setNavActiveId } from '@/core/common'
import Text from '@/components/common/Text'
import { useSettingValue } from '@/store/setting/hook'
import { M, activeMark, inset } from '@/theme/mimicry'

const styles = createStyle({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 36,
    paddingBottom: 28,
    paddingLeft: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLogo: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContent: {
    paddingLeft: 12,
  },
  headerText: {
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  headerSubText: {
    paddingTop: 2,
    letterSpacing: 1,
  },
  menus: {
    flex: 1,
  },
  list: {
    paddingTop: 4,
    paddingBottom: 4,
  },
  groupTitle: {
    paddingLeft: 24,
    paddingTop: 14,
    paddingBottom: 6,
    letterSpacing: 1,
  },
  menuItem: {
    flexDirection: 'row',
    height: 46,
    marginLeft: 10,
    marginRight: 10,
    paddingLeft: 8,
    paddingRight: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  menuItemActive: {
    backgroundColor: M.ink2,
    borderWidth: 1,
    borderTopColor: M.hi,
    borderLeftColor: M.line,
    borderRightColor: M.line,
    borderBottomColor: M.lo,
  },
  activeBar: {
    ...activeMark,
    marginRight: 4,
  },
  barSpace: {
    width: 3,
    height: 16,
    marginRight: 4,
  },
  iconContent: {
    width: 24,
    alignItems: 'center',
  },
  text: {
    paddingLeft: 16,
  },
  footer: {
    paddingBottom: 8,
  },
})

const Header = () => {
  const statusBarHeight = useStatusbarHeight()
  return (
    <View style={{ paddingTop: statusBarHeight }}>
      <View style={styles.header}>
        <View style={{ ...styles.headerLogo, ...inset(14) }}>
          <Icon name="logo" color={M.copper} size={24} />
        </View>
        <View style={styles.headerTextContent}>
          <Text style={styles.headerText} size={20} color={M.text}>拟声·洛雪</Text>
          <Text style={styles.headerSubText} size={11} color={M.text3}>MIMICRY · 拟声</Text>
        </View>
      </View>
    </View>
  )
}

type IdType = InitState['navActiveId'] | 'nav_exit' | 'back_home'

const MenuItem = ({ id, icon, onPress }: {
  id: IdType
  icon: string
  onPress: (id: IdType) => void
}) => {
  const t = useI18n()
  const activeId = useNavActiveId()

  const active = activeId == id

  return active
    ? <View style={{ ...styles.menuItem, ...styles.menuItemActive }}>
        <View style={styles.activeBar} />
        <View style={styles.iconContent}>
          <Icon name={icon} size={20} color={M.copper} />
        </View>
        <Text style={styles.text} size={14} color={M.copper}>{t(id)}</Text>
      </View>
    : <TouchableOpacity style={styles.menuItem} onPress={() => { onPress(id) }}>
        <View style={styles.barSpace} />
        <View style={styles.iconContent}>
          <Icon name={icon} size={20} color={M.text2} />
        </View>
        <Text style={styles.text} size={14} color={M.text2}>{t(id)}</Text>
      </TouchableOpacity>
}

export default memo(() => {
  // console.log('render drawer nav')
  const showBackBtn = useSettingValue('common.showBackBtn')
  const showExitBtn = useSettingValue('common.showExitBtn')
  const t = useI18n()

  const handlePress = (id: IdType) => {
    switch (id) {
      case 'nav_exit':
        void confirmDialog({
          message: global.i18n.t('exit_app_tip'),
          confirmButtonText: global.i18n.t('list_remove_tip_button'),
        }).then(isExit => {
          if (!isExit) return
          exitApp('Exit Btn')
        })
        return
      case 'back_home':
        backHome()
        return
    }

    global.app_event.changeMenuVisible(false)
    setNavActiveId(id)
  }


  return (
    <View style={{ ...styles.container, backgroundColor: M.ink0 }}>
      <Header />
      <ScrollView style={styles.menus}>
        <View style={styles.list}>
          <Text style={styles.groupTitle} size={11} color={M.text3}>浏览</Text>
          {NAV_MENUS.map(menu => <MenuItem key={menu.id} id={menu.id} icon={menu.icon} onPress={handlePress} />)}
        </View>
      </ScrollView>

      {
        showBackBtn || showExitBtn
          ? (
              <View style={styles.footer}>
                <Text style={styles.groupTitle} size={11} color={M.text3}>其他</Text>
                {
                  showBackBtn ? <MenuItem id="back_home" icon="home" onPress={handlePress} /> : null
                }
                {
                  showExitBtn ? <MenuItem id="nav_exit" icon="exit2" onPress={handlePress} /> : null
                }
              </View>
            )
          : null
      }
    </View>
  )
})
