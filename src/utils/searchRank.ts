/**
 * 搜索结果排序（魔改）
 * ---------------------------------------------------------------------------
 * 目标：搜"青花瓷"时，周杰伦原版排在最前面，翻唱/改编/DJ/伴奏沉下去。
 *
 * 为什么不用原来的 similar(keyword, `${name} ${singer}`)：
 *   编辑距离把"歌手名"算进了分母，歌手名越长得分越低。实测（关键词=青花瓷）：
 *     青花瓷 / 刘芳        → 0.5000   ← 翻唱排第一
 *     青花瓷 / 周杰伦      → 0.4286   ← 原版被压到后面
 *     青花瓷 (Live) / 周杰伦 → 0.2143
 *   即：完全精确的歌名 + 原唱歌手，反而不如翻唱分高。
 *
 * 新方案是「分层 + 层内微调」，信号按重要性从高到低：
 *   1. 歌名匹配层级  精确 > 前缀 > 包含 > 无关          （权重 100000/级，压倒性）
 *   2. 版本纯净度    无版本修饰 > 有修饰                （括号里的 Live/DJ/翻唱/女声…）
 *   3. 跨源歌手投票  同一首歌名在各源里出现最多的歌手 = 原唱/主流版本
 *   4. 歌手命中关键词  "青花瓷 周杰伦" 这类查询直接锁定
 *   5. 歌手数量      独唱 > 多人合唱/群星
 *   6. 源内原始排名  各音乐站自己的热度排序（最被忽略、最有价值的信号）
 *   7. 源可靠度      kw / tx / kg > wy / mg
 *
 * 其中 3 和 6 是关键：搜"青花瓷"时，酷我第 1 条就是周杰伦，网易第 3 条也是周杰伦，
 * 而其他翻唱歌手在各源里最多出现 1 次 —— 投票结果周杰伦压倒性胜出。
 *
 * 只做纯文本 + 结构排序，不发额外网络请求，对分页、搜索联想都无副作用。
 */

/** 排序入参：只要能拿到这几个字段就行（MusicInfoOnline 天然满足） */
export interface RankableItem {
  name?: string | null
  singer?: string | null
  interval?: string | number | null
  albumName?: string | null
  source?: string | null
  /** 该条目在其所属音源原始返回里的下标（0 起），由 setLists 注入 */
  _srcIdx?: number
}

/** 全局开关：是否把"同一首歌在不同源的重复条目"合并成一条 */
export const MERGE_SAME_SONG = true

/**
 * 全局开关：歌名严格过滤。
 * 各音源的搜索接口是模糊匹配，搜「青花瓷」会捎回《年轮》《卷珠帘》这类
 * 同风格/同剧原声的歌。打开后只保留「歌名里含搜索词」的结果。
 */
export const STRICT_NAME_FILTER = true

/**
 * 过滤模式：
 *  - 'strict'（默认）：歌名必须含搜索词，用户手动搜索用这个
 *  - 'singer'：歌名含搜索词 **或** 歌手名含搜索词，从「歌手」页点进来时用这个
 *    （点周杰伦进来，歌名自然不会包含"周杰伦"三个字）
 */
export type NameFilterMode = 'strict' | 'singer'
let nameFilterMode: NameFilterMode = 'strict'
export const setSearchFilterMode = (mode: NameFilterMode) => { nameFilterMode = mode }

/** 用户偏好歌手（命中即置顶一拍）。留空则纯靠算法。 */
export let preferredSingers: string[] = []
export const setPreferredSingers = (singers: string[]) => { preferredSingers = singers.map(normalize) }

/** 各音源可靠度，数字越大越靠前；可按自己口味调 */
const SOURCE_PRIOR: Record<string, number> = {
  kw: 5,
  tx: 5,
  kg: 4,
  wy: 3,
  mg: 2,
  local: 6,
}

