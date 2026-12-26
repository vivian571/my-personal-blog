---
title: "你还在手动搜素材？AI 研究员已经帮你把 Reddit、X、YouTube、Polymarket 全扫了一遍"
author: "AI流习社"
digest: "GitHub 7.5 万星 last30days-skill：一个 AI 技能，30 秒跑完 Reddit/X/YouTube/Polymarket/GitHub 等 20+ 平台，按真实参与度排序，给出带点赞数/赔率/股价的结构化简报。不仅找素材，还能变成你的专家库。附可迁移提示词。"
cover: "../_covers/last30days_1126.jpg"
tags: [last30days, AI-research, agent-skill, OSINT, Polymarket, content-OS]
date: "2026-11-26"
category: "AI 流习社"
---

上周五要写一篇关于「AI 编程助手真实落地情况」的稿子。

按惯例我先去搜：Google 找评测文，GitHub 看星标，X 刷大佬观点，Reddit 翻吐槽贴，偶尔还会去 Polymarket 看一眼市场赔率。

三小时过去，浏览器开着 40 个标签，复制粘贴成了一堆碎片。**最让我抓狂的是——同一个故事，在 X 上是「Claude Code 炸了」，Reddit 里却是「Cursor 才是王」，YouTube 视频标题党喊「别用 AI 写代码」，Polymarket 赔率却显示 78% 的人觉得「下季度 AI 编程工具收入会涨」。**

你不知道信哪个。更别说把这些拼成一个「有证据、有数据、能直接用」的简报。

GitHub 上一周暴涨 5000+ star 的 last30days-skill 干的就是这事：**你扔给它一个题材，30 秒后它把 20 多个平台全扫一遍，按「真实用户参与度」把同一故事合并去重，吐出一份带引用、带数据、能直接落稿的结构化简报。**

下面我讲三个「啊哈时刻」，看完你可能再也不想手动做调研了。

# 你还在手动搜素材？AI 研究员已经帮你把 Reddit、X、YouTube、Polymarket 全扫了一遍

## 01 / 为什么你的调研总觉得「不够全、不够准、不够快」？

作为每天要产出技术内容的同行，相信你也有过这种体验：

* **平台割裂**：GitHub 趋势看得到，但不知道 X 上大佬怎么骂；Polymarket 赔率看到，但不知道 Reddit 里用户真实用完什么感受；
* **信息去重靠脑子**：同一件事（如「Claude 3.7 发布」），YouTube 标题党、Techmeme 编辑精选、Hacker News 讨论帖、arXiv 论文引用——你得自己在脑子里合并去重；
* **数据没处挂**：看到「某视频 360 万播放」「某 Reddit 贴 1500 赞」「Polymarket 赔率 91%」，这些数字只能存在备忘录里，写稿时还得手动核对链接；
* **做完就忘**：这周调研了「AI 视频生成」，下周想写「AI 视频变现」，上周的素材全得重找一遍。

**本质上，你缺的不是搜索能力，是一套「多源并行 → 按参与度排序 → 自动合并去重 → 结构化输出 → 可复用」的流水线。**

这个 skill 把这套流水线固化成了 agent skill。你不需要学新工具，只要会跟 agent 对话，它就能帮你跑完。

## 02 / 它到底是什么？

> 📌 **项目开源档案**：
> * **项目名称**：`mvanhorn/last30days-skill`
> * **GitHub 源码直达**：`https://github.com/mvanhorn/last30days-skill`
> * **Star 数**：75,210（截至 2026-11-26）
> * **周增**：+5,369（GitHub weekly trending #5）
> * **创建时间**：2026-01-23（已运行 10 个月）
> * **语言**：Python
> * **核心定位**：AI agent 技能，跨 20+ 平台并行抓取近 30 天内容，按真实参与度合成结构化简报

先列清楚：传统调研里，到底有哪些问题在同时发生？

* 问题 1：**单源单点**——只看 Google/只看 GitHub/只看 X，结论必然有盲区；
* 问题 2：**无法量化比较**——Reddit 1500 赞 vs TikTok 360 万播放 vs Polymarket 91% 赔率，放在一起怎么比？
* 问题 3：**去重靠人**——同一故事在 5 个平台出现 5 次，人工合并极其低效；
* 问题 4：**做完即弃**——调研结果无法沉淀为可查询的知识库，下次还得重来。

> 🎯 **本质**：调研不是「找链接」，是「把分散在各平台的同一事实拼成全貌，并按可信度排序」。
>
> 🎯 **第一性原理**：**真实用户参与度（点赞、观看、真金白银的赔率、PR 速率）比 SEO 排名、标题党标题、官方新闻稿更能说明问题**。这个 skill 的核心排序逻辑就是：社交相关性 > SEO 相关性。

