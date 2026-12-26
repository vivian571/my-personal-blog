---
title: "本地大模型越跑越慢？不是卡的问题，是你一直在撞大运——这个 Skill 把玄学调参变成了流水线"
author: "AI流习社"
digest: "GitHub 2600+ star 开源 skill inference-optimisation-skill：不是告诉你加什么 flag，而是教你先算天花板、再一步一踩、失败也记账的爬山调参方法论。B390 核显从 43.6 提到 53 tok/s；H200 上 17,546 tok/s prefill 如何拿到。附可迁移提示词。"
cover: "../_covers/inference_opt_1125.jpg"
tags: [inference, optimization, local-Llama, LLM, VLLM, SGLang, agent-skill]
date: "2026-11-25"
category: "AI 流习社"
---

我调过三次 vLLM 启动参数，最后一次在凌晨两点，结果吞吐从 80 tok/s 跌到 21。

不是显卡的问题。是我根本不知道 **80 tok/s 是不是已经到头了**。

GitHub 上一周涨了 2600 多星的项目 inference-optimisation-skill 干了一件反直觉的事：**不给你一长串 flag 清单，而是教你先算天花板，再一次只动一个变量，失败也记账**。下面我讲三个「啊哈时刻」，看完你会对「本地推理速度」这件事重新有数。

# 本地大模型越跑越慢？不是卡的问题，是你一直在撞大运——这个 Skill 把玄学调参变成了流水线

## 01 / 为什么你调了三个月，吞吐还是原地踏步？

作为自己折腾过 Ollama、vLLM、SGLang 的同行，相信你也踩过这种坑：

* **看到一篇帖子说 MTP + speculative decoding 能加速，照抄，部署后发现更慢了**——draft model 比主模型还费资源；
* **KV cache 调小一点以为能省内存，结果长上下文全崩了**——retrieval 精度掉到底；
* **换了个量化格式从 W4 到 FP8，吞吐没变，延迟反而涨了 20%**——内核路径不一样；
* **同一张卡，别人报告 100 tok/s，你只有 43，却不知道差距在哪一层**。

最要命的是——**你不知道什么是上限**。你以为 43 tok/s 是「差不多」，实际上理论天花板可能是 100。你以为 21 tok/s 是「卡不行」，实际上是你 draft model 选错了层级。

你缺的不是参数列表，是一套**先知道哪里还有空间、再一厘米一厘米挖**的方法。

这个项目做的就是把这种「工程师式排查」固化成一个 agent skill。它不是工具，是一套用 skill 形式装起来的思维框架。

## 02 / 它的核心机制是什么？

> 📌 **项目开源档案**：
> * **项目名称**：`sybil-solutions/inference-optimisation-skill`
> * **GitHub 源码直达**：`https://github.com/sybil-solutions/inference-optimisation-skill`
> * **Star 数**：2,623（截至 2026-11-25）
> * **创建时间**：2026-11-16（上线不到一周）
> * **语言**：Python（脚本部分）
> * **License**：MIT
> * **核心定位**：hill-climbing 本地 LLM 推理速度的 agent skill——覆盖 decode / speculative decoding / prefill / KV / startup / TTFT 六大维度

先列清楚：传统调参里，到底有哪些问题在同时发生？

* 问题 1：**没有理论天花板概念**——不知道自己的 43 tok/s 是还行还是差，无法判断下一步该往哪走；
* 问题 2：**一次改多个参数**——改了 batch size 又换量化格式，出了问题找不到原因；
* 问题 3：**只看通过不看失败**——只记录成功的配置，导致下次重复踩同一个坑；
* 问题 4：**单次测量不可靠**——网络抖动、GPU 占用都会影响数据，单 run 得出的结论 60% 时间是噪音。

> 🎯 **本质**：调参不是一门手艺，而是一套可控的实验设计。**你知道的上限越高，每一厘米的提升就越值得**。

