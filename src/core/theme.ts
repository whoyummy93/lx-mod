import themeActions from '@/store/theme/action'
import { applySkinTheme } from '@/theme/mimicry'
import { getTheme } from '@/theme/themes'
import { updateSetting } from './common'
import themeState from '@/store/theme/state'
import { pushHomeScreen } from '@/navigation/navigation'

export const setShouldUseDarkColors = (shouldUseDarkColors: boolean) => {
  themeActions.setShouldUseDarkColors(shouldUseDarkColors)
}

export const applyTheme = (theme: LX.Theme) => {
  // 同一皮肤（深↔深 / 浅↔浅）切换只是换主题色，模块级样式无需改写
  applySkinTheme(theme.id)
  themeActions.setTheme(theme)
}

export const setTheme = (id: string) => {
  updateSetting({ 'theme.id': id })
  void getTheme().then(theme => {
    if (theme.id == themeState.theme.id) return
    // 深/浅皮肤互切：applyTheme 内会把模块级 createStyle 固化的 M 令牌整体改写，
    // 需要重建根栈让所有界面按新色板重新渲染（否则只有内联色会变，背景仍是旧色）
    const skinChanged = applySkinTheme(theme.id)
    themeActions.setTheme(theme)
    if (skinChanged) void pushHomeScreen()
  })
}
