# 拟声风皮肤规范（MIMICRY SKIN）

本仓库是 LX Music Mobile v1.9.4 的魔改分支：把原生「扁平绿意」界面改造成**对标〔拟声〕(mimicry.cool) 的新拟物 UI**，并作为独立包 `cn.lxmusic.mimicry` 与原版共存安装。

> 对标对象特征：深色墨底 + 铜金高光、软阴影／内凹槽的**新拟物（Neumorphism）**层次、实体旋钮与 VU 表式的机械感、大圆角卡片、封面唱盘、Q 弹过渡。我们把「拟物」落到 RN 里能做到的部分：多层描边、上高光下暗影、内凹进度槽、同心圆唱片、金属质感按钮。

## 1. 硬性约束（违反会导致装机后崩溃或黑屏）

1. **不能新增原生依赖**。可用：`react-native` 内置 `View/Text/Image/Animated/Pressable/StyleSheet/Dimensions`、已有 `react-native-vector-icons`(IcoMoon 字体)、`react-native-pager-view`、`@react-native-community/slider`、`react-native-navigation`。禁止 `react-native-linear-gradient`、`react-native-svg`、`@react-native-community/blur` 等需要重新编译的库。
2. **渐变用叠加半透明 View 模拟**：多层绝对定位 View + 低透明度，或 `<Image>` 叠加；不要试图引入 CSS gradient。
3. **主题色键名固定**：`theme['c-xxx']` 只能使用 `src/theme/themes/themes.ts` 里已存在的键（由 `createThemes.js` 生成）。新的拟物专用色/阴影一律从 `@/theme/mimicry` 引入（已存在，勿改其导出名）。
4. 所有新增静态样式沿用项目写法 `createStyle({...})`，动态样式用 `useMemo`；图标只能用 `@/components/common/Icon` 已有的 IcoMoon glyph（`src/resources/fonts/selection.json`），没有的图标用几何 View 绘制或复用现有 glyph。
5. 不改动业务逻辑、store、播放内核、native 模块；只改 `StyleSheet`、布局层级、少量展示性 JSX。
6. 每改完一处必须保证 `npx tsc --noEmit` 无新增报错、`npm run bundle-android` 可打包成功（Lead 会做最终校验，但你自己先跑）。

## 2. 设计令牌

统一从 `@/theme/mimicry` 引入：

```ts
import { M, neu, inset, pill, ring, glow } from '@/theme/mimicry'
// M.ink0 深底、M.ink1 面板、M.ink2 抬起面、M.ink3 边缘
// M.line 分隔线、M.hi 高光、M.lo 暗影
// M.copper 铜金主色、M.copperDeep 深铜、M.jade 青玉副色
// M.text / M.text2 / M.text3 三级文字
// neu(radius)   抬起面样式（外阴影 + 上高光 + 下暗影）
// inset(radius) 内凹槽样式（反色描边 + 无外阴影）
// pill          胶囊圆角；ring(n) 同心圆描边；glow(color,size) 光晕
```

调色板（必须严格使用）：

| 令牌 | 值 | 用途 |
|---|---|---|
| ink0 | `#0d1013` | 播放页/全局深底 |
| ink1 | `#151a1e` | 页面基底、列表容器 |
| ink2 | `#1d2429` | 卡片/按钮抬起面 |
| ink3 | `#283136` | 悬停、输入框、次级面 |
| line | `rgba(255,255,255,0.07)` | 1px 分隔 |
| hi | `rgba(255,255,255,0.10)` | 顶部 1px 高光描边 |
| lo | `rgba(0,0,0,0.55)` | 底部 1px 暗影描边 |
| copper | `#d8a15e` | 主强调（播放键、进度、选中态） |
| copperDeep | `#9a6b32` | 铜的压暗、渐变第二层 |
| jade | `#6fb3a8` | 副强调（次要徽标、歌词辅助） |
| text | `#ece6db` | 主文字（暖白，非纯白） |
| text2 | `#a09a90` | 次文字 |
| text3 | `#6e6960` | 三级/占位 |

圆角：`8` 小控件、`14` 行内块、`22` 卡片、`28` 大卡片、`999` 胶囊。
间距：4 的倍数；页面水平 padding `18`；卡片内 padding `14~16`。
字号（沿用项目 `scaleSizeW`）：标题 17、正文 14、次要 12、说明 11。标题 `fontWeight:'600'`。