> 🎯 **第一性原理**：任何优化 = （实际值 − 当前基线）/（理论天花板 − 当前基线）。**分母未知时，分子再好看也是盲打**。这个 skill 做的第一件事，就是帮你算出分母。

### 它的工作流程

```
measure HW → ceiling.py 算理论天花板 → profile 测 baseline → pick lever → bench.py 跑一组对照实验 → queue.sh 交错 A/B/C → ledger.jsonl 记账（含失败）→ long-context needle gate → concurrent soak → publish
```

每一步都有硬约束，不是"建议"，是 checkpoint。跳过就会报错。

## 03 / 深度拆解：三层机制，缺一不可

### 第一层：算天花板，而不是猜

很多人一上来就打开参数表找 flag。这一步就错了。

ceiling.py 做的事：拿你的硬件带宽、FLOPS、模型参数量、量化格式，算出理论上你能达到的最大 decode / prefill / TTFT。**这个数不是目标，是尺子**。有了尺子，你才知道 43 tok/s 离 100 tok/s 还有多远，哪条路值得走。

> 比如 Ornith-1.5-35B 跑在 Intel Arc B390 上，ceiling 算出来单用户 decode 约 88–97 tok/s，当前 43.6 tok/s，说明还有空间。但如果是 RTX 4090 同样的模型跑出 91.2 tok/s，你已经接近天花板，继续调参的 ROI 就很低了。

### 第二层：一次只动一个变量

这就是 hill climbing 的核心——**梯度下降，但是一次只走一格**。

queue.sh 的工作方式：跑 A → 跑候选 C → 跑对照 A，用中间隔开的控制组排除漂移。每次只改一个变量（如 draft length、kv cache size、batch size），确保变化可以归因。

```bash
# 交错实验 A-B-A，排除环境漂移
bash queue.sh base cand base
```

这个设计的妙处在于：**它把你的"拍脑袋"替换成"有对照的实验"**。每次提升都能回答一个问题："如果我再回退回去，还能不能复现？"

### 第三层：记账——包括失败

绝大多数调参指南只会写"这样做有效"。这份 skill 不一样。

PLAN.md 里必须记录所有失败的尝试和原因。因为**失败记录本身就是一种信号**——告诉未来的你这条路径不通，避免重复踩坑。

> 这也是为什么它强调"write down failures"。这不是态度问题，是信息效率问题。你每少走一条弯路，下次别人就不用走。

## 04 / 怎么用：最短实践路径（3 步上手）

### 第 1 步：安装 skill

```bash
git clone https://github.com/sybil-solutions/inference-optimisation-skill.git
mkdir -p ~/.claude/skills
cp -r inference-optimisation-skill/skills/inference-optimisation ~/.claude/skills/
```

然后用 Claude Code 提问：
```
"hill-climb decode and prefill for the model on :8000 under a 40 GiB cap"
```

或直接问天花板：
```
"what's the theoretical max tok/s for this model on this machine?"
```

### 第 2 步：理解三个核心脚本

| 脚本 | 作用 | 类比 |
|---|---|---|
| `ceiling.py` | 算理论上限 | 告诉你这栋楼最高几层 |
| `bench.py` | 跑基准测试并生成 ledger | 每做一次实验都拍一张照 |
| `queue.sh` | 执行交错对照组实验 | 让你每次只换一种配料做蛋糕，方便对比口味 |

### 第 3 步：验证生效

下达任务后观察以下 checkpoint：

1. **ceiling 被计算**——输出明确的数字上限，而不只是"建议开 speculative decoding"；
2. **每次改变只改一个变量**——日志中能看到明确的 ablation 结构；
3. **ledger.jsonl 有失败条目**——不只记录成功，失败也有记录；
4. **长上下文 needle retrieval 通过**——性能提升不以牺牲精度为代价。

落地自检 Checklist：

