---
title: "给 agent 装台剪辑机不用云：1.2 万星 ffmpeg-skill，42 个工具、MCP 直连、零 API 费"
author: "AI流习社"
digest: "GitHub 周增 3,891 星 ffmpeg-skill：本地 FFmpeg 给 coding agent 当剪辑机，42 个工具（切片、字幕、重构图、响度、平台导出），MCP stdio 直连，无云无 Key。Claude Code / Cursor / Codex 装完即用。附「什么时候别用」判断矩阵与可迁移提示词。"
cover: "../_covers/ffmpeg_skill_1129.jpg"
tags: [ffmpeg-skill, video-editing, agent-skill, MCP, local-FFmpeg, no-cloud]
date: "2026-11-29"
category: "AI 流习社"
---

你让 agent「把这段视频切成 9:16、烧上字幕、响度归一到 -14 LUFS、导出抖音/小红书/视频号三份」，它以前只能回你一堆 FFmpeg 命令让你自己跑。

原因很简单：**agent 没剪辑机**。它只会生成字符串，不会真的跑 FFmpeg、校验产物、修参数重跑。

GitHub 本周暴涨 3,891 星的 ffmpeg-skill 干了一件很朴素的事：**在你本地装好 FFmpeg，把 42 个常用剪辑动作封装成 agent 能直接调的工具，走 MCP stdio 直连，不用云、不用 Key**。

# 给 agent 装台剪辑机不用云：1.2 万星 ffmpeg-skill，42 个工具、MCP 直连、零 API 费

## 01 / 为什么你的 agent 会写 FFmpeg 命令，却剪不出成片？

作为天天折腾视频的同行，相信你也见过这种场景：

* 你扔给 agent：「帮我把这个 3 分钟横屏视频改成竖屏，关键人物别切丢了，字幕烧进去，响度标准化」
* agent 吐出一串 `-vf "crop=...,scale=...,subtitles=..." -af "loudnorm=I=-14:TP=-1:LRA=11"` 的命令
* 你跑一下，报错：滤镜链顺序不对、字幕编码不对、响度参数版本不支持
* 你改半天参数，agent 旁边看着干瞪眼——**它没法自己验证产物、自己修参数、自己重跑**

表面看是 agent 不懂 FFmpeg，底层真相是——**agent 只有「生成命令」的能力，没有「执行、校验、迭代」的闭环**。

ffmpeg-skill 补的就是这个闭环：42 个工具，每个都是「能跑、能验、能改」的原子动作，agent 调一下，本地 FFmpeg 真跑，产物落盘，agent 读回校验，不对再调。

## 02 / 它到底装了什么？

> 📌 **项目开源档案**：
> * **项目名称**：`kajisho5/ffmpeg-skill`
> * **GitHub 源码直达**：`https://github.com/kajisho5/ffmpeg-skill`
> * **Star 数**：12,295（2026-11-28 周榜 +3,891，周增 #13）
> * **创建时间**：2026-09-03（约 3 个月）
> * **License**：MIT
> * **核心定位**：给 coding agent（Claude Code / Cursor / Codex）装的本地视频剪辑机——42 个 FFmpeg 工具 + MCP stdio 服务器，无云无 Key

先列清楚：agent 做视频时，到底哪几步在「卡手」？

* 卡点 1：**命令生成 ≠ 执行**——写对命令只是开始，跑通、验产物、改参数才是大头；
* 卡点 2：**参数组合爆炸**——`cut + captions + reframe + loudnorm + platform export` 串起来，中间任一步参数不对全挂；
* 卡点 3：**平台导出规格碎片化**——抖音 9:16 / 1080×1920 / 30fps / H.264，小红书同规格但码率不同，视频号又不一样，记不住；
* 卡点 4：**字幕/音频/画质三线并行**——Whisper 生字幕、loudnorm 改响度、x264/HEVC 编码，三条线互相影响。