/** 括号/后续里的"非原唱"标记 —— 命中就降权 */
const VERSION_WORDS = [
  // 现场
  'live', '演唱会', '音乐会', '现场', '不插电', 'unplugged', 'acoustic', '排练', '彩排',
  // 改编 / 电音
  'dj', 'remix', '混音', '舞曲', '电音', '慢摇', '加速', '慢速', '降调', '升调', '变调', '变速',
  '8d', '环绕', '重低音', 'progressive', '抖音', '热播', '片段', '节选',
  // 伴奏 / 纯音
  '伴奏', '伴唱', '纯音乐', '纯音', 'karaoke', 'instrumental', '消音', '和声',
  // 翻唱 / 改编
  '翻唱', 'cover', '女声', '男声', '童声', '女版', '男版', '粤语', '日语', '英文版', '韩语',
  '戏腔', '戏曲', '古筝', '钢琴', '吉他', '口琴', '二胡', '笛子', '葫芦丝', '古风', '爵士',
  '摇滚', '民谣', '说唱', 'rap', '串烧', '联唱', '合唱', '群星', '网友改编', '改编', '填词',
  '铃声', '彩铃', '试听', '30秒', '一分钟',
]

/** 正向标记 —— 明确是"官方版本"，抵消一个负向标记 */
const POSITIVE_WORDS = ['正式版', '原唱', '原版', '录音室', 'studio', 'official', '专辑版', '无损', '母带', '完整版']

