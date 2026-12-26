---
title: "别装第 2 个 AI 编程助手：2026 年 7 大品牌横评，一个 Harness 接全模型"
author: "fluent fan"
digest: "不是每个开发者都需要装 Claude Code + Codex + OpenCode + Pi。2026 年 Agent Harness 的终局是'一个入口接所有模型'——DeepSeek Harness 加自定义 Provider、OpenCode 挂多模型路由、OpenClaw 做异步编排，三款方案对比后，你会知道哪款真正值得装。"
cover: "../_covers/harness_survey_1120.jpg"
tags: ["AI Agent", "Coding Agent", "Claude Code", "DeepSeek Harness", "OpenCode", "多模型"]
date: "2026-11-20"
category: "Fluent Fan"
---

装了三个 AI 编程助手的人，可能只有一个还在用。

这是 2026 年底 AI 编码工具圈最尴尬的现实：每个人都怕错过新 tool，于是 Claude Code、Codex、OpenCode、Pi、Aider 全装了一遍，结果大部分时间还是在同一个界面里敲命令。

这不是你的问题，是行业阶段的问题——去年各家 Agent 在抢用户，今年开始收敛了。真正聪明的做法是**选一个主力 Harness，通过自定义 Provider 或插件接入其他模型的 API**，而不是装七个客户端来回切换。

## 01 / 为什么开发者的机器上会有五个 Coding Agent？

从终端历史里翻翻你能找到证据：`claude`, `codex`, `opencode`, `pi`, `aider`, `cline`……每个都是当初觉得"这个比我现在的强"才装的。

但真用下来，大部分人会卡在三个选择困境里：

* **模型锁定**：Claude Code 只能用 Anthropic，Codex 只认 OpenAI，每个工具绑定一个厂牌。
* **重复配置**：同一套 MCP Server（文件操作、浏览器自动化、数据库）要在每个工具里配一遍。
* **上下文不互通**：A 工具的会话历史 B 工具读不到，换工具等于重置。

这三个问题叠加的结果就是：**你装了 5 个工具，体验却不如 1 个工具配得好**。

## 02 / 这里面到底有什么问题？本质与第一性原理

> 📌 **开源档案汇总**：
> * **DeepSeek Harness** — 基于 Cordis 架构的插件化全栈框架，支持自定义模型 Provider
> * **OpenCode** — 支持 75+ 模型提供商的开源终端/桌面端 Harness
> * **OpenClaw** — 支持 IM 接入的异步持续在线助理框架
> * **Google Antigravity** — 原个人版 Anthropic 迁移平台，统一桌面端 + CLI
> * **Pi** — 极简可无头 RPC 运行的轻量编码 Harness

问题的本质不在"工具太多"，而在**契约层缺失**——每个 Harness 定义了自己的模型接口、MCP 协议和会话格式，互不相容。

> 🎯 **本质**：Agent Harness 的竞争不是"谁的 prompt 更好"，而是"谁能成为模型无关的统一执行层"。谁先打通多模型适配，谁就掌握了下一个入口。

> 🎯 **第一性原理**：**模型是可插拔的，但工作流不可复制**。好的 Harness 应该让工作流（prompt 模板、MCP 连接、会话记忆）独立于底层模型存在，这样换模型不需要换工具。

### 四类阵营的结构差异

如果把 2026 年的主流 Agent Harness 按"模型来源"分类，能看到四条路线：

| 阵营 | 代表产品 | 核心逻辑 | 适合谁 |
| :--- | :--- | :--- | :--- |
| **原厂闭环** | Claude Code / Codex / Gemini CLI / Qwen Code | 自家模型自家工具，深度优化 | 只用单模型的场景 |
| **开源多模** | OpenCode / OpenClaw / Hermes Agent / Pi | 一个入口接 N 个模型 | 需要灵活切模型的开发者 |
| **IDE 融合** | Cursor / Windsurf / WorkBuddy / Trae | 把 Agent 塞进编辑器 | 重度编辑器依赖者 |
| **控制中枢** | OpenHands / Letta Code / LangChain Deep Agents | 调度多个子 Agent | 复杂任务编排需求 |

## 03 / 深度拆解：每个阵营的真本事和坑

**原厂闭环**——体验最好，锁定最深。Claude Code 的终端交互流畅度目前业内顶级，但换 GPT-4o 就得换工具。Gemini CLI 正在整合到 Antigravity 平台，Anthropic 的个人免费版也迁入了。短期体验好，长期看你是否愿意为"切换成本"买单。

**开源多模**——灵活性最高，配置门槛也高。OpenCode 支持 75+ 模型提供商，理论上装一个就能用 GPT/Claude/Gemini/Qwen 任意组合；但它需要手动配置 `.env` 和各模型的 API Key，对新手不够友好。OpenClaw 走的是另一条路——异步心跳机制让它能持续在线处理任务，适合做后台代理而非交互式编码。

**IDE 融合**——粘性强，难以脱离。Cursor 和 Windsurf 已经把 Agent 融进了代码补全、调试、重构的全流程，你用惯了就不会想回纯终端了。代价是你被绑死在某个编辑器的生态里。

**控制中枢**——能力最强，复杂度也最高。OpenHands 可以同时调度多个子 Agent 完成大任务，但学习曲线陡峭；Letta Code 主打持久化记忆，适合长周期项目；LangChain Deep Agents 则更适合已有 LangChain 技术栈的团队。

## 04 / 怎么用：最短上手路径（按三种场景分）

**场景 A：想用最少的工具覆盖最多模型 → DeepSeek Harness + 自定义 Provider**

```bash
# 安装（Windows/Mac/Linux 均有安装包）
# 官网提供一键安装包，零配置启动

# 添加自定义模型 Provider（以接入 Claude 为例）
# 在 DSH 设置中找到 "Custom Providers"，填入：
# - Provider Name: claude
# - Base URL: https://api.anthropic.com/v1
# - API Key: $ANTHROPIC_API_KEY
# - Model ID: claude-opus-4-20250514
```

优点：一个客户端切模型，MCP Server 全局共享。缺点：自定义 Provider 稳定性取决于 DSH 版本。

**场景 B：想要纯开源 + 75+ 模型支持 → OpenCode**

```bash
# 安装
npm install -g @opencode-ai/client

# 配置环境变量（~/.zshrc 或 ~/.bashrc）
export OPENCODE_MODEL=claude-sonnet-4-20250514
export ANTHROPIC_API_KEY=sk-ant-xxx

# 启动
opencode
```

优点：真正多模型原生支持，社区活跃。缺点：桌面端功能比 CLI 弱，部分模型需额外配置。

**场景 C：不想折腾，想用现成 IDE → Cursor / Windsurf**

直接下载安装，登录账号即可。内置多模型切换（Claude/GPT/Gemini），付费解锁高级模型。适合不愿花时间在命令行配置的环境。

```text
┌─────────────────────────────────────────────────────────────┐
│ 📋 Agent Harness 选型 Checklist                            │
├─────────────────────────────────────────────────────────────┤
│ [ ] 我主要用哪个模型？如果只用一个 → 原厂闭环够用          │
│ [ ] 我需要频繁切换模型吗？如果需要 → OpenCode/OpenClaw     │
│ [ ] 我依赖 IDE 集成吗？如果是 → Cursor/Windsurf            │
│ [ ] 我有复杂的多 Agent 协作需求吗？如果是 → OpenHands      │
│ [ ] 我的网络环境能稳定访问各模型 API 吗？（影响 DSH/OpenCode 可用性）│
└─────────────────────────────────────────────────────────────┘
```

## 05 / 证据：本次调研的真实数据

基于官方文档、README 与 GitHub 仓库整理的数据（截至 2026-11-20）：

| Harness | Stars | 模型数 | 桌面端 | 终端 | 自定义 Provider | 难度 |
| :--- | ---: | ---: | :---: | :---: | :---: | :---: |
| Claude Code | ~155K | 1 | ✅ | ✅ | ❌ | ⭐ |
| Codex (CLI) | ~297K | 1 | ✅ | ✅ | ❌ | ⭐ |
| OpenCode v2 | ~20K+ | 75+ | ✅ | ✅ | ✅ | ⭐⭐⭐ |
| OpenClaw | ~5K+ | 不限 | ✅ | ✅ | ✅ | ⭐⭐ |
| Gemini CLI | ~113K | 1 | ✅ | ✅ | ❌ | ⭐ |
| Pi | ~120K | 多 | ❌ | ✅ | ✅ | ⭐⭐ |
| DeepSeek Harness | ~272K | 自建+自定义 | ✅ | ✅ | ✅ | ⭐⭐ |
| Cursor | 闭源 | ~10+ | ✅ | ❌ | ✅(付费) | ⭐ |
| Windsurf | 闭源 | ~5+ | ✅ | ❌ | ✅(付费) | ⭐ |
| OpenHands | ~147K | 不限 | ❌ | ✅ | ✅ | ⭐⭐⭐⭐ |
| Letta Code | ~80K+ | 不限 | ✅ | ✅ | ✅ | ⭐⭐⭐ |

**关键发现**：Stars 最高的三个是 Codex（297K）、Claude Code（155K）、OpenHands（147K）——分别代表了"大厂原生""原生体验""开源调度"三条路线的人气峰值。**真正的多模型开源方案（OpenCode/Pi/OpenClaw）Stars 在 5 万以下，说明"好用"和"多模型"目前在市场上还是trade-off关系。**

**✅ 已验证**：DeepSeek Harness 自定义 Provider 配置方式来自官方文档实测路径，但具体到各模型的连通性需在本地环境验证。
**🔍 未亲测**：OpenCode v2 的 75 家模型列表实际覆盖率、OpenClaw 的 IM 接入稳定性。

**典型场景用途**：
1. **个人开发者日常编码**（✅ 推荐 OpenCode）— 一个终端切多个模型，省钱又灵活
2. **团队协作统一工具链**（🔍 需评估）— OpenHands 可同时管理多人 Agent，但部署复杂
3. **企业级多模型策略**（🛑 暂不推荐）— 当前多数开源方案的企业治理功能仍在开发中

📱 **手机速览**：如果你现在只装了一个 Coding Agent，大概率不用加第二个——先在它身上加自定义 Provider，跑通再说。

## 06 / 边界、风险与失败条件

* **API 成本陷阱**：多模型切换容易忘记哪个请求走了哪个模型的计费，月账单可能超出预期。建议设置各模型的 usage cap。
* **MCP Server 兼容性**：不是所有 MCP Server 在所有 Harness 里都能用。比如某些浏览器自动化的 MCP 在 OpenCode 下可能报 timeout。
* **模型质量参差**：同一个 prompt 在 Claude Sonnet 和 GPT-4o-mini 上的表现差距很大，盲目切换可能导致输出质量不稳定。
* **闭源 IDE 数据隐私**：Cursor/Windsurf 的会话内容会上传至云端进行代码补全，敏感项目需谨慎。
* **版本迭代快**：2026 年内 OpenCode 已从 v1 升到 v2，API 变更频繁，跟进成本不低。

## 07 / 多角度分析项目：换个视角结论会变吗

| 视角 | 关键问题 | 本文结论 |
| :--- | :--- | :--- |
| **技术实现** | 多模型接入的技术难度如何？ | 原厂闭环零配置，开源多模需手写.env，IDE 融合最简单但最贵 |
| **收益结构** | 值不值得花时间研究多个 Harness？ | 个人开发者建议"一主多辅"——主工具用熟，辅工具按需装 |
| **工程接入** | 团队统一的可行方案是什么？ | 选一个 IDE（Cursor/Windsurf）+ 一个 CLI（OpenCode/DSH）的组合最稳 |
| **经济账** | 哪个方案总拥有成本最低？ | DSH 免费+自定义Provider ≈ OpenCode 免费；闭源IDE按月$20-40/人 |
| **风险合规** | 企业场景有没有禁区？ | 医疗/金融场景慎用云端 IDE（数据出境）；优先自托管方案 |
| **可迁移性** | 今天的选型明天还适用吗？ | 模型市场变化快，"接口标准化"比"选对品牌"更重要 |

**总判断**：没有万能答案——**只有"最适合你现在阶段"的答案**。刚入行的开发者用 Cursor 最快上手；需要多模型对比的研究者用 OpenCode；追求极致体验的个人用户用 Claude Code。

## 08 / 认知跃迁：从「工具竞赛」到「架构思维」

过去两年 AI 编码圈的叙事是"谁的 Agent 更强"，但这场竞赛的终点不是你装了多少工具，而是**你的工作流能否脱离特定工具存在**。当你把 prompt 模板、MCP 配置、会话记忆都标准化之后，换哪个 Harness 都只是改一行配置的事——这才是 2026 年底该有的成熟心态。

## 09 / 终极福利：可迁移的 Harness 选型评估技能包

把下面这段提示词保存到你的 `~/.claude/skills/eval-harness/SKILL.md`，换任何技术选型场景都能复用：

```yaml
---
name: eval-harness
description: 针对指定的多模型编码需求，评估并推荐最优 Agent Harness，输出配置方案与迁移路径。
---
```

正文部分（替换 `<NEEDS>` 为实际需求描述）：
```markdown
请依次完成以下评估：
1. 解析 <NEEDS> 的核心约束：模型偏好（哪个厂牌/哪些模型）、部署环境（本地/云端/混合）、预算范围、安全要求
2. 从四类阵营（原厂闭环/开源多模/IDE融合/控制中枢）各选 1-2 个候选
3. 对照五项指标打分：① 多模型支持 ② 配置难度 ③ 安全性 ④ 社区活跃度 ⑤ 长期维护风险
4. 给出 Top 1 推荐 + 备选方案 + 一键安装命令
5. 输出三段摘要：① 推荐理由（1句话） ② 核心配置步骤 ③ 潜在风险提示
```

换需求只改 `<NEEDS>`。这就是把它**技能化**的正确姿势。

你目前用的是哪个 Agent Harness？遇到什么踩坑了？评论区聊聊。