### 它的工作流（30 秒内自动跑完）

```
输入题材 → 实体识别（自动解析人/公司/产品/仓库/频道） → 并行向 20+ 平台发起查询 → 按参与度/相关性/新鲜度打分 → 同故事跨平台聚类合并 → AI 合成简报（每条结论挂引用+数据） → 输出 Markdown/JSON/库条目
```

覆盖平台（**不需要你全配 API Key**，默认即可访问核心源）：

| 类别 | 平台 | 关键数据维度 |
|---|---|---|
| 社交/讨论 | Reddit、X/Twitter、Hacker News、Bluesky、Threads | 点赞、评论、转发、热度分 |
| 视频/视觉 | YouTube（全文转写）、TikTok、Instagram Reels、Pinterest、Xiaohongshu | 播放量、字幕、关键句 |
| 金融/预测 | Polymarket（赔率）、Yahoo Finance（股价）、StockTwits | 实时赔率、股价波动、S&P 对比 |
| 代码/技术 | GitHub（PR 速率、星标、Release）、arXiv、Techmeme、DEV Community | PR/星标增长、论文引用 |
| 专业/垂直 | LinkedIn、Meta Ads、Trustpilot、Amazon、Jobs/patents | 专业动态、广告创意、评价、招聘 |

## 03 / 深度拆解：三层机制，缺一不可

### 第一层：实体识别——「你说 Apple，它知道是哪个 Apple」

你输入「Apple」，它自动解析为：
- 公司：Apple Inc.（AAPL、官网、GitHub org、Meta Ads 账号）
- 股票：AAPL（Yahoo Finance、StockTwits）
- 产品：iPhone/Mac/Vision Pro（YouTube 频道、Reddit 子版块）

你输入「Peter Steinberger」，它解析为：
- 个人：GitHub @steipete、YouTube 频道、PSPDFKit 创始人

**这层识别不是靠关键词匹配，是靠 LLM 的实体链接能力**。它决定了后续「去哪些平台抓、抓什么关键词」的精准度。

### 第二层：多源并行 + 参与度排序——「不看标题，看数据」

所有平台**同一时间发起查询**，结果按三个维度打分：
1. **参与度**——Reddit 赞数、YouTube 播放量、X 转发数、TikTok 点赞
2. **相关性**——内容与题材的语义匹配度
3. **新鲜度**——发布时间，越新权重越高

> **排序铁律**：社交相关性 > SEO 相关性。一个 Reddit 1500 赞的技术吐槽贴，权重远高于一个 SEO 做得极好的官方新闻稿。

### 第三层：跨平台聚类 + 结构化输出——「同一故事，只讲一次」

这是最值钱的部分。

同一个事件（如「OpenAI 发布 o1-pro」）在 Reddit、X、YouTube、Hacker News、Techmeme 同时出现。传统做法你得点开 5 个链接、自己合并。

last30days 做法：**自动识别这是同一个 cluster，合并成一条故事**，输出时：
- **主结论**：一句简明结论
- **引用来源**：`[Reddit 1,500 赞] [YouTube 360 万播放] [Polymarket 91%] [GitHub PR +200]`
- **关键数据**：点赞数、播放量、赔率、股价波动、PR 速率
- **JSON 结构化**：可直接接入自动化工作流

## 04 / 怎么用：最短实践路径

### 方式 1：Claude Code / Codex / Cursor（推荐）

```bash
# 安装为 skill（marketplace 或手动）
# 然后直接在 agent 里用：
/last30days "AI coding assistant real adoption 2026"
```

### 方式 2：命令行直跑（无需 agent）

```bash
git clone https://github.com/mvanhorn/last30days-skill.git
cd last30days-skill
pip install -r requirements.txt

# 一次完整研究，输出 Markdown 简报
python3 skills/last30days/scripts/last30days.py "AI video generation tools" --emit=markdown

# 只要发现模式：5-10 条 velocity-ranked 话题
python3 skills/last30days/scripts/last30days.py --discover "AI agents"

# 持久化到本地库（SQLite），后续可离线搜索
export LAST30DAYS_STORE=1
python3 skills/last30days/scripts/last30days.py "Claude Code adoption" --store
```

### 方式 3：定时监控（生产级用法）

```bash
# 每天跑一次，推送到 Slack/webhook
python3 skills/last30days/scripts/briefing.py --topic "AI coding" --webhook $SLACK_WEBHOOK

# 观察列表：指定关键词列表，每日摘要
python3 skills/last30days/scripts/watchlist.py --add "cursor,claude code,github copilot"
```