/** 归一化：去掉空格、标点、括号，全角转半角，统一小写 */
export const normalize = (str: unknown): string => {
  if (typeof str != 'string') return ''
  return str
    .toLowerCase()
    .replace(/[\s'".,，。&、()（）\[\]【】{}`~\-_<>|/\\!！?？:：;；·•*#@+]/g, '')
}

/**
 * 歌手别名归一。
 * 各平台对同一歌手的写法不一致：周杰伦 / 周杰倫 / Jay / Jay Chou 会被当成 4 个人，
 * 导致跨源共识分被拆散。这里内置常见中英对照 + 繁简，其余可在外部扩展。
 * key 必须是 normalize() 之后的形式（小写、无空格标点）。
 */
const SINGER_ALIAS_SRC = [
  ['周杰伦', ['周杰倫', 'jay', 'jaychou', 'jaychou周杰伦', 'choujay']],
  ['林俊杰', ['林俊傑', 'jj', 'jjlin']],
  ['陈奕迅', ['陳奕迅', 'eason', 'easonchan', 'easonyick']],
  ['蔡依林', ['jolin', 'jolintsai']],
  ['王力宏', ['leehom', 'wanglihom', 'leehomwang']],
  ['邓紫棋', ['鄧紫棋', 'gem', 'gemtang', 'g.e.m.']],
  ['薛之谦', ['薛之謙', 'jokerxue']],
  ['汪苏泷', ['汪蘇瀧', 'silencewang', 'silence']],
  ['许嵩', ['許嵩', 'vae']],
  ['孙燕姿', ['孫燕姿', 'stefanie', 'stefaniesun']],
  ['梁静茹', ['梁靜茹', 'fishleong']],
  ['张韶涵', ['張韶涵', 'angela', 'angelachang']],
  ['田馥甄', ['hebe', 'hebetien']],
  ['张学友', ['張學友', 'jackycheung']],
  ['张杰', ['張傑', 'jasonzhang']],
  ['王菲', ['faye', 'fayewong', '王靖雯']],
  ['五月天', ['mayday']],
  ['刘若英', ['劉若英', 'renew']],
  ['李宗盛', ['jonathanlee']],
  ['罗大佑', ['羅大佑']],
  ['陶喆', ['davidtao', '陶吉吉']],
  ['林宥嘉', ['yoga', 'yogalin']],
  ['李荣浩', ['李榮浩']],
  ['毛不易', []],
  ['周深', []],
  ['陈粒', ['陳粒']],
  ['赵雷', ['趙雷']],
  ['朴树', ['朴樹']],
  ['许巍', ['許巍']],
  ['李健', []],
  ['邓丽君', ['鄧麗君', 'teresa']],
  ['陈慧娴', ['陳慧嫻']],
  ['谭咏麟', ['譚詠麟', 'alantam']],
  ['陈百强', ['陳百強', 'dannychan']],
  ['beyond', ['黄家驹', '黃家駒', 'wongkakui']],
]
const SINGER_ALIAS = new Map<string, string>()
for (const [canon, aliases] of SINGER_ALIAS_SRC) {
  for (const a of aliases) SINGER_ALIAS.set(normalize(a), normalize(canon))
}

/** 外部追加别名（如从音源包/自定义配置读取） */
export const setSingerAliases = (aliasMap: Record<string, string[]>) => {
  for (const canon of Object.keys(aliasMap)) {
    for (const a of aliasMap[canon]) SINGER_ALIAS.set(normalize(a), normalize(canon))
  }
}

/** 歌手名规范化：拆词后的单个歌手名 → 规范名 */
const canonSinger = (name: string): string => {
  const n = normalize(name)
  return SINGER_ALIAS.get(n) ?? n
}

/** 拼盘/合集类专辑名：翻唱搬运版的高发地，降权用 */
const COMPILATION_RE = /精选|合集|合辑|拼盘|合collection|热歌|热门|网络歌曲|车载|抖音|快手|背景音乐|无损|hires|串烧|联唱|全集|大全|珍藏|老歌|情歌|伤感|回忆|胎教|助眠|白噪音/

/** 明显不是歌手的条目（发行方/厂牌/平台），降权用 */
const NON_ARTIST_RE = /出版社|音像|唱片|传媒|文化|影视|发行|工作室|有限公司|音乐公司|娱乐|网络科技|官方账号|铃声|彩铃/

/** 歌手拆成数组："A/B"、"A&B"、"A、B"、"A feat. B"、"周杰伦./GDC" */
const splitSingers = (singer: unknown): string[] => {
  if (typeof singer != 'string' || !singer) return []
  return singer
    .replace(/[.。]/g, '/')          // "周杰伦./街道办GDC/欧阳耀莹." 这类缝合名
    .split(/[/&;；|,，、+]|\sfeat\.?\s|\sft\.?\s/i)
    .map(s => s.trim())
    .filter(Boolean)
}

/** 主歌手：合唱取第一个（各站习惯把主唱放最前），并做别名归一 */
const primarySinger = (singer: unknown): string => {
  const arr = splitSingers(singer)
  return arr.length ? canonSinger(arr[0]) : ''
}

/** 版本修饰词命中数（正向词可抵消） */
const versionPenalty = (name: unknown): number => {
  const low = String(name ?? '').toLowerCase()
  let hit = 0
  for (const w of VERSION_WORDS) if (low.includes(w)) hit++
  let pos = 0
  for (const w of POSITIVE_WORDS) if (low.includes(w)) pos++
  return Math.max(0, hit - pos)
}

/** 歌名匹配层级：0 精确 / 1 前缀 / 2 包含 / 3 无关 */
const nameLevel = (fName: string, fKeyword: string): number => {
  if (!fName || !fKeyword) return 3
  if (fName == fKeyword) return 0
  if (fName.startsWith(fKeyword)) return 1
  if (fName.includes(fKeyword)) return 2
  return 3
}

let lastScored: Scored[] = []

interface Scored {
  item: RankableItem
  score: number
  fName: string
  fSinger: string
  level: number
}

/**
 * 源内名次衰减：第 0 名 = 1.0，往后快速衰减。
 * 各音乐站的搜索接口本身就按「相关度 + 播放热度」排过序，名次越靠前越可信。
 */
const rankDecay = (i: number): number => {
  if (i <= 0) return 1
  if (i == 1) return 0.85
  if (i == 2) return 0.7
  if (i <= 4) return 0.5
  if (i <= 7) return 0.3
  if (i <= 12) return 0.15
  if (i <= 20) return 0.06
  return 0.02
}

/**
 * 跨源共识分。
 * 对"同一首歌"（归一化歌名 + 主歌手）在每个源取它最好的名次，按源可靠度加权求和。
 * 意义：周杰伦《青花瓷》在酷我 #1、网易 #3；刘芳翻唱只在网易 #1；
 *      初音搬运版两源都有但都在第 12 名之后 —— 共识分能自然把它们分开。
 */
const buildConsensus = (list: Scored[]): Map<string, number> => {
  // identity -> source -> 最小名次
  const best = new Map<string, Map<string, number>>()
  for (const s of list) {
    if (s.level > 1) continue
    const who = primarySinger(s.item.singer)
    if (!who) continue
    const id = `${s.fName}__${who}`
    const src = s.item.source || '?'
    const idx = typeof s.item._srcIdx == 'number' ? s.item._srcIdx : 99
    let m = best.get(id)
    if (!m) { m = new Map(); best.set(id, m) }
    const cur = m.get(src)
    if (cur == null || idx < cur) m.set(src, idx)
  }
  const score = new Map<string, number>()
  for (const [id, m] of best) {
    let sum = 0
    for (const [src, idx] of m) sum += ((SOURCE_PRIOR[src] ?? 2) / 5) * rankDecay(idx)
    score.set(id, sum)
  }
  return score
}

/**
 * 对合并后的搜索结果重新排序。
 * @param list    各音源结果拼平后的列表（元素需已带 _srcIdx）
 * @param keyword 搜索关键词
 * @returns 新数组（不改动入参顺序）
 */
export const rankSearchList = <T extends RankableItem>(list: T[], keyword: string): T[] => {
  if (!list.length) return list
  // 分词：搜「周杰伦 青花瓷」时，歌名只叫《青花瓷》的歌也要能命中，
  // 所以按空格/逗号/顿号拆开，歌名命中任意一个片段即算相关。
  const tokens = String(keyword ?? '').split(/[\s,，、/|·]+/).map(normalize).filter(Boolean)
  if (!tokens.length) return list
  const fKw = normalize(keyword)

  /** 歌名对任一关键词片段的最佳匹配层级（0 精确 / 1 前缀 / 2 包含 / 3 无关） */
  const bestLevel = (fName: string): number => {
    let best = 3
    for (const t of tokens) {
      const lv = nameLevel(fName, t)
      if (lv < best) best = lv
      if (best == 0) break
    }
    return best
  }

  // ---- 第一遍：基础特征
  const scored: Scored[] = list.map(item => {
    const fName = normalize(item.name)
    const fSinger = normalize(item.singer)
    let level = bestLevel(fName)
    // 歌手模式（从歌手页点进来）：歌手名命中关键词的条目提到 level 1，
    // 否则它会被当成"无关结果"排到最后。
    if (nameFilterMode == 'singer' && fSinger && tokens.some(t => fSinger.includes(t) || t.includes(fSinger))) {
      level = Math.min(level, 1)
    }
    // 发行方/厂牌/目录站冒充歌手（"上海音乐出版社"）→ 直接降一级，让它沉到后排
    if (NON_ARTIST_RE.test(String(item.singer ?? ''))) level = Math.max(level, 2)
    return { item, score: 0, fName, fSinger, level }
  })

  // ---- 第二遍：跨源共识 + 歌手覆盖面
  const consensus = buildConsensus(scored)
  // 同一歌手在几个源里能搜到：原唱/主流歌手通常多平台可查，
  // 只在单一小平台冒出来的（咪咕上的各种翻唱）大多不是原版。
  const singerSources = new Map<string, Set<string>>()
  for (const s of scored) {
    if (s.level > 1) continue
    const who = primarySinger(s.item.singer)
    if (!who) continue
    let set = singerSources.get(who)
    if (!set) { set = new Set(); singerSources.set(who, set) }
    set.add(s.item.source || '?')
  }

  // ---- 第三遍：打分
  for (const s of scored) {
    const { item, fName, fSinger, level } = s

    // 层级本身不进分数，由排序时的元组比较处理（见下），这里算的是"层内分"
    let score = 0

    // 2) 版本纯净度：括号里带 Live/DJ/翻唱/女声/伴奏… 直接沉下去
    const vp = versionPenalty(item.name)
    score += (3 - Math.min(vp, 3)) * 25000

    // 3) 跨源共识：这首歌在多个平台都排前面才算真热门
    const who = primarySinger(item.singer)
    // 用绝对值而非归一化：单源搜索时也能体现"该源内排第几"，不随源数量漂移
    const cons = (who && consensus.get(`${fName}__${who}`)) || 0
    score += cons * 20000

    // 4) 歌手数量：独唱优先；群星/多人合唱往下压
    const singers = splitSingers(item.singer)
    if (singers.length == 1) score += 6000
    else if (singers.length > 2) score -= 6000
    if (/群星|合唱|众星/.test(String(item.singer ?? ''))) score -= 8000

    // 4.1) 歌手覆盖面：出现在 >=2 个源里的歌手加分。
    // 限定独唱 —— 否则"初音ミク&福音莱"这类跨平台合唱搬运版会靠铺货刷到前面。
    const cover = (who && singerSources.get(who)?.size) || 0
    if (cover >= 2 && singers.length == 1) score += Math.min(cover, 5) * 6000


    // 4.6) 专辑信号：正规专辑 vs 拼盘合集
    const album = String(item.albumName ?? '')
    if (album) {
      if (COMPILATION_RE.test(album.toLowerCase())) score -= 12000
      else score += 5000
    }

    // 5) 源内名次微调（tie-break）
    const idx = typeof item._srcIdx == 'number' ? item._srcIdx : 40
    score += Math.max(0, 40 - idx) * 200

    // 6) 源可靠度
    score += (SOURCE_PRIOR[item.source || ''] ?? 2) * 500

    // 7) 歌手命中关键词（"青花瓷 周杰伦" 这类精确查询）
    const canonFull = splitSingers(item.singer).map(canonSinger).join('')
    if (canonFull && (fKw.includes(canonFull) || tokens.some(t => t.includes(canonFull) || canonFull.includes(t)))) score += 8000

    // 8) 用户偏好歌手：置顶一拍
    if (preferredSingers.length && preferredSingers.some(p => p && (fSinger.includes(p) || p.includes(fSinger)))) {
      score += 80000
    }

    s.score = score
  }

  lastScored = scored

  // ---- 排序：先按匹配层级（0 精确 > 1 前缀 > 2 包含 > 3 无关），层内再按分数降序，
  //      最后用原始顺序兜底（保证稳定、可复现）。层级不参与加减分，所以永远翻不越。
  const ordered = scored
    .map((s, i) => ({ s, i }))
    .sort((a, b) => a.s.level - b.s.level || b.s.score - a.s.score || a.i - b.i)
    .map(x => x.s.item as T)

  // ---- 歌名严格过滤：只留歌名里带搜索词的条目
  // 过滤后为空时退回未过滤结果，避免用户搜到一片空白。
  let result: T[] = ordered
  if (STRICT_NAME_FILTER) {
    const strict = ordered.filter(item => {
      if (bestLevel(normalize(item.name)) <= 2) return true
      if (nameFilterMode == 'singer') {
        const fSinger = normalize(item.singer)
        return Boolean(fSinger) && tokens.some(t => fSinger.includes(t))
      }
      return false
    })
    if (strict.length) result = strict
  }

  if (!MERGE_SAME_SONG) return result

  // ---- 跨源同曲合并：同歌名 + 同主歌手 + 无版本修饰 → 只留分最高的那条
  const seen = new Set<string>()
  const merged: T[] = []
  for (const item of result) {
    const bucket = mergeBucket(item)
    if (bucket && seen.has(bucket)) continue
    if (bucket) seen.add(bucket)
    merged.push(item as T)
  }
  return merged
}

/** 生成"同一首歌"的合并键；返回 null 表示不参与合并 */
const mergeBucket = (item: RankableItem): string | null => {
  const fName = normalize(item.name)
  const who = primarySinger(item.singer)
  if (!fName || !who) return null
  // 带版本修饰的不合并（Live 和录音室版是两首）
  if (versionPenalty(item.name) > 0) return null
  // 缝合版（"周杰伦./街道办GDC"）按主歌手合并；真正的多人合唱另计
  return `${fName}__${who}`
}

/** 调试：返回排序后的分数明细，便于在 node 里调权重 */
export const rankSearchListDebug = <T extends RankableItem>(list: T[], keyword: string) => {
  const fKw = normalize(keyword)
  const ordered = rankSearchList(list, keyword)
  const byItem = new Map<RankableItem, Scored>()
  for (const s of lastScored) byItem.set(s.item, s)
  return ordered.map((item, i) => ({
    rank: i + 1,
    name: item.name,
    singer: item.singer,
    source: item.source,
    srcIdx: item._srcIdx,
    level: byItem.get(item)?.level,
    score: Math.round(byItem.get(item)?.score ?? 0),
    vp: versionPenalty(item.name),
    key: `${normalize(item.name)}__${primarySinger(item.singer)}`,
  }))
}
