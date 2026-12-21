<p align="center"><a href="https://github.com/whoyummy93/lx-mod"><img width="160" src="doc/images/icon.png" alt="拟声·洛雪 图标"></a></p>

<h1 align="center">拟声·洛雪</h1>

<p align="center">LX Music Mobile v1.9.4 的拟声风（新拟物 / Neumorphism）魔改分支</p>

<p align="center">
  <a href="https://github.com/whoyummy93/lx-mod/releases"><img src="https://img.shields.io/github/v/release/whoyummy93/lx-mod?label=release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/whoyummy93/lx-mod" alt="License"></a>
  <img src="https://img.shields.io/badge/Android-5%2B%20arm64-3ddc84" alt="Android 5+ arm64">
</p>

<p align="center">
  <img src="docs/images/skin-overview.png" alt="拟声风皮肤全景：歌单、歌曲列表、播放页、抽屉导航" width="100%">
</p>

## 这是什么

把官方「扁平绿意」的界面换成**深色墨底 + 铜金高光**的新拟物 UI：软阴影/内凹槽卡片、铜金唱片、VU 表式进度槽、胶囊按钮、Q 弹过渡，命名与配色对标 [拟声](https://mimicry.cool)。

同时合入了搜索与歌单体验改动：

- **拟声风皮肤**：歌单卡片、歌曲列表、播放条、播放页、抽屉导航、排行榜、搜索页、我的列表全量改造，跟随浅色/深色主题
- **歌手搜索**：搜索页新增歌手分类与歌手列表（酷我 / 酷狗 / QQ / 网易云四源）
- **搜索结果排序优化**：歌名分层匹配 + 层内加权 + 跨源共识分 + 歌手别名归一 + 跨源同曲合并，搜「青花瓷」时周杰伦能排到第一
- **播放页 / 播放条重构**：拟物唱盘、分层进度条与新的进度/状态组件

完整皮肤规范见 [docs/MIMICRY_SKIN.md](docs/MIMICRY_SKIN.md)。

## 效果图

| 歌单 | 播放页 | 抽屉导航 |
| --- | --- | --- |
| <img src="docs/images/skin-home.png" width="260"> | <img src="docs/images/skin-player.png" width="260"> | <img src="docs/images/skin-drawer.png" width="260"> |

## 下载安装

到 [GitHub Releases](https://github.com/whoyummy93/lx-mod/releases) 下载最新的 `lx-mimicry-*.apk`（arm64-v8a，Android 5+），直接安装即可。

| | 官方版 | 本分支 |
| --- | --- | --- |
| 包名 | `cn.toside.music.mobile` | `cn.lxmusic.mimicry` |
| 应用名 | 洛雪音乐助手 | 拟声·洛雪 |
| 版本 | 1.9.4 | 1.9.4-mimicry |
| 图标 | 官方绿色 | 墨底铜金唱片 + 三段声波 |
| 签名 | 官方 | 自签名（`CN=LX Music Mimicry`） |

因为包名不同，本包与官方版**可以同时安装、互不覆盖**。本分支是个人魔改，非官方发布，使用中遇到的皮肤相关问题请到本仓库反馈；音乐源、账号同步等底层能力与官方版一致，问题请先对照官方说明排查。

## 从源码构建

本仓库只包含 JS/TS 端源码改动；Release 里的 APK 在打包时额外把包名改为 `cn.lxmusic.mimicry`、替换应用名/图标并自签名，所以能和官方版共存。

```bash
npm install

# 类型检查
npx tsc --noEmit

# 生成 Android bundle（Hermes 字节码）
npm run bundle-android

# 之后用 React Native 常规流程 assembleRelease
# 或沿用你本地的共存打包脚本：替换 bundle → 改包名/图标/应用名 → 签名
```

开发/调试环境参照上游文档：<https://lyswhut.github.io/lx-music-doc/mobile/use-source-code>。

## 上游与协议

- 上游项目：[lyswhut/lx-music-mobile](https://github.com/lyswhut/lx-music-mobile)（本仓库保留其完整提交历史，`upstream` 指向上游）
- 协议：本项目基于 [Apache License 2.0](LICENSE) 发布，并沿用上游 README 中的补充协议（数据来源、版权数据等约定，冲突时以补充协议为准）
- 本分支与 LX Music 官方无关；数据来源、在线音源与版权问题同上游约定