> 🎯 **本质**：视频剪辑不是「写对一条命令」，是「把一组原子动作按正确顺序跑通、校验、落盘」。这套流水线人类做顺手了，agent 缺的是工具链。

> 🎯 **第一性原理**：**本地 FFmpeg 是免费的、无限制的、延迟为零的**。把它封装成 agent 能调的工具，比任何云端 API 都更适合「agent 做视频」这个场景。

### 42 个工具一览（按功能分组）

| 类别 | 核心工具（示例） | 关键能力 |
|---|---|---|
| **切片/拼接** | `cut.py`（按段切/去段）、`join.py`（流复制拼接/重编拼接）、`join.py --copy`（同流签名零损拼接） | 秒级切、无损拼 |
| **字幕** | `captions.py`（Whisper 生字幕 + 烧录）、`captions.py --translate`（双语字幕） | 语音转字幕一条龙 |
| **重构图** | `reframe.py`（横转竖、人脸/主体追踪、裁剪策略）、`reframe.py --strategy`（多策略可选） | 9:16/4:5/1:1 自动裁剪 |
| **响度/音频** | `loudnorm.py`（EBU R128 -14/-16/-23/-24 LUFS）、`audio.py`（提取/替换/归一化/降噪） | 平台标准响度一键达标 |
| **平台导出** | `export.py`（抖音/小红书/视频号/TikTok/YouTube Shorts 预设）、`export.py --max-mb`（两遍定大小）、`export.py --preset copy --repair`（损坏修复） | 一条命令出三平台包 |
| **检验/对比** | `check.py`（完整性/规格校验）、`check.py --compare`（SSIM/PSNR 对比参考片）、`check.py --expect-identity`（产物指纹校验） | 产物自检、防坏、防偷换 |
| **信息/修复** | `probe.py`（流签名/元数据）、`export.py --repair`（时间戳重生/丢包剔除/容器修复） | 读懂视频、修烂文件 |

12 个工具标为 **Stable**，其余持续迭代。完整列表见仓库 `SKILL.md` / `references/requests.md`。

## 03 / 深度拆解：三层设计，缺一不可

### 啊哈时刻 1：机器可读的「契约」——每个工具自带输入输出 Schema

这 42 个工具不是裸脚本，每个都有 **JSON Schema 契约**：输入参数类型、必填项、输出文件路径、产物指纹。agent 读契约就知道怎么调、怎么验，不需要去读源码猜参数。

> 这叫「Machine-Readable Contract」。agent 第一次用 `export.py`，读契约就知道要给 `platform: "douyin"`、`max_mb: 50`、`input: "..."`，输出会给 `output_identity: {size, mtime_ns}`，agent 直接拿去 `check.py --expect-identity` 验证。

### 啊哈时刻 2：MCP stdio 直连，不是 HTTP、不是云

`npx ffmpeg-skill mcp` 启动一个 stdio MCP 服务器，agent 通过标准输入输出跟它对话。**本地进程、零网络、零鉴权、零配额**。Claude Code / Cursor / Codex 都原生支持 MCP stdio，装完即用。

### 啊哈时刻 3：产物可验、可比、可追踪

* `check.py --expect-identity SIZE:MTIME_NS` —— 防止跑完发现产物是上一次失败留下的旧文件；
* `check.py --compare REF` —— 单次跑 SSIM/PSNR，均值 < 0.98 直接 WARN；
* `export.py --max-mb` —— 两遍 x264 定大小，写入前再核一次文件大小，超限直接报警。

**旧模式 vs ffmpeg-skill 模式**：

| 环节 | 传统 agent 做法 | ffmpeg-skill 做法 |
|---|---|---|
| 生成命令 | 吐字符串，人跑 | agent 直接调工具，本地 FFmpeg 真跑 |
| 参数调整 | 人肉试错 | agent 读校验失败 → 自己改参数 → 重跑 |
| 字幕生成 | 另找 Whisper API | `captions.py` 本地 Whisper 一条龙 |
| 平台规格 | 靠记忆/搜文档 | `export.py --platform douyin` 自带预设 |
| 产物验收 | 人眼看 | `check.py` 自动校验规格/指纹/质量 |