## 3. 拟物配方（RN 可实现的写法）

**抬起面（卡片/按钮）**

```ts
{
  backgroundColor: M.ink2,
  borderWidth: 1,
  borderTopColor: M.hi,      // 上边高光
  borderLeftColor: 'rgba(255,255,255,0.045)',
  borderRightColor: 'rgba(0,0,0,0.35)',
  borderBottomColor: M.lo,   // 下边暗影
  borderRadius: 22,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.45,
  shadowRadius: 14,
  elevation: 8,
}
```

**内凹槽（进度条底槽、输入框）**：描边反色（上 `lo`、下 `hi`），`backgroundColor: M.ink1`，无阴影，内加一条 1px 顶部暗线。

**铜质主键（播放键）**：外圈 `neu(999)` 抬起 + `borderColor: M.copperDeep`，内部 1px `M.copper` 环，图标色 `#1a1207`；按下态（`Pressable` 的 pressed）整体 `opacity .85` + 阴影减半。

**唱盘（封面）**：圆形封面外 2 层同心环（`ring(1)` 宽 8/16，色 `rgba(255,255,255,0.05)`、`rgba(0,0,0,0.35)`），底部再加椭圆暗影 View 模拟落地阴影。

**光晕背景**：播放页底部放 2~3 个 `borderRadius: 400` 的大 View，`backgroundColor: M.copper`、`opacity: 0.05~0.08`，绝对定位溢出（`overflow:'hidden'` 的父容器内），制造拟声那种「灯箱」氛围。

## 4. 各界面要求

### 4.1 底部播放条 `src/components/player/PlayerBar/**`
- 改成**悬浮胶囊**：左右外边距 12、底部外边距 8、`borderRadius 22`、抬起面样式；不再用整条贴边的白/灰底。
- 封面 44×44、圆角 10、外 1px `M.line` 环；播放键 38×38 圆形抬起，图标 `M.copper`。
- 顶部内嵌 2px 进度槽（内凹），已完成段 `M.copper`。
- 标题 `M.text` 15、副信息 `M.text2` 12；右侧按钮为 32×32 内凹圆。

### 4.2 播放详情页竖屏 `src/screens/PlayDetail/Vertical/**`
- 背景：`M.ink0` 基色 + 底部光晕层（见 3 节），Header 透明。
- Header：返回为 36×36 内凹圆；标题居中 15 `M.text2`；右侧更多为同款圆。
- 封面：圆形唱盘（直径 `min(屏宽*0.72, 高*0.34)`），同心双环 + 落地阴影；可加一条铜色细弧（用 `borderWidth` + `borderColor` 的 View 旋转 45° 裁切）。
- 播放控制：中键 72×72 铜质圆，上一首/下一首 52×52 抬起圆，播放模式/收藏 40×40 内凹圆；全部按下态有 `opacity .85`。
- 进度：内凹细槽（高 6，圆角 3，`M.ink1`）+ 铜色填充 + 铜色小圆钮（直径 14，`neu(999)`）；时间文字 11 `M.text3`，用等宽感（`fontVariant:['tabular-nums']`）。
- 歌词页：当前行 `M.copper` + `textShadow` 微光，其余行 `M.text3`；行距加大；不要改歌词滚动逻辑。

### 4.3 首页壳层 `src/screens/Home/**` + 列表
- 顶部：大标题「拟声」风格 22 `M.text` + 副标题 12 `M.text3`；右侧圆形头像/设置按钮（内凹圆）。
- 搜索框：内凹槽 `borderRadius 999`，高 40，占位文字 `M.text3`，左侧 Icon `M.text2`。
- 内容卡片/列表容器：`M.ink1` 圆弧容器（`borderRadius 22`，1px `M.line`），行高 64；行内封面 44 圆角 10；当前播放行文字 `M.copper` + 左侧 3×16 铜色竖条。
- 侧边抽屉/导航项：选中态为铜色竖条 + `M.ink2` 抬起底；未选中 `M.text2`。
- 列表分隔用 1px `M.line`，禁止使用纯白/浅灰。

## 5. 自检
```bash
cd /home/lenovo/项目/lx-mod
npx tsc --noEmit          # 0 error
npm run bundle-android    # 生成 android/app/src/main/assets/index.android.bundle 无异常
```
完成后在共享任务里写「改了哪些文件 + 关键截图位（界面元素坐标/尺寸）」，Lead 负责注入 APK 装机验证。