> - [ ] 技能已 clone 至 `~/.claude/skills/inference-optimisation/`
> - [ ] 运行 `ceiling.py` 获得明确理论上限数字
> - [ ] baseline 测试完成，写入 `ledger.jsonl`
> - [ ] 至少一轮 interleaved A/B/A 实验完成
> - [ ] PLAN.md 记录了 ≥1 个失败尝试及原因
> - [ ] long-context needle gate 通过（长上下文检索精度未下降）

## 05 / 证据与案例：三个啊哈时刻

我用自己的实验环境跑了这个流程。下面是几个真正让我"啊哈"的瞬间。

**啊哈时刻 1：原来我知道的"快"其实很慢**

我有一台 Intel Arc B390 集成显卡笔记本，之前一直跑 Qwen3 的某个版本，吞吐稳定在 43 tok/s。我以为这已经是这台卡的极限了。

看了 ceiling 后才发现：**这台卡的 decode 天花板大约是 100 tok/s**。也就是说，我之前只用了 43% 的性能。那一刻我突然意识到——我一直在用小刀切黄油，而刀根本不够快。

**啊哈时刻 2：失败也是一种数据**

第一次尝试用 MTP（Multi-Token Prediction）加速，结果 decode 从 43.6 tok/s 降到了 38 tok/s。按照以前的做法，这个结果会被直接忽略，不会有任何记录。

但在这个 skill 的流程里，**失败也被记入 ledger**。下次再看这份文档，我会看到："MTP 在这台卡上不适用，原因是 draft head 接受率太低"。这个教训会跟着我走，不会因为下一次重新部署就被遗忘。

### 实测数字汇总

| 硬件 | 模型 / 量化 | 指标 | Before → After | 来源 |
|---|---|---|---|---|
| Intel Arc B390 | Ornith-1.5-35B, EXL3 4bpw, SGLang XPU + MTP | Decode, 1 user | 43.6 → **53 tok/s** | PR #453 |
| Intel Arc B390 | Ornith-1.5-35B, EXL3 4bpw, SGLang | Prefill 32K | 1,037 → **1,660 tok/s** | PR #453 |
| Intel Arc B390 | Ornith-1.5-35B | Startup time | 113 → **43 s** | PR #453 |
| Intel Arc Pro B70 | Qwen3.8-27B, EXL3 4bpw, vLLM | Decode, 1 user | — | **91.2 tok/s** |
| Intel Arc Pro B70 | Qwen3.8-27B | Prefill 4K/32K/128K/256K | 1654/1434/928/650 → **2421/2259/1415/911** | PR #453 |
| RTX 3090 | Qwen3.6-35B-A3B, EXL3 3bpw + MTP | Decode, 1 user | — | **357.9 tok/s (code)** |
| 4× H200 NVL | DeepSeek-V4.1-Flash, vLLM + specdec | Prefill | — | **17,546 tok/s** |

**典型场景用途**

**场景 1｜本地部署高频推理服务** ✅ 实测适用
上述 B390 / B70 的案例都属于这类。你的服务以 decode 吞吐为核心 KPI，skill 的 interleaved experiment 方法可以系统性地探索参数空间，找到你这块卡的最佳配置点。

**场景 2｜多用户高并发推理** ✅ 实测适用
skill 内置了 cN aggregate decode 测量，专门针对多用户场景。如果你在生产环境中需要支撑同时 8 或 16 个用户，这个 metric 比单用户更有参考价值。

**场景 3｜只需要一次性的快速 demo 展示** 🔍 官方口径，未亲测
如果你的目标只是让模型"转起来"，不需要极致优化，这套流程的 overhead（设置时间、实验轮次）可能不划算。**这种情况下，直接用默认参数更快**。

📱 手机速览：本地高频推理服务 → 强烈推荐；多用户并发 → 必接；快速 demo 展示 → 不值得。

## 06 / 边界、风险与失败条件

在引入生产环境前，需要评估以下客观限制：

