/**
 * 拟声皮肤色板 / 皮肤状态 / 模块级样式换肤登记表。
 *
 * 背景：项目里绝大多数样式是模块级 `const styles = createStyle({...M.ink0...})`，
 * 模块只在首次 import 时求值一次。深/浅皮肤共用一个主题系统时，这些样式会被
 * "固化"成首次求值那套色板，切换皮肤后即使重建根栈也不会重新执行模块。
 *
 * 做法：
 * 1. 色板 DARK / LIGHT 的键名一一对应，值尽量互不重复；
 * 2. createStyle 创建样式后调用 registerSkinStyle 登记快照；
 * 3. 皮肤切换时 setSkinMode 把登记过的样式对象按色板映射就地改写
 *    （bundle 以 --dev false 打包，StyleSheet.create 不 freeze，可安全改写），
 *    再配合 core/theme 的 pushHomeScreen 重建根栈，让界面按新色板重新渲染。
 *
 * 该文件不依赖任何业务模块，避免与 tools/mimicry 形成循环引用。
 */

export type SkinMode = 'dark' | 'light'

export const DARK = {
  ink0: '#0d1013', ink1: '#151a1e', ink2: '#1d2429', ink3: '#283136',
  line: 'rgba(255,255,255,0.07)', hi: 'rgba(255,255,255,0.10)', lo: 'rgba(0,0,0,0.55)',
  copper: '#d8a15e', copperDeep: '#9a6b32', copperGlow: 'rgba(216,161,94,0.16)', jade: '#6fb3a8',
  text: '#ece6db', text2: '#a09a90', text3: '#6e6960',
  raisedTop: 'rgba(255,255,255,0.045)', raisedRight: 'rgba(0,0,0,0.36)',
  insetTop: 'rgba(0,0,0,0.65)', insetLeft: 'rgba(0,0,0,0.35)',
  insetRight: 'rgba(255,255,255,0.05)', insetBottom: 'rgba(255,255,255,0.09)',
  shadowColor: '#000000', shadowOpacity: 0.45,
  frameBg: 'rgba(0,0,0,0.2)',
  sourceLabelBg: 'rgba(13,16,19,0.7)',
  // 进度条 / 歌词 / 铜色描边等零散色
  track: '#0a0d10',
  trackEdge: 'rgba(255,255,255,0.06)',
  buffer: 'rgba(216,161,94,0.22)',
  dragTrack: 'rgba(216,161,94,0.4)',
  dragFill: 'rgba(236,230,219,0.92)',
  knobHi: 'rgba(255,235,200,0.55)',
  thumbRing: 'rgba(255,255,255,0.35)',
  copperLine: 'rgba(216,161,94,0.45)',
  lyricAltActive: 'rgba(216,161,94,0.55)',
  lyricAltNormal: 'rgba(110,105,96,0.9)',
  lyricHalo: 'rgba(216,161,94,0.5)',
} as const

export const LIGHT = {
  ink0: '#f6f3ee', ink1: '#ece8e1', ink2: '#ffffff', ink3: '#e7e1d8',
  line: 'rgba(43,38,32,0.09)', hi: 'rgba(255,255,255,0.95)', lo: 'rgba(120,105,82,0.20)',
  copper: '#a87434', copperDeep: '#7d5321', copperGlow: 'rgba(168,116,52,0.14)', jade: '#4a8f83',
  text: '#2b2620', text2: '#6e6559', text3: '#9c9286',
  // 四个白色高光刻意取不同透明度，保证浅→深反查一对一
  raisedTop: 'rgba(255,255,255,0.99)', raisedRight: 'rgba(120,105,82,0.18)',
  insetTop: 'rgba(120,105,82,0.28)', insetLeft: 'rgba(120,105,82,0.16)',
  insetRight: 'rgba(255,255,255,0.92)', insetBottom: 'rgba(255,255,255,1)',
  shadowColor: '#8a7a63', shadowOpacity: 0.28,
  frameBg: 'rgba(120,105,82,0.10)',
  sourceLabelBg: 'rgba(43,38,32,0.72)',
  track: '#d8d2c8',
  trackEdge: 'rgba(255,255,255,0.9)',
  buffer: 'rgba(168,116,52,0.26)',
  dragTrack: 'rgba(168,116,52,0.32)',
  dragFill: '#241f1a',
  knobHi: 'rgba(255,255,255,0.8)',
  thumbRing: 'rgba(255,255,255,0.88)',
  copperLine: 'rgba(168,116,52,0.45)',
  lyricAltActive: 'rgba(168,116,52,0.55)',
  lyricAltNormal: 'rgba(110,101,89,0.9)',
  lyricHalo: 'rgba(168,116,52,0.5)',
} as const