## 04 / 怎么用：最短实践路径

### 第 1 步：安装（Node 环境 + FFmpeg 本地已装）

```bash
# 确保本地有 ffmpeg / ffprobe / whisper（可选，字幕用）
ffmpeg -version && ffprobe -version

# 安装技能（npm 包，自带 MCP 入口）
npm install -g ffmpeg-skill

# 或直接用 npx 跑 MCP（不全局装也行）
npx ffmpeg-skill mcp
```

### 第 2 步：接入 agent

**Claude Code**：
```bash
claude mcp add ffmpeg-skill -- npx ffmpeg-skill mcp
```

**Cursor / Codex**：各自 MCP 配置里加 `"ffmpeg-skill": {"command": "npx", "args": ["ffmpeg-skill", "mcp"]}`

### 第 3 步：验证生效

在 agent 里说：
> 「用 ffmpeg-skill 把这段横屏视频 reframe 成 9:16、烧中文字幕、响度 -14 LUFS、导出抖音/小红书/视频号三份」

观察是否按顺序触发：`reframe.py → captions.py → loudnorm.py → export.py（三平台）`，产物落盘并通过 `check.py`。

落地自检 Checklist：

> - [ ] 本地 `ffmpeg -version` 正常（≥ 5.1 推荐）
> - [ ] `npx ffmpeg-skill mcp` 能启动无报错
> - [ ] agent 能列出 42 个工具（`/tools` 或对应入口）
> - [ ] 跑通一条完整链路：cut → captions → reframe → loudnorm → export（三平台） → check
> - [ ] 产物指纹校验通过（`check.py --expect-identity`）

## 05 / 证据与案例：谁该装、谁别装

**啊哈时刻 4：零云、零 Key、零配额——「我的 GPU 我做主」**

没有上传下载、没有 API 配额、没有「今日请求数已用尽」。4K 素材本地跑、中间文件不落盘（管道流）、最终产物直接落你的盘。**视频剪辑这件事，本地算力才是最划算的。**

**典型场景用途**

**场景 1｜短视频批量产出（横转竖 + 字幕 + 三平台包）** ✅ 核心定位
内容团队/个人创作者：一条长视频 → agent 自动切 9:16、Whisper 生字幕 → 响度归一 → 一键出抖音/小红书/视频号三份。全流程本地跑，人只审成片。

**场景 2｜视频修复/合规检查** ✅ 实测可用
`export.py --preset copy --repair` 修容器损坏；`check.py --compare` 对比发布版与母版，防偷换/防压坏。

**场景 3｜纯云端协作/多机分布式渲染** 🔍 非核心场景
这套工具链是单机本地的。如果你要「上传素材 → 云端分布式渲染 → 下载成片」，这不是它的设计目标（可自行在 ffmpeg-skill 外层套调度）。

**场景 4｜实时直播切片/推流** 🛑 直接别用
FFmpeg 本身能推流，但这套 skill 设计的是「文件进、文件出」的批处理模式，**不处理实时流、不做低延迟编码、不接 SRT/RTMP**。直播切片另找专用工具。

📱 手机速览：短视频批量产出/视频修复 → 强推；云端分布式渲染 → 非核心；实时直播切片 → 禁止。

## 06 / 边界、风险与失败条件