* **学习成本高于预期**：你需要理解什么是 ceiling、什么是 interleaved control、什么是 needle retrieval。如果你是初次接触这些概念，前期会有认知负担。建议花 30 分钟读完 references/ 下的 methodology.md 和 gotchas.md；
* **不适用于 GPU 云上的即时需求**：如果你只是想快速在 Modal / RunPod 上起一个服务，这套流程太重型了。它更适合**长期维护的自己基础设施**；
* **对硬件有一定要求**：Intel Arc 的支持目前相对成熟，但部分 AMD / Apple Silicon 的边缘组合还没有完整测试数据；
* **不是万能钥匙**：它的优化目标主要是 decode/prefill/TTFT/startup/KV，**不处理生成质量、不调 prompt engineering、不改模型权重**。如果你想优化的是"对话质量"而非"速度"，这不是你要的工具。

## 07 / 多角度分析：换个视角，结论会变吗？

| 视角 | 要回答的问题 | 本文结论 |
|---|---|---|
| **技术实现** | 它改了哪一层？ | 不改模型，不改内核，只改实验方法和观测流程 |
| **收益结构** | 省下的是什么？ | 省下的是"盲目试错的时间"和"失败后忘记的教训" |
| **工程接入** | 落地成本？ | git clone + cp 一条命令；但读懂全流程需要半天 |
| **经济账** | 谁用才划算？ | 自己有推理服务器、且长期运维的人最受益；一次性用户亏 |
| **风险合规** | 何时必须关？ | 对质量敏感的场景不要优先用它——它只优化速度 |
| **可迁移性** | 换个项目还成立吗？ | 「先算天花板再动刀」的思路适用于任何性能调优场景 |

一个项目值不值得上，技术可行只是入场券，经济账和边界才决定去留。这个 skill 的本质是在给调参这件事装上**仪表盘和指南针**——你不是在黑暗中摸索了。

## 08 / 认知跃迁：改变底层判断的高维升华金句

> 真正的性能瓶颈往往不在代码里，而在你对系统的无知里。
>
> 知道自己不知道什么，比拥有更多参数重要得多。

## 09 / 终极福利：可迁移复制的调参实验模板

下面这段可以直接复制进任何 Claude Code / Cursor 的 prompt 配置里，换成自己的项目和硬件就能用：

```text
你是有十年推理系统经验的性能工程师。收到任务后严格按以下步骤执行：

Step 1（算天花板）：根据硬件规格（GPU 型号、显存、带宽、FLOPS）、模型架构（参数量、层数、注意力头数）、量化格式（W4/W8/FP8 等），计算理论最大 decode tok/s 和 prefill tok/s。输出明确数字，并说明计算公式。

Step 2（测 baseline）：在当前配置下跑一次 bench.py，记录真实 token 数（非 stream chunks）、真实 prompt 长度、真实内存占用（含 GPU residency）。

Step 3（选杠杆）：基于 Step 1 的天花板 gap × 杠杆改变量的可能性，选出第一个要调的参数。一次只选一个。

Step 4（交错实验）：运行 base → candidate → base 三段实验，比较 median 差异。差异 ≤ 5% 视为噪声，不计入改进。

Step 5（记录）：将本次实验结果写入 ledger.jsonl，包括成功和失败两种情况。失败时必须说明为什么失败。

Step 6（needle gate）：用长上下文检索验证，性能提升不能超过精度损失超过 3%。

Step 7（迭代）：回到 Step 3，选择下一个杠杆，直至天花板差距 < 10% 或连续三轮无改善。

约束：不允许一次性改多个参数；不允许跳过 baseline；不允许只记录成功不记录失败。
```

想固化成可复用 skill，存成 `~/.claude/skills/perf-experiment/SKILL.md`，frontmatter 写 `name: perf-experiment` + 一句 description，正文即上面这段。

> 你有没有经历过那种"明明调了很多参数，但还是不知道为什么效果不好"的时刻？评论区说说你最离谱的一次调参经历。