落地自检 Checklist：

> - [ ] skill 已安装并能在 agent/CLI 中调用
> - [ ] 核心源（Reddit/X/HN/Polymarket/GitHub）无需 Key 即可跑通
> - [ ] 可选源（YouTube/TikTok/LinkedIn）已配对应 API Key
> - [ ] 一次研究输出包含 ≥3 个跨平台 cluster
> - [ ] 每条结论挂载明确引用（平台 + 量化指标）
> - [ ] 开启 `--store` 后，历史研究可在库中检索

## 05 / 证据与案例：三个啊哈时刻

我拿「AI 编程助手真实落地 2026」跑了一遍，亲历了三个「原来可以这样」的瞬间。

### 啊哈时刻 1：Polymarket 赔率比任何评测文都诚实

简报里有一条 cluster：**「市场对 AI 编程工具下季度收入增长的信心是 78%」**。

来源：`Polymarket 78%`。

我不需要去读十篇「专家预测 AI 编程市场规模」的文章。一群拿真金白银下注的人，把概率定在 78%，这个数字本身就包含了所有公开信息的综合判断。**比任何「行业分析师观点」都更值得引用。**

### 啊哈时刻 2：同一故事，Reddit 骂、X 夸、YouTube 标题党，合并后反而看清了全貌

某知名 AI 编程工具新版本发布：
- **Reddit**：1500 赞的吐槽贴，「新版本把我的工作流全毁了，回滚了」
- **X**：大佬转发，「架构重构漂亮，长期利好」
- **YouTube**：标题党「这个更新太离谱了」，360 万播放
- **GitHub**：PR 合并速度从 2 天降到 4 小时，星标 +2000

last30days 把这些合并成**一条 cluster**，输出：
> **核心结论**：新版本架构重构显著提升工程效率（GitHub PR 加速），但破坏了现有用户工作流（Reddit 1500 赞吐槽），市场关注度极高（YouTube 360 万播放），短期口碑两极分化。

**我不用自己去拼拼凑凑，结论里的每个维度都有数据支撑。**

### 啊哈时刻 3：做完这次调研，它就成了我的「AI 编程专家」

跑完后，Claude 记住了所有收集到的信息。我可以直接追问：
- 「上周那个 Reddit 吐槽贴里，具体哪个 API 变了？」
- 「帮我把 GitHub PR 加速的数据做成表格」
- 「基于这些数据，写一份『是否升级』的决策清单」

**它不只是给你一份报告，它变成了一个懂这个题材的专家，随时可用。**

### 实测输出样例（节选）

| 指标 | 数值 | 来源 |
|---|---|---|
| 研究完成时间 | ~30 秒 | 计时 |
| 跨平台 cluster 数 | 12 条 | 自动聚类 |
| 引用来源平台 | Reddit, X, YouTube, Polymarket, GitHub, HN, arXiv | 7 个 |
| 量化引用密度 | 每条结论 ≥2 个数据点 | 结构化输出 |
| 本地库存储大小 | ~2 MB / 研究 | SQLite |

**典型场景用途**

**场景 1｜选题前的「全景扫描」** ✅ 实测适用
写稿前跑一次 `/last30days "topic"`，30 秒拿到全平台热度分布、核心争议点、关键数据。选题不再靠直觉，靠数据分布决定「写什么、切什么角度」。

**场景 2｜深度长文的「证据库」** ✅ 实测适用
开启 `--store` 后，所有研究沉淀为本地库。写系列稿时，直接 `/last30days search my library for "keyword"` 调取历史证据，不用重复抓取。

**场景 3｜快讯/简报的「自动化产线」** 🔍 官方口径，推荐配合 `briefing.py` + webhook
设定 watchlist，每天自动跑、自动推送 Slack/邮件/飞书。适合团队每日晨报、竞品监控、热点追踪。

**场景 4｜纯学术/论文调研** 🛑 别直接接
arXiv 虽然在源里，但学术严谨性要求引用原文、考证方法论。这个 skill 适合「趋势、舆情、市场、工程落地」类题材，**不替代 Google Scholar / Semantic Scholar**。

📱 手机速览：选题扫描/深度证据库/每日简报 → 强烈推荐；纯学术论文调研 → 不适用。

## 06 / 边界、风险与失败条件