export type PaletteKey = keyof typeof DARK

let skinMode: SkinMode = 'dark'

export const getSkinMode = (): SkinMode => skinMode

export const skinModeOf = (themeId: string): SkinMode => themeId === 'mimicry_light' ? 'light' : 'dark'

export const palette = () => skinMode === 'light' ? LIGHT : DARK

/** 由键名生成两个方向的值映射 */
const buildMap = (from: Record<string, string | number>, to: Record<string, string | number>) => {
  const map: Record<string, string> = {}
  for (const key of Object.keys(from) as PaletteKey[]) {
    const a = from[key]
    const b = to[key]
    if (typeof a === 'string' && typeof b === 'string' && a !== b) map[a] = b
  }
  return map
}

const D2L = buildMap(DARK, LIGHT)
const L2D = buildMap(LIGHT, DARK)

type SkinStyle = Record<string, any>

interface Entry {
  style: SkinStyle
  mode: SkinMode
  snapshot: SkinStyle
}

const registry: Entry[] = []

const clone = <T>(value: T): T => {
  if (Array.isArray(value)) return value.map(v => clone(v)) as unknown as T
  if (value && typeof value === 'object') {
    const out: Record<string, any> = {}
    for (const [k, v] of Object.entries(value)) out[k] = clone(v)
    return out as T
  }
  return value
}

const mapValue = (value: any, map: Record<string, string>): any => {
  if (typeof value === 'string') return map[value] ?? value
  if (Array.isArray(value)) return value.map(v => mapValue(v, map))
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) value[key] = mapValue(value[key], map)
  }
  return value
}

const assignStyle = (target: SkinStyle, source: SkinStyle) => {
  for (const key of Object.keys(target)) {
    if (!(key in source)) delete target[key]
  }
  for (const [key, value] of Object.entries(source)) {
    target[key] = value
  }
}

/**
 * 登记一个 createStyle 产物。皮肤不是 dark 时立即按当前色板改写一次，
 * 保证「浅色皮肤下才被懒加载的模块」也拿到正确颜色。
 */
export const registerSkinStyle = (style: SkinStyle) => {
  const entry: Entry = { style, mode: skinMode, snapshot: clone(style) }
  registry.push(entry)
  if (skinMode !== 'dark') {
    const mapped = mapValue(clone(entry.snapshot), skinMode === 'light' ? D2L : L2D)
    assignStyle(style, mapped)
  }
}

/** 切换皮肤并把所有已登记样式改写成目标色板的颜色 */
export const setSkinMode = (mode: SkinMode): boolean => {
  if (mode === skinMode) return false
  skinMode = mode
  for (const entry of registry) {
    const map = entry.mode === 'dark' ? D2L : L2D
    const mapped = entry.mode === mode
      ? clone(entry.snapshot)
      : mapValue(clone(entry.snapshot), map)
    assignStyle(entry.style, mapped)
  }
  return true
}

export default {
  DARK,
  LIGHT,
  palette,
  getSkinMode,
  skinModeOf,
  setSkinMode,
  registerSkinStyle,
}
