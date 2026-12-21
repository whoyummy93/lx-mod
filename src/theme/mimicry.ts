/**
 * 拟声风（Mimicry Skin）设计令牌 —— LX Music 魔改版专用
 *
 * 用法：
 *   import { M, neu, inset, pill, ring, glow } from '@/theme/mimicry'
 *   import { useMimicrySkin } from '@/theme/mimicry'   // 组件里订阅主题切换
 *
 * 支持深/浅两套（像素级镜像）：
 *   - 深色「拟声」：墨底 + 铜金高光
 *   - 浅色「拟声·白」：象牙白底 + 铜金描边（新拟态阴影方向反转）
 * 令牌为 getter，读取时按当前皮肤返回对应色值；色板与样式换肤登记表在
 * skinPalette.ts（模块级 createStyle 的换肤在 core/theme 切换时统一改写）。
 */
import { type ViewStyle } from 'react-native'
import { useEffect, useState } from 'react'
import themeState from '@/store/theme/state'
import {
  DARK,
  LIGHT,
  getSkinMode,
  palette,
  setSkinMode,
  skinModeOf,
} from './skinPalette'

export { getSkinMode, skinModeOf }

const isLight = () => getSkinMode() === 'light'

/** 皮肤令牌：读取时按当前深/浅皮肤返回色值 */
export const M = {
  get ink0() { return palette().ink0 },
  get ink1() { return palette().ink1 },
  get ink2() { return palette().ink2 },
  get ink3() { return palette().ink3 },
  get line() { return palette().line },
  get hi() { return palette().hi },
  get lo() { return palette().lo },
  get copper() { return palette().copper },
  get copperDeep() { return palette().copperDeep },
  get copperGlow() { return palette().copperGlow },
  get jade() { return palette().jade },
  get text() { return palette().text },
  get text2() { return palette().text2 },
  get text3() { return palette().text3 },
  get shadow() { return palette().shadowColor },
  get track() { return palette().track },
  get trackEdge() { return palette().trackEdge },
  get buffer() { return palette().buffer },
  get dragTrack() { return palette().dragTrack },
  get dragFill() { return palette().dragFill },
  get knobHi() { return palette().knobHi },
  get thumbRing() { return palette().thumbRing },
  get copperLine() { return palette().copperLine },
  get lyricAltActive() { return palette().lyricAltActive },
  get lyricAltNormal() { return palette().lyricAltNormal },
  get lyricHalo() { return palette().lyricHalo },
  r8: 8, r14: 14, r22: 22, r28: 28, r999: 999,
} as const

/** 由 core/theme 在主题切换时同步皮肤模式；切换成功返回 true 并已改写模块级样式 */
export const applySkinTheme = (themeId: string) => setSkinMode(skinModeOf(themeId))

/** 组件订阅皮肤切换：主题 id 变化触发重渲染，让内联样式里的 M getter 重新求值 */
export const useMimicrySkin = () => {
  const [id, setId] = useState(themeState.theme.id)
  useEffect(() => {
    const handler = (theme: { id: string }) => {
      applySkinTheme(theme.id)
      setId(theme.id)
    }
    global.state_event.on('themeUpdated', handler)
    // 挂载时同步一次（模块可能在主题应用后才加载）
    applySkinTheme(themeState.theme.id)
    setId(themeState.theme.id)
    return () => { global.state_event.off('themeUpdated', handler) }
  }, [])
  return id
}

/** 抬起面：卡片 / 按钮（浅色下阴影方向反转、高光在上） */
export const neu = (radius: number = M.r22): ViewStyle => ({
  backgroundColor: M.ink2,
  borderWidth: 1,
  borderTopColor: M.hi,
  borderLeftColor: palette().raisedTop,
  borderRightColor: palette().raisedRight,
  borderBottomColor: M.lo,
  borderRadius: radius,
  shadowColor: palette().shadowColor,
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: palette().shadowOpacity,
  shadowRadius: 14,
  elevation: 8,
})

/** 内凹槽：进度条底槽 / 输入框 / 次级按钮 */
export const inset = (radius: number = M.r14): ViewStyle => ({
  backgroundColor: M.ink1,
  borderWidth: 1,
  borderTopColor: palette().insetTop,
  borderLeftColor: palette().insetLeft,
  borderRightColor: palette().insetRight,
  borderBottomColor: palette().insetBottom,
  borderRadius: radius,
})

/** 胶囊圆角 */
export const pill = { borderRadius: M.r999 } as const

/** 同心圆描边（唱盘、状态点） */
export const ring = (width: number = 1, color: string = M.hi): ViewStyle => ({
  borderWidth: width,
  borderColor: color,
  borderRadius: M.r999,
})

/** 光晕（氛围层，仅深色皮肤使用） */
export const glow = (color: string = M.copper, size: number = 420, opacity: number = 0.07): ViewStyle => ({
  position: 'absolute',
  width: size,
  height: size,
  borderRadius: size / 2,
  backgroundColor: color,
  opacity,
})

/** 铜质主键 */
export const copperBtn = (radius: number = M.r999): ViewStyle => ({
  backgroundColor: M.copper,
  borderWidth: 1,
  borderTopColor: isLight() ? 'rgba(255,255,255,0.6)' : 'rgba(255,235,200,0.55)',
  borderBottomColor: M.copperDeep,
  borderRadius: radius,
  shadowColor: M.copperDeep,
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: isLight() ? 0.32 : 0.5,
  shadowRadius: 12,
  elevation: 10,
})

/** 1px 暖色分隔线 */
export const divider = { height: 1, backgroundColor: M.line } as const

/** 铜色竖条（选中态标记） */
export const activeMark = { width: 3, height: 16, borderRadius: 2, backgroundColor: M.copper } as const

export { DARK, LIGHT }

export default M
