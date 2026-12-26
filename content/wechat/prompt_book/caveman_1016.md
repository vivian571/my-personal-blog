---
title: 让 AI 像穴居人说话能省 65% token？这个 10 万星项目，把"废话"戒了
author: 零更_PromptBook
digest: JuliusBrussee/caveman 是个爆火的编码 agent 技能+代理，让 AI 像穴居人一样说短话、读更少，号称整体砍掉 65% token。实测读少 33%、花钱少 54%、响应少 63%，代码逻辑不变。Apache-2.0，支持 30+ agent。
cover: ../_covers/caveman_1016.jpg
date: "2026-10-16"
category: "零更 PromptBook"
---

# 让 AI 像穴居人说话能省 65% token？这个 10 万星项目，把"废话"戒了

> "why use many token when few token do trick."——一句话，戳中所有人。

## 01 这东西是干嘛的

- 一句话：教 AI 少说废话、少读垃圾，从而少烧 token。
- 它不是新模型，是个"说话习惯矫正器"。
- 装到你的编码 agent 上，AI 自动变简洁。
- 比喻：给话痨同事发了个"请说重点"的永久备注。

## 02 它怎么省

- **说更少**：先给结论，每句一个想法，不写铺垫。
- 一句 63 token 的回答，能压到 20 token，方案一样。
- **读更少**：日志、JSON、CSV 送进模型前先压缩。
- 实测整段会话输入少 **33.2%**，答案 18/18 全对。
- **更便宜**：Auto 模式自动选模型，比顶配便宜 **54%**，得分相同。
- 真实案例：Elastic 响应 token 少 **63.6%**，零信息损失。

## 03 为什么突然爆

- 起源是 2026 年 4 月的一个玩笑："为啥用多 token 不用少 token"。
- 反差萌火了：登上 GitHub Trending #1、Hacker News #1。
- 被权威背书：Adobe Research 论文引用、JetBrains 做 A/B 测试。
- 真能省钱且"代码不变"——不只是段子。

## 04 你能怎么用

1. 装 CLI：`npx @caveman-ai/cli@latest`，回车即完成。
2. 只想要技能不要代理：`npx skills add JuliusBrussee/caveman -g`。
3. 支持 30+ agent：Claude Code、Codex、Cursor、Gemini CLI 等。
4. agent 内用 `/caveman` 开普通模式，`/ultracave` 再省 35%。

## 05 老实说（边界）

- 最狠的"省 65%"是整体口号，分项实测是 33%／54%／63%。
- 按请求付费（如 Copilot）时，短回答**不省钱**——规则本身占约 1160 token。
- HTML 还没压缩器，个别测试反而差 9.9%。
- 会话级数据来自 2026 年 8 月旧引擎，结果因人而异。

## 06 一页纸总结

| 项目 | JuliusBrussee/caveman |
|---|---|
| 热度 | 10 万★ · 曾 Trending #1 |
| 本质 | 编码 agent 省 token 技能 |
| 实测 | 读少 33% / 钱少 54% / 响应少 63% |
| 支持 | 30+ agent |
| 协议 | Apache-2.0（免费 fork） |
| 适合谁 | 天天烧 token 的 agent 用户 |

## 09 / 以安批注（人工加工区）

- [ ] 补你实际跑 agent 的 token 痛点（哪个环节最烧钱）
- [ ] 核对 10 万星是否为实时数
- [ ] 去 AI 味：把"范式"改成你的表达