* **本地 FFmpeg 版本敏感**：部分滤镜/编码器需 ≥ 5.1，老版本（如 Ubuntu 20.04 自带 4.2）会报错，建议自编译或用静态构建；
* **Whisper 模型下载**：首次跑字幕会自动下载模型（约 1.5 GB），离线环境需预下载；
* **硬编/GPU 加速**：默认 CPU 编码，`export.py --hw` 可开启 NVENC/QSV/VideoToolbox，但需驱动与 FFmpeg 编译支持匹配，调试成本较高；
* **产物体积**：`export.py --max-mb` 两遍编码耗时约 2×，大批量时需权衡；
* **Windows 路径/编码**：PowerShell 下路径含空格/中文可能触发参数解析问题，建议 WSL 或 Git Bash。

## 07 / 多角度分析：换个视角，结论会变吗？

| 视角 | 要回答的问题 | 本文结论 |
|---|---|---|
| **技术实现** | 它改了哪一层？ | 不改模型，给 agent 装「本地执行+校验」工具链：契约 + MCP + 42 个原子工具 |
| **收益结构** | 省下的是什么？ | 省下的是云端 API 费、上传下载时间、人肉调参试错时间 |
| **工程接入** | 落地成本？ | `npm i -g` + 一条 MCP 配置，半小时跑通 |
| **经济账** | 谁用才划算？ | 高频产出短视频的个人/团队，收益最直接；偶尔剪一下用在线工具更省事 |
| **风险合规** | 何时必须关？ | 素材含敏感/加密内容时，本地跑更安全；但生产环境大批量跑需监控磁盘/编码器健康度 |
| **可迁移性** | 换个项目还成立吗？ | 「契约 + 本地执行 + 自检」的三件套可复制到音频处理、图片处理、文档转换等领域 |

一个项目值不值得上，技术可行只是入场券，经济账和边界才决定去留。ffmpeg-skill 的杠杆点很清楚：**本地 FFmpeg 是免费无限的算力，给 agent 装上工具链，就是把这算力变成 agent 的手脚**。

## 08 / 认知跃迁：改变底层判断的高维升华金句

> 云端 API 让你用得起算力，**本地工具链让你用得起「试错的自由」**：
>
> 不用算配额、不用等上传、不用怕数据出去——这才是 agent 做视频的真正门槛。

## 09 / 终极福利：可迁移复制的「本地工具链给 agent」提示词

下面这段可以直接复制进任何 agent 配置，换成你要封装的本地工具（ImageMagick、pandoc、sox、libreoffice……）即可复用：

```text
你是「本地工具链工程师」。任务：把本地已安装的 CLI 工具（如 FFmpeg/ImageMagick/pandoc）封装成 agent 可调用的技能包。

对每个核心动作，交付三件套：

1. 契约：JSON Schema 定义输入参数（类型/必填/默认值/枚举）、输出产物（路径/指纹/元数据）、错误码与重试策略。
2. 执行器：Python/Node 脚本封装 CLI 调用——参数校验 → 子进程执行（超时/资源限制）→ 产物落盘 → 写入 output_identity {size, mtime_ns} → 返回结构化结果。
3. 校验器：`check.py` 至少三项——完整性（文件存在/非空）、规格（分辨率/编码/响度/时长符合预期）、质量（SSIM/PSNR 对比参考阈值）。

组装成 MCP stdio 服务器：启动命令 `npx your-skill mcp`，stdio 通信，agent 调用即执行。

平台预设表：目标平台（抖音/小红书/视频号/TikTok Shorts/YouTube Shorts）→ 分辨率/帧率/编码/码率/响度/容器/字幕规格，写死在 `export.py` 里，agent 只传 platform 名。

约束：不走 HTTP、不走云、不存 Key；产物指纹校验必须在写入后同步做；失败时返回结构化错误供 agent 自我修正。
```

想固化成 skill，存成 `~/.claude/skills/local-toolchain/SKILL.md`，frontmatter 写 `name: local-toolchain` + 一句 description，正文即上面这段。

> 你有没有想过「把手里那个常用的 CLI 工具（ImageMagick? sox? pandoc?）也给 agent 装上」？评论区说说你最想封装的那个工具。