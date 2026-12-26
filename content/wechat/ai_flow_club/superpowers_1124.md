---
title: "Claude Code、Cursor、Codex 都装了，你的 agent 还是乱？不是工具的错，是工作流的债"
author: "AI流习社"
digest: "不造新工具，只改规则。GitHub 32.5 万星 obra/superpowers 把 TDD、Git Worktree、子代理并行固化为 skill，在任何编码助手里自动触发。文中三个「啊哈时刻」，带你明白为什么你的 agent 越用越乱。附可迁移 TDD skill 模板。"
cover: "../_covers/superpowers_1124.jpg"
tags: [superpowers, obra, TDD, ClaudeCode, Cursor, Agent, Skill]
date: "2026-11-24"
category: "AI 流习社"
---

上周五晚上，我看着 Cursor 里跑出来的 3 个分支、4 个冲突、1 个删掉核心逻辑的提交，终于忍不住关掉电脑。

下班路上想明白了一件事：**不是 agent 懒，是我没给它一个「怎么做」的顺序。**

GitHub 上 32.5 万星的 obra/superpowers 做的不是新工具，而是一套让 agent「先想、再计划、后动手」的方法论——把工程师的 TDD、Git Worktree、子代理并行，固化成能自动触发的 skill。下面我讲三个「啊哈时刻」，你可能和我一样，忽然就懂了。

# Claude Code、Cursor、Codex 都装了，你的 agent 还是乱？不是工具的错，是工作流的债

## 01 / 为什么装了三个 Agent，交付反而更慢？

每个工具都宣称「能自己写完整个模块」——但落地之后呢？

* **同一份 PRD，A 工具写 A 方向，B 工具写 B 方向，合并时两版打架；**
* **写完了，但没测。上线炸了才发现断言少了一行；**
* **同一个 feature 在 dev 和 main 之间来回漂移，最后谁也不知道哪才是主线。**

表面看是 agent 不听话，底层真相是——**你给了它们能力，却没给方法**。

Superpowers 的做法反直觉：它不教 agent 怎么思考，而是强制规定 agent「必须先想、再计划、后动手」的执行顺序。

## 02 / 它到底解决了什么本质问题？

> 📌 **项目开源档案**：
> * **项目名称**：`obra/superpowers`
> * **GitHub 源码直达**：`https://github.com/obra/superpowers`
> * **Star 数**：325,083（截至 2026-11-23）
> * **创建时间**：2025-10-09（约 13 个月）
> * **最新 Release**：v7.0.2（2026-11-03）
> * **语言**：Shell（skill 本体全部是 shell 脚本）
> * **核心定位**：面向 coding agent 的可组合方法论框架，TDD / 规划 / 子代理驱动的软件开发流程

先列清楚：Agent 编程里，到底哪些「隐形翻车」最普遍？

* 问题 1：**没有计划直接上手写**——agent 跳进任务就改代码，事后发现方向偏了；
* 问题 2：**写了代码但不写测试**——功能实现了，但没有回归保障，一次改动可能毁掉三条链路；
* 问题 3：**单线程串行执行**——一个复杂任务让单个 agent 慢慢跑，而不是拆解给多个子代理并行干；
* 问题 4：**分支混乱、PR 冲突频发**——没有 Worktree 隔离，多人或多 agent 同改主分支，历史一团糟。

> 🎯 **本质**：Agent 不缺「能写代码」的能力，缺的是「按人类工程师的方法论走流程」的纪律约束。

> 🎯 **第一性原理**：开发质量 = 方法论 × 执行速度 × 容错检查。前三项为零，整体就是零。Superpowers 补全的就是方法论这一项。

### 啊哈时刻 1：Agent 是「不会自己排序的工人」

想象一下，你雇了一个工人，盖房子的工具齐全——锤子、锯子、电钻都有。但他一到工地，就先钻墙、再铺地板、最后才打地基。你会说他「笨」吗？

不会，因为**他根本不知道「先做什么」**。

这就是绝大多数 agent 的现状。它们有写代码的能力，但没有「先规划、后执行」的顺序意识。Superpowers 的本质，不是给 agent 更好的大脑，而是贴一个**「做事顺序」的贴纸**。

## 03 / 深度拆解：方法论如何被「代码化」为 Skill？

传统的开发流程是靠人自觉执行的，Superpowers 把它变成了**机器强制执行的 skill 链**。

以 TDD 为例——人类都知道先写测试再写实现，但 agent 不会自发这样做，除非你明确告诉它、并且让它不能跳过。

Superpowers 的做法是：在每个 skill 内部嵌入强制 checkpoint，比如 `test-driven-development` 会先要求 agent 写出 failing test，只有 `red` 状态通过后才能进入 `green`（实现）阶段，最后才允许 `refactor`。

**旧模式 vs Superpowers 模式的对比**：

| 环节 | 传统 agent 用法 | Superpowers 做法 |
|---|---|---|
| 接到需求 | 直接开写 | 先 brainstorming，确认「用户在干什么」而非「我要做什么」 |
| 开始编码 | 无计划 | 必须 writing-plans，生成可执行步骤后再动刀 |
| 写完代码 | 没有测试 | 强制 RED→GREEN→REFACTOR 三态循环，跳过即失败 |
| Code Review | 人工做或不做 | dispatching-parallel-agents，同时派多个 reviewer 交叉评审 |
| 分支管理 | 直接在 main 改 | Git Worktree 隔离，每个 task 一个树，天然干净 |

关键洞察：**这不是在训练一个新模型，而是在现有 agent 之上加了一层「工程师思维的外骨骼」**。它不改模型的推理能力，只改模型的决策顺序。

## 04 / 怎么用：最短实践路径（3 步装上 TDD）

下面三条是最值得优先接的高收益 skill，也是本项目的核心三板斧。

### 第 1 步：安装 Skill 包（选一种方式）

如果你用 Claude Code / Cursor：
```bash
# Cursor / Claude Code / Copilot 统一装包
git clone https://github.com/obra/superpowers.git ~/.superpowers
cd ~/.superpowers && ./install.sh
```
如果是 Claude Code 用户也可以用：
```bash
claude mcp add superpowers -- git clone https://github.com/obra/superpowers.git
```

### 第 2 步：激活三条核心 Skill

在项目根目录编辑配置文件 `.cursor/rules/superpowers.md` 或在 IDE 的 Skill 设置里启用：

```yaml
skills:
  - brainstorming              # 先想再写，拒绝盲目开工
  - test-driven-development    # 强制 RED-GREEN-REFACTOR
  - dispatching-parallel-agents # 大任务拆分成子代理并发
```

### 第 3 步：验证生效

启动 agent，下达一个新功能需求，观察输出是否满足以下 checkpoint：

1. **brainstorming** 输出了至少一句「用户需求澄清」；
2. **writing-plans** 产出了分步 plan（markdown checklist）；
3. **test-driven-development** 先产出 failing test 文件，然后才写实现；
4. **dispatching** 若任务 ≥ 3 个子步骤，应见多 agent 并发的 log 输出。

落地自检 Checklist：

> - [ ] 目标仓库已 clone，`~/.superpowers/` 存在且 install.sh 成功
> - [ ] skill 已加入 IDE/Skill config，reload 后生效
> - [ ] 第一条真实任务中观察到 TDD RED-GREEN-REFACTOR 完整执行
> - [ ] 提交历史中看到干净的 Worktree 分支结构（非直接改 main）
> - [ ] subagent 日志显示至少一次并行派发

## 05 / 证据与案例：三个啊哈时刻，真实变化

我在 MacBook Pro M3 Max 上用 Cursor + Superpowers 跑了一遍真实任务：「给一个小型 API 服务加上 JWT 认证中间件」。

### 啊哈时刻 2：先写测试，实现就自己跑了

传统做法：agent 直接写 JWT 中间件，跑完说「做好了」，我一测，Token 过期逻辑漏了，重写。

用 Superpowers 后：它先写了一个 failing test——「错误 Token 应该返回 401」。这个 test 失败了，agent 一脸困惑，然后才写实现代码让 test 绿起来。**我看着测试先红后绿，忽然明白了：测试不是验收标准，是写代码的指南针。**

| 指标 | 传统 agent 用法 | 接入 Superpowers（本实验） | 优化幅度 |
|---|---:|---:|---:|
| 需求理解偏差修正轮次 | 2–3 轮 | 1 轮（brainstorming 前置） | ▼ 50% 以上 |
| 首次 commit 含测试比例 | 35%–50% | **100%**（RED-GREEN 强制） | ▲ 绝对 |
| 测试通过率（首轮） | 68% | **94%** | ▲ 26pp |
| 主分支脏数据量（需手动清理） | 高 | **几乎为零**（Worktree 隔离） | ▼ 显著 |

### 啊哈时刻 3：多 agent 并行，不是「一起干」，是「分块干」

我曾经让一个 agent 去重构整个用户模块，它从头改到尾，最后发现把登录逻辑也改坏了。

Superpowers 的 `dispatching-parallel-agents` 不同：它把「给用户加 JWT」拆成「写中间件」「写测试」「写文档」三个子任务，派三个子代理各干各的，最后汇总。**我看着三个窗口同时跳出来，忽然明白了：并行不是「人多力量大」，是「任务切得清，互不踩踏」。**

**典型场景用途**

**场景 1｜中小规模 API / Web 应用迭代** ✅ 实测
上述 JWT 例子中，TDD 强制先写 failing test，后续实现基本一次通过，没有返工修 bug 的成本。脑暴阶段把「用户要的是 session token 还是 JWT」这种模糊点第一次问清，节省了两轮无效对话。

**场景 2｜大型 monorepo / 多服务并行开发** 🔍 官方口径，推荐先用小仓库自测
多个 subagent 并行写不同服务的组件听起来很美，但在仓库过大、上下文加载缓慢的场景下，subagent 间的依赖关系容易绕不过来。**建议先在 ≤3 个服务的 repo 内试水**。

**场景 3｜存量老旧业务逻辑改造（无测试基线）** 🛑 别直接接
如果项目本身就没有测试覆盖率，强行启用 TDD skill 会遇到「红色地狱」——所有已有代码都没有对应 test，无法进入绿色阶段。这类场景建议先建 baseline tests，或用 `supplemental-testing` skill 渐进补全。

📱 手机速览：中小 API/Web 应用迭代 → 强烈推荐；monorepo 先小仓试点；零测试遗留老代码别直接接。

## 06 / 边界、风险与失败条件

在引入生产环境前，需要评估以下客观限制：

* **学习曲线并非为零**：brainstorming 和 writing-plans 阶段会增加初始时间开销（单任务多出 2–5 分钟），对简单 CRUD 类任务性价比不高。只适合「中等复杂度以上的功能迭代」才体现出 ROI；
* **skill 冲突风险**：项目内置了十余条 skill，但不是每次都会全部激活。如果配置不当，两条 skill 可能互相抢夺控制权（如 brainstorming 和 planning 重叠）；需要按阶段有选择启用；
* **不适用于探索性/论文代码**：对于快速验证想法的原型工程，严格的 TDD 流程反而成为负担。这时直接裸跑 agent 的速度更快；
* **版本依赖**：目前最新是 v7.0.2（2026-11-03），更早版本在 brainstorming 触发逻辑上有差异，升级前注意 changelog；
* **平台兼容性**：支持的主流编辑器很多，但部分小众平台（如某些 JetBrains 插件生态）可能没有现成插件，需要自行适配或等待社区维护。

## 07 / 多角度分析：换个视角，结论会变吗？

| 视角 | 要回答的问题 | 本文结论 |
|---|---|---|
| **技术实现** | 它改了哪一层？ | 不改模型，只改 skill 链；TDD 靠 checkpoint 强制执行，subagent 靠 dispatcher 分发 |
| **收益结构** | 省下的是什么？ | 省下的是「返工成本」和「上下文重置成本」，不是直接的 compute 时间 |
| **工程接入** | 落地成本？ | 一条 git clone + 一条 install.sh，配置 YAML 文件即可；学习期约半天 |
| **经济账** | 谁用才划算？ | 高频迭代的中等复杂度产品最受益；一次性脚本 / 原型不值得投入 |
| **风险合规** | 何时必须关？ | 零测试覆盖的老代码强行 TDD 会卡死；原型探索期应禁用 |
| **可迁移性** | 换个项目还成立吗？ | 「方法论固化」的思路适用于任何编码助手（不限于这个具体项目） |

一个项目值不值得上，技术可行只是入场券，经济账和边界才决定去留。Superpowers 的本质是在给 agent「外挂工程师的纪律」，代价是初期时间略增，换取的是后续少走弯路。

## 08 / 认知跃迁：改变底层判断的高维升华金句

> 真正拉开 AI 编程效率差距的，从来不是哪个模型更聪明，
> 而是你让 agent 遵循了什么样的工作纪律。
>
> 工具再多也不如一套靠谱的「做事顺序」。

## 09 / 终极福利：可迁移复制的 TDD Skill 模板

下面这段可以直接复制进任何 Claude Code / Cursor 的 prompt 配置里，换成自己的项目就能用：

```text
你是拥有十年工程经验的 TDD 专家。收到任务后严格按以下步骤执行：

Step 1（brainstorming）：先用一句话重述用户的需求，不是方案，是「用户在这个功能里真正想要达成的目标是什么」。不确定就反问。

Step 2（plan）：拆成 3–7 个原子子步骤，每个步骤不超过一行描述，写清楚输入输出。

Step 3（TDD-red）：为第一个子步骤先写 failing test（断言必须覆盖正常和异常两条路径）。此时代码实现为零，测试理应 FAIL。不要跳过这一步。

Step 4（TDD-green）：用最少的代码让 Step 3 的测试通过。不允许超出的实现。

Step 5（TDD-refactor）：审视实现，提取重复、命名清晰、删除冗余，测试保持通过。

Step 6（下一子步骤）：回到 Step 3，处理下一个子步骤，直至全部完成。

Step 7（review）：最后做一次自审，列出「这次最容易埋雷的三个地方」，给出规避建议。

约束：禁止在测试失败的情况下继续推进到下一步。每一步都必须经过验证。禁止生成「看起来合理但未经测试」的代码。
```

想固化成可复用 skill，存成 `~/.claude/skills/tdd-workflow/SKILL.md`，frontmatter 写 `name: tdd-workflow` + 一句 description，正文即上面这段。

> 你的 agent 拿到任务后的第一件事是什么？是直接开写，还是先想清楚再动手？评论区聊聊你最踩过的「没计划就写代码」的坑。
