---
title: "RAG 让 agent 查得到，却学不会：Hindsight 用 3 个操作把「记住」变成「长出来」"
author: "AI 流习社"
date: "2026-12-10"
category: "AI 流习社"
digest: "RAG 让 agent 查得到，却学不会：Hindsight 用 3 个操作把「记住」变成「长出来」 📌 项目档案 项目： hindsightai/hindsight （GitHub：https://github.com/hindsightai/hindsight） 定位：age..."
tags: ["AI Tech", "WeChat Matrix"]
---

# RAG 让 agent 查得到，却学不会：Hindsight 用 3 个操作把「记住」变成「长出来」

> 📌 **项目档案**
> - 项目：`hindsightai/hindsight`（GitHub：https://github.com/hindsightai/hindsight）
> - 定位：agent 长期记忆系统，MIT 协议，原项目名 Vectorize（已更名 Hindsight AI）
> - 上榜：GitHub Trending 日榜
> - 核心主张（官方原话）："learn, not just remember"
> - 部署：Docker / pip / K8s / 托管云；Python / Node / Go / CLI / REST / MCP

---

agent 每次开新会话，都像第一天上班。

你上个月纠正过它三次的偏好，它一次都不记得。你给它接了 RAG，它能在十万份文档里一秒查到你上个月那句话——然后下次照旧。

这不是检索不够快。是它身上根本没有「学」这个动作。

## 01 / 它到底在解决什么

RAG 和 memory 看着像一回事，其实隔着一层。

RAG 存的是**原文片段**。问问题时，把片段捞出来拼进上下文，模型现场理解。整个过程里，系统什么都没变——文件还是那些文件，下次同样要从头捞一遍。

memory 存的是**理解后的结果**。东西写进去那一刻，系统的状态就变了：它知道了你是谁、你上次为什么改主意、哪些结论已经被推翻。

一句话拆开：

| | 存什么 | 取什么 | 会不会变 |
|---|---|---|---|
| RAG | 原文片段 | 相似片段 | 不变 |
| 记忆 | 提炼后的理解 | 已经成型的结论 | 会变 |

Hindsight 想做的不是「更大的 RAG」，是把后半截——理解、沉淀、修正——做成一套独立的系统。

它把这件事拆成三个动作：**retain（存进去）、recall（取出来）、reflect（想明白）**。

## 02 / 三个啊哈时刻

### 啊哈时刻 1：存进去的不是原文，是「事实 + 实体 + 时间 + 关系」

`retain` 这一步，不是把对话原样塞进向量库。

它用 LLM 抽出关键事实、时间信息、实体和关系，再做一遍归一化：同一个人的不同叫法被并成同一个实体，时间被拉成时间序列，最后挂上索引和元数据。

这一步的意义不在「存得更省」。在于**检索的单位变了**：从「文本块」变成了「结构化事实」。

官方还专门强调多语言是默认行为——输入语言端到端保留，事实留在原语言，实体保留原字形。「张伟」仍然是「张伟」，不会被转写成 "Zhang Wei"。✅（README 明文）

> 底层逻辑：查原文，你只能匹配字面。查事实，你才能匹配「这件事发生在什么时候、跟谁有关」。

### 啊哈时刻 2：读一个「想法」是数据库读，不是检索 + 推理

Hindsight 里有个概念叫 **mental model**：对一个问题的常驻答案。

比如「这个用户的偏好是什么」。你只定义一次问题，Hindsight 写出答案、存下来，后台随着新信息持续重写。读它的时候——**一次数据库读，没有检索，没有 LLM 调用**。

Page 是同一套机制的友好外壳：像 wiki 一样分文件夹、可搜索，还能投影成普通 markdown 落到磁盘上。

这里有个很实际的转变：agent 启动时不再「重新认识你一遍」，而是直接加载一页已经定稿的经验。

> 啊哈点：我们习惯给 agent 加上下文窗口，其实缺的是「开机就带着的、已经想好的东西」。窗口是工位桌面，mental model 是长期记忆。桌面再大，也不是经验。

### 啊哈时刻 3：新证据不是覆盖旧信念，是修正它

散落的事实不会一直是一堆碎片。后台会把相关事实合并成 **observations**——去重后的信念，每条都带着原始引文和证据计数。

关键在下一步：新证据进来，observation 是 **refine**，不是 overwrite。旧信念会被加强、削弱 or 扩展，而不是被悄悄替换掉。

这一条才是「学习」和「更新数据库」的分界线。数据库是覆盖，学习是修订。

顺带还有一个更省的设计：**decision model**。记忆系统大量时间花在小判断上——这条事实新不新、这几条记忆哪条跟问题相关、要不要改 page。Hindsight 用 0.8B 的小模型直接给结构化答案，不用让大模型生成文字再解析。三个自研模型（0.8B 决策 / 114M 重排 / 112M 向量）都支持八种语言。✅（README 明文，模型权重公开）

> 🟡 以上机制来自官方 README 与模型卡；我未在本机完整跑过 benchmark，数字属官方口径。

## 03 / 最短实践：十分钟跑通

```bash
# 1. 起服务（Docker 最快）
export OPENAI_API_KEY=sk-xxx
docker run -it --pull always --name hindsight -p 8888:8888 -p 9999:9999 \
  -e HINDSIGHT_API_LLM_API_KEY=$OPENAI_API_KEY \
  -v hindsight-data:/home/hindsight/.pg0 \
  images.hindsight.ai/hindsight:latest
# API: localhost:8888  UI: localhost:9999
```

```python
# 2. 三个操作
from hindsight_client import Hindsight
client = Hindsight(base_url="http://localhost:8888")

client.retain(bank_id="my-bank", content="Alice 升了高级工程师")
client.recall(bank_id="my-bank", query="Alice 现在做什么？")
client.reflect(bank_id="my-bank", query="关于 Alice 我该知道什么？")
```

```python
# 3. 两行接入现有 agent（不改业务代码）
from hindsight_litellm import wrap_openai
client = wrap_openai(OpenAI(), bank_id="user-123",
                     hindsight_api_url="http://localhost:8888")
```

**Checklist**

- [ ] 先用一个 bank 跑通三操作，别一上来分租户；
- [ ] bank 是严格隔离的「一个脑子」，一个用户 / 一个项目一个 bank；
- [ ] mental model 的问题定义要想清楚——问题问歪了，常驻答案会一直歪；
- [ ] 生产环境打开 Memory Defense（默认关闭）：45 种模式扫密钥和 PII，命中就打码或拦截；
- [ ] 已有 Claude Code / Codex / Cursor 订阅可以免 API Key 接入；
- [ ] 简单 n8n 流程不必上——官方自己说这类场景「may be overkill」。

## 04 / 它和其他方案不是一类

| 方案 | 存什么 | 会不会「长」 | 读取成本 | 适合 |
|---|---|---|---|---|
| 向量 RAG | 原文片段 | 不会 | 检索 + 推理 | 文档问答 |
| 知识图谱 | 实体关系 | 需手工维护 | 图查询 | 固定领域 |
| Hindsight | 事实 / 经历 / 观察 / 心智模型 | 会（后台 refine + 重写） | 心智模型=数据库读 | 长期协作的 agent |

它覆盖 60+ 集成：Claude Code、Codex、Cursor、LangGraph、CrewAI、n8n、Obsidian 等；每个 bank 还自带一个 MCP 端点（`http://localhost:8888/mcp/{bank_id}/`），把 retain / recall / reflect 直接暴露成工具。✅（README 明文）

## 05 / 边界与红线

- **benchmark 要分清口径**：LongMemEval SOTA 是官方数据，Virginia Tech Sanghani Center 和《华盛顿邮报》研究方独立复现过；但「财富 500 强在用」是官方自述，没有第三方清单。🟡
- **部署不轻**：自己跑要 PostgreSQL + pgvector（企业版支持 Oracle 23ai）；不想运维就得上云。
- **memory 写错会沉淀**：RAG 查错一次是一次，memory 写错会变成常驻答案，得靠 observation 的证据计数和人工核对兜底。
- **隐私默认不拦**：Memory Defense 是 opt-in，不开的话密钥、手机号会原样进库。
- 🔍 **待你补真实体感**：接一个你自己的 bank，跑一周后写一句「它真的记住了什么、又搞错了什么」。这段只能你来写。

## 06 / 认知跃迁：从「给更多上下文」到「给一个会变的脑子」

过去两年，我们给 agent 加记忆的办法基本是加上下文：更长的窗口、更多的检索、更花哨的提示词。

Hindsight 的切法不一样：**把「理解」当成一种会变的持久化状态**，而不是每次现算的临时结果。

窗口里放的是此刻要用的东西。memory 里放的是已经被验证、修正、沉淀过的东西。前者解决「看得见」，后者解决「长得出」。

这也是它跟 RAG 最深的分歧——RAG 把记忆问题化约成检索问题；Hindsight 把它拆成提炼、合并、修订、直读四个动作。化约能跑通，但跑不出「学习」。

## 07 / 终极福利：可迁移的「learn not just remember」提示词

没有 Hindsight 也能借用这套思路。把下面这段塞进你的 agent 系统提示词：

```text
你在每次会话中必须执行三个动作：

【RETAIN】对话结束前，把新信息拆成四类写进长期记忆：
- 世界事实（不随你变化的客观信息）
- 我的经历（你做过什么、结果如何）
- 观察（多条证据支撑的结论，附来源和次数）
- 心智模型（对固定问题的常驻答案）
写之前先归一化：同名实体合并，时间转成绝对日期。

【RECALL】回答前先问自己：这件事在我已有的心智模型里吗？
如果在，直接引用；如果不在，再做检索。不要每次都从头搜。

【REFLECT】遇到新证据与旧结论冲突时，不要沉默替换。
明确写出：哪条结论被加强、哪条被削弱、哪条需要扩展，并保留原证据。

红线：你不确定的事写「不确定」，不许编成事实沉淀下来。
```

这条提示词不是让模型「记得更多」，是强迫它按「事实 → 观察 → 修订」的路径处理信息。机制比呼吁有用。

---

你有没有过那种时刻：AI 明明上次答应过你，下次却完全变了个人？最让你崩溃的一次是什么——是它忘了你的偏好，还是它把你说过的话记反了？