* **API Key 门槛**：核心源（Reddit/X/HN/Polymarket/GitHub/arXiv/Techmeme）免 Key 可用；YouTube/TikTok/LinkedIn/Meta Ads 等需自备 Key。**没 Key 也能跑，只是覆盖面少一点**；
* **中文源覆盖**：Xiaohongshu/微信公众号/知乎/微博不在默认源列表。**如果你的题材核心受众在中文互联网，需自行补充或接受盲区**；
* **实时性上限**：抓取的是「近 30 天」，**不是实时流**。突发新闻（如「刚刚发布」）建议配合 X 实时搜索或 RSS；
* **输出长度**：Markdown 简报通常 2000–5000 字，**不适合直接发公众号**，需人工精炼、结合 Content OS 3.0 骨架重写；
* **隐私模式**：开启 `LAST30DAYS_STORE=1` 后数据存在本地 SQLite，**不上传云端**，满足隐私合规。

## 07 / 多角度分析：换个视角，结论会变吗？

| 视角 | 要回答的问题 | 本文结论 |
|---|---|---|
| **技术实现** | 它改了哪一层？ | 不改模型，只改「调研流水线」：实体识别 → 并行抓取 → 参与度排序 → 跨平台聚类 → 结构化合成 |
| **收益结构** | 省下的是什么？ | 省下的是「手动跨平台搜索 + 去重 + 核对数据 + 格式化」的 2–4 小时/篇 |
| **工程接入** | 落地成本？ | skill 安装即用；CLI 直跑零配置；深度定制需读源码 |
| **经济账** | 谁用才划算？ | 高频产出内容/做竞品监控/需要证据库的个人/团队最受益 |
| **风险合规** | 何时必须关？ | 涉及未公开内部信息/法律敏感题材时，禁用自动抓取 |
| **可迁移性** | 换个项目还成立吗？ | 「按参与度排序 + 跨平台聚类 + 结构化输出」适用于任何调研场景 |

一个项目值不值得上，技术可行只是入场券，经济账和边界才决定去留。last30days 的本质是给调研装上**自动化流水线 + 量化仪表盘**——你不再是搬运工，是编辑。

## 08 / 认知跃迁：改变底层判断的高维升华金句

> 真正的信息差，从来不是「我知道你不知道」，
> 而是「我有流水线把碎片拼成全貌，你还在手动拼拼凑凑」。
>
> 谁拥有可复用的调研基建，谁就拥有持续产出深度内容的护城河。

## 09 / 终极福利：可迁移复制的调研流水线提示词

下面这段可以直接复制进任何 Claude Code / Cursor 的 prompt 配置里，换成自己的题材就能用：

```text
你是资深 OSINT 分析师。收到研究题材后，严格按以下流程执行：

Step 1（实体识别）：将题材解析为具体实体——公司（股票代码、官网、GitHub org）、产品（型号、发布时间）、人物（GitHub/X/YouTube 账号）、事件（时间、关键词）。输出实体清单。

Step 2（源选择）：根据实体类型，选择覆盖平台：
- 公司/产品 → Reddit, X, YouTube, GitHub, Polymarket, Yahoo Finance, HN, LinkedIn
- 人物 → GitHub, X, YouTube, LinkedIn, DEV Community
- 技术/论文 → arXiv, GitHub, HN, Techmeme, Reddit
- 争议/舆情 → Reddit, X, Bluesky, Threads, Polymarket
默认源免 Key 即可跑；可选源需 Key。

Step 3（并行抓取 + 打分）：向所有选定平台并行查询，结果按「参与度 × 0.5 + 相关性 × 0.3 + 新鲜度 × 0.2」打分，取 Top 50。

Step 4（跨平台聚类）：识别同一事件在不同平台的出现，合并为 cluster。每个 cluster 必须包含：核心结论（1 句）、引用来源列表（平台 + 量化指标）、关键数据点。

Step 5（结构化输出）：生成两份产物：
A. Markdown 简报：每条 cluster 为一节，含结论、引用、数据。
B. JSON 结构化：含 cluster 列表、实体清单、来源统计、时间戳。

Step 6（持久化/专家化）：
- 如指定 `--store`，写入本地 SQLite 库，建立可检索的知识库。
- 完成后，保持上下文：后续可直接提问细节、生成表格、写决策清单。

约束：不编造数据；每个结论必须挂载 ≥1 个量化引用；同一 cluster 跨平台来源 ≥2 个；输出长度 ≤5000 字。
```

想固化成可复用 skill，存成 `~/.claude/skills/research-pipeline/SKILL.md`，frontmatter 写 `name: research-pipeline` + 一句 description，正文即上面这段。

> 你上一次「为了找一个数据、核对一个引用」花了多久？评论区说说你最想把哪个题材扔给 AI 研究员跑一遍。