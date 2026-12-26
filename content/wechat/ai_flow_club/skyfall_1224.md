---
title: "不是所有点击都该问模型：skyfall 把「规则先行」写进了桌面 agent"
author: "AI 流习社"
date: "2026-12-24"
category: "AI 流习社"
digest: "不是所有点击都该问模型：skyfall 把「规则先行」写进了桌面 agent 📌 项目档案 项目： PycKamil/skyfall （GitHub：https://github.com/PycKamil/skyfall） 星级：2,302（创建 5 天），MIT / Apach..."
tags: ["AI Tech", "WeChat Matrix"]
---

# 不是所有点击都该问模型：skyfall 把「规则先行」写进了桌面 agent

> 📌 **项目档案**
> - 项目：`PycKamil/skyfall`（GitHub：https://github.com/PycKamil/skyfall）
> - 星级：2,302（创建 5 天），MIT / Apache-2.0 双许可
> - 定位：本地优先的 macOS computer-use agent
> - 核心机制：三层决策级联（规则 → 路由 → 执行），推理与屏幕数据全部留在本机
> - 模型：Gemma 4 E2B Skyfall（LiteRT-LM + Apple Core AI，跑在 Neural Engine），安装下载约 3.2 GB
> - 语言：Swift · 阶段：Alpha

让 agent 操作你的电脑，多数人的直觉是：截屏、发给多模态模型、让它一步步点。慢、贵，而且屏幕上出现过什么，全出了本机。

Skyfall 换了一个问法：**这一步，真的需要模型吗？**

它的答案藏在一个叫 decision cascade（决策级联）的设计里：能用规则解决的，不叫模型；模型拿不准的，不许猜，回过头来问人。这不是一个更快的桌面 agent，是一次关于「agent 该在什么时候闭嘴」的架构表态。

## 01 / 规则先行

Skyfall 的任务入口是 `skyfall act "<task>"`，请求先落到**第一层：Instant layer，完全不调用模型**。

它做三件事：

1. 把任务归一化（小写、去标点、剥掉开头动词和填充词；引号里的内容优先）
2. 匹配短语语法：`close tab`、`reload`、`scroll down`、`press 7`、`type "…"`，以及 `delete …` 这类破坏性表达
3. 匹配当前 app 的 `keymap.json` 快捷键、`open …` 对应的应用索引，甚至通过 Accessibility 读取**未展开菜单**里的命令（如「export as PDF」），不必先把菜单点开

复合任务会先拆段，第一段当场回答；如果剩余短语正好等于某个控件标签，直接以 `P = 1.0` 选中，不再走模型。

> ✅ 官方基准（2026-12-21，Apple M4 Pro，每场景 30 次）：`search`、`find`、`scroll` 三个场景落在 instant layer，动作 p50/p95 均为 **0 / 0 ms**、**1 / 1 ms**、**1 / 1 ms**，全部 30/30 通过。11 个日常请求里，10 个在规则层即给出正确首动作，1 个在 preview 模式下无法判定。✅（README 明文）

啊哈点不在「快」。在于它承认了一个被很多 agent 忽略的事实：**大多数桌面操作是确定性的，把它们交给概率模型，是拿不确定性去换本来就不存在的智能。**

## 02 / 不猜为智

三个设计细节，比跑分更值得拆。

### 阈值止猜：两层置信度闸门

规则没接住，才进**第二层 Router**：把「app 名 + 有上限的元素列表」做成屏幕摘要，让模型给 8 条路线打分——`click` / `press` / `type` / `scroll` / `open` / `answer` / `decline` / `ask`。

最佳路线必须达到 `P ≥ 0.8`（`--route-threshold`）才放行，低于阈值就**问用户，而不是蒙一个动作**。进入 `click` 路线后，元素 id 连同 `none` 在一次调用里打分，默认要求 `P ≥ 0.9`（`--threshold`）才接受。

> 啊哈点：把「不知道」做成一等公民。多数 agent 的失败不是不会做，是明明没把握还要做。✅（README 明文）

### 复核防错：打乱树再验一次

即便过了 0.9，click 还要过两道安全检查：**shuffled-tree consistency re-score**（把元素顺序打乱重评一次，看结论是否一致）和 **target grounding**（确认目标确实在画面上）。视觉定位不是「AX 树找不到就兜底」，而是 click 路线的定位手段；树里没有就转 `ask`/`decline`，不硬点。

不可逆词（`delete`、`submit`、`empty trash`）直接打上 `needs_confirmation`，**不受置信度影响**——再确定也要人点一下。macOS 弹出密码或权限提示时，整个执行链停摆。单次任务上限 20 个动作。

### 屏不外流：拒绝托管推理

设计目标写得很硬：规划与屏幕理解只走本机已装模型；**拒绝 hosted inference，不接受非 loopback 的推理端点**；屏幕帧、提示词、语音转录、动作日志全部留在 Mac 上（日志在 `~/Library/Application Support/Skyfall`）。模型下载可以联网，推理全程离线。

> 啊哈点：隐私在这里不是一句「我们重视安全」，而是一条可验证的架构约束——连非本机端点都不接受。✅（README 明文）

> 🟡 以上机制与数字均来自官方 README；我未在本机完整跑通 Alpha 版，实际表现以你自己的设备为准。

## 03 / 亲手一验

最快验证方式不是装 App，是先用 CLI 在 preview 模式下看它「打算做什么」——不真的点。

```sh
# 1. 实时导出当前窗口的无障碍树，先看它能看见什么
skyfall ax-dump

# 2. 预览单个任务（不会真的执行）
skyfall act "close tab"
skyfall act "export as PDF" --threshold 0.9

# 3. 批量跑任务并输出 JSON
skyfall act --tasks-file tasks.txt --json

# 4. 复现官方基准（11 个日常请求 / 速度场景）
skyfall bench everyday --json
skyfall bench speed --runs 30 --seed 1
```

**Checklist**

- [ ] `skyfall ax-dump` 能读到当前窗口的控件树（先给终端 Accessibility 权限）
- [ ] `skyfall act "close tab"` 命中 instant layer，几乎零延迟
- [ ] 故意给一句模糊指令，观察它是否走 `ask` 而不是乱点
- [ ] 试一次不可逆词（如 `delete …`），确认必须人工确认
- [ ] 用 `--no-vision` 对比一次，感受视觉定位在 click 路线里的作用

> 🟡 CLI 命令来自官方 README；预览模式不执行真实点击，适合先摸清边界。

## 04 / 分道而行

| 方案 | 推理位置 | 决策方式 | 确认机制 | 适合谁 |
|---|---|---|---|---|
| **Skyfall** | 全本机（Neural Engine） | 规则 → 路由 → 执行三层级联 | 逐 app 授权 + 高风险必确认 + 全局停止键 | macOS 本地优先、在意屏幕隐私的人 |
| 云端 computer-use agent | 托管模型 API | 截图直接交给模型规划 | 多为任务级授权 | 不介意屏幕内容上云、要跨端能力的人 |
| RPA / 快捷键脚本 | 无模型 | 完全确定性规则 | 无需确认 | 流程固定、变化少的重复任务 |
| Skyfall + MCP Agents | 规划归外部 agent，执行归本机 | 外部决定做什么，Skyfall 只做这一步 | 逐 app + 逐风险步 + 本地模型「第二意见」 | 想把 Claude Code 等接到桌面的人 |

MCP 通道的设计尤其克制：默认关闭；通过本机私有 socket 通信，不开网络端口；**任何工具都不自行批准，语音说「yes」也不算确认**。Claude Code 等 agent 只能拿到 `look` / `click` / `type` / `scroll` / `press` / `drag` / `open` / `screenshot` / `stop` 这组细粒度动作，`screenshot` 默认关闭；终端、系统设置、密码类 app 列为禁区。

> ✅ 第二意见的官方测试：40 个未调优的构造步骤里，20 个风险步骤拦下约 17 个，20 个无害步骤误报 2 个，每次约 50 ms。✅（README 明文）

## 05 / 知止不殆

四个必须提前知道的边界：

- **Alpha，且依赖 nightly**：跑在 LiteRT-LM 与 Apple Core AI 的 nightly 构建上，不是稳定版。官方原话是「expect bugs, wrong actions and breaking changes」。不能承受损失的操作，选「Just Show Me」。
- **硬件与系统门槛硬**：Apple silicon + **macOS 27 或更高**（Neural Engine 运行时要求）+ Swift 6.4 / Xcode 27（源码构建）。首次装还要下约 **3.2 GB** 的 Gemma 4 E2B 模型，语音模型另需约 500 MB，可跳过。
- **本地 ≠ 接了 agent 也本地**：启用 MCP Agents 后，外部 agent 读到的窗口内容会发往**它自己的服务**，可能是托管模型。Skyfall 管得住自己的推理端点，管不住你接进来的那个 agent。
- **基准不可直接 Cross-compare**：官方自己提醒，对比中的云端 agent 数字来自其自发布基准（模拟 app + 重放延迟 + 不同 Mac），只能看趋势，不是同机对跑。

> 🔍 **待你补真实感受**：如果你有 Apple silicon + macOS 27 的机器，跑一次 `skyfall bench everyday`，记下「规则层接住了多少、哪一步让你想按 Stop」——这比任何跑分都更能说明分层架构值不值。

## 06 / 分层仲裁

把 Skyfall 往大一点看，它反驳的是当下 agent 设计里一个默认假设：**「任务越复杂，越该把更多决策交给更大的模型」**。

它给出的反命题是：**决策应该按确定性分层，而不是按难度堆模型**。

- 确定性高的（快捷键、滚动、关标签、打开 app）→ 规则直接答，0–1 ms，零幻觉
- 需要判断路径的（点哪个控件、走哪条路线）→ 小模型一次短调用，阈值不够就退回问人
- 不可逆的、涉及信任的（删除、发送、购买、授权）→ 置信度再高也交还给人

这三层其实是一套「权力分配」：把机械的事还给机器，把模糊的事交给模型，把后果承担留给人类。多数 agent 出事，不是模型不够聪明，是把第三层悄悄让给了第二层。

同一个逻辑也能反过来读：为什么很多本地 AI 工具让人不安？不是因为用了模型，而是因为**没有分层**——一句话进来，屏幕、文件、权限全被打包送进一次推理。Skyfall 的价值，是给「本地」这两个字补上了可审计的执行结构。

## 07 / 迁移一法

没有 macOS 27、不装 Skyfall，这套决策级联照样能写进任何 agent 的系统提示词：

```text
处理用户请求时，按以下顺序决策，不得跳层：

1. 规则层：先判断是否存在确定映射（固定命令、快捷键、既有文件模板、明确的参数）。
   命中则直接执行，不调用推理，并注明「规则命中」。

2. 路由层：未命中时，只让模型做一次分类，输出 route ∈ {执行, 回答, 拒绝, 反问}
   与置信度 P。P < 0.8 必须反问，禁止猜测执行。

3. 执行层：若需选择目标对象，逐项评分并要求 P ≥ 0.9；
   对结果做一次一致性复核（换序或换措辞重评），不一致则停止并反问。

4. 红线层：涉及删除、发送、支付、授权、外发数据的动作，
   无论置信度多高，一律先向用户展示「将执行什么 + 影响范围」，获得明确确认后再动。

5. 审计层：记录每一步命中了哪一层、为什么放行或停止；
   最后一步未产生实际变化时，不得报告「已完成」。
```

这段提示词真正训练的不是模型，是你自己的**授权习惯**：先问「能不能不用模型」，再问「模型有多确定」，最后问「错了谁担责」。顺序反了，再强的模型也只是更高效地闯祸。

---

你让 AI 操作电脑时，最不能接受它「自作主张」的是哪一步？是删文件、发消息，还是它明明没看懂界面却偏要点下去？
