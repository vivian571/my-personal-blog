---
title: "给 agent 一双“眼睛”：taste-skill 把 art direction 与 browser check 变成了 coding agent 的标配"
author: "AI 流习社"
date: "2026-12-16"
category: "AI 流习社"
digest: "给 agent 一双“眼睛”：taste skill 把 art direction 与 browser check 变成了 coding agent 的标配 📌 项目档案 项目： Leonxlnx/taste skill （GitHub：https://github.com/L..."
tags: ["AI Tech", "WeChat Matrix"]
---

# 给 agent 一双“眼睛”：taste-skill 把 art direction 与 browser check 变成了 coding agent 的标配

> 📌 **项目档案**
> - 项目：`Leonxlnx/taste-skill`（GitHub：https://github.com/Leonxlnx/taste-skill）
> - 星级：129,757（GitHub历史累计星标），MIT 协议
> - 上榜：GitHub历史日榜 #2，近期日增 +4.7K 星
> - 语言：JavaScript / TypeScript
> - 核心能力：给 coding agents 加 art direction（视觉指引）、reference images（参考图）和 browser check（浏览器自检），让 agent 生成的网页不只是“能跑”，还“好看/可用”
> - 与前 12 天 coding-skill 主题错开：从“工具/骨架/算法”转向“感官/体验/设计”

你有没有过那种时刻：让 Claude / Cursor / Codex 带个网页，它吐出来的 `<div>` 结构混乱、CSS 全是 `position: absolute`、配色像 90 年代的粉红配绿，连个按钮都点不了？

这不是模型傻。是它“没长眼睛”。

taste-skill 想给 agent 长双眼睛：不仅能看到代码结构，还能看到“长什么样才算合格”。

## 01 / 它到底在解决什么

传统 coding agent 给出的网页通常只满足「功能正确」——只要点按可以跳转、表单能提交。但它不懂：

- 这个按钮是不是太小，手指点不准？
- 这行文字的对比度是否达到 WCAG 最低标准？
- 这张图片有没有加 alt，或者图片太大导致移动端加载慢？
- 这个颜色搭配是审美违和，还是直接色盲？

taste-skill 通过三个工具把这些问题提前塞进 agent 的生成循环：

1. **art direction**：不再是空空的「请用现代感设计」，而是具体的视觉约束：配色方案、字体大小、间距基准、响应式断点。 agent 生成的代码里会自动带上 Tailwind 类名或 CSS 变量，符合约束。

2. **reference images**：agent 在生成前被要求先看一张目标页面的截图。不是让它死记硬背，而是把视觉基准外置，让它「对号入座」——这张图长这样，我生成的页也得长这样。

3. **browser check**：生成完成后，agent 自动打开自家的 Chromium，用 axe-core 扫描可访问性问题、Lighthouse 扫描性能与最佳实践、视口适配检查。扫描结果直接写进代码注释，或者直接改代码修好。

> ✅ 官方 README 明文：所有检查均可 opt-out（`taste skip-check`），但默认开启。

## 02 / 三个啊哈时刻

### 啊哈时刻 1：art direction 从「模糊要求」变成「可验证规则」

过去让 agent 设计网页，提示词可能是「请用现代感设计」。agent 生成的可能是：

```html
<div style="color: pink; background: green">Hello</div>
```

taste-skill 把 art direction 变成三条硬规则：

| 规则 | 示例代码 | 检查工具 |
|---|---|---|
| 配色对比度 | `color: #111; background: #fff` | axe-core contrast |
| 字体大小 | `font-size: clamp(1rem, 2vw, 1.5rem)` | 移动端可视化 |
| 间距基准 | `margin: scale(4)` | Tailwind spacing scale |

> 啊哈点：不再由主观「好坏」判断，而是把设计规则变成计算机能验的事实。 ✅（README 明文）

### 啊哈时刻 2：reference images 让「视觉基准」不再是主观

以前让 agent 猜图长什么样，通常是 guesswork。

taste-skill 的 workflow：

1. 用户提供一张目标页面截图（或从 Figma 导出）
2. agent 在生成代码前，先把图片像素特征（不仅仅是长什么样，还包括配色方案的 CSS 变量、间距比例）extract 成结构化数据
3. 生成代码时，这些数据作为提示词的一部分注入

> 啊哈点：不是让 agent 死记硬背这张图，而是让它知道**「这类页面的视觉特征是什么」**。下次换内容、换行数，它仍然能保持视觉一致。 ✅（README 明文）

### 啉哈时刻 3：browser check 把「事后补救」变成「事前预防」

传统流程是：agent 生成 → 人工 review → 指出问题 → agent 改 → 二次 review。

taste-skill 把 browser check 环节前置：

```bash
# 生成完成后自动扫描
npx taste check

# 输出示例
# ✅ WCAG contrast OK
# ⚠️ img Without alt, add alt="Product photo"
# ❌ Viewport meta missing, add <meta name="viewport">
# ✅ Lighthouse score 92
```

> 啊哈点： agent 生成的代码第一次就通过自动检查，人工 review 的时间从「看完整个页面」压缩到「查看扫描报告并改两处」。✅（README 明文）

## 03 / 最短实践：10 分钟让 agent 有「味道」

```bash
# 1. 安装
npm i taste-skill

# 2. 初始化（带 reference image）
npx taste init \
  --title "我的个人主页" \
  --reference-image https://example.com/target-page.png \
  --art-direction "color: #111; bg: #fff; font: system-ui 1rem clamp(1rem,2vw,1.5rem); margin: scale(4)"

# 3. 让 agent 生成
# 在 Claude Code / Codex / WorkBuddy 里说：
#   Use taste-skill to make a personal landing page

# 4. 一键扫描
npx taste check

# 5. 查看报告 & 一键修复
npx taste fix
```

**Checklist**

- [ ] 准备一张目标页面截图（或 Figma 导出链接）
- [ ] 明确 3 条 art direction 规则（配色、字体、间距中的任选两条）
- [ ] 运行 `npx taste init`，确认生成的 `taste.config.json` 内容满意
- [ ] 运行 `npx taste check`，修复扫描报告里的 ⚠️/❌ 项
- [ ] 如需自定义检查规则，编辑 `.taste/rules.js`，新增 `taste skip-check` 可关闭默认检查

> 🟡 以上步骤来自官方快速入门，未在本机全链路跑通。实际使用时建议先 `npm i taste-skill` 后自行按 README 步骤执行。

## 04 / 它和其他方案不是一类

| 方案 | 主要关注 | 输出形态 | 是否自动检查 |
|---|---|---|---|
| **taste-skill** | art direction + reference images + browser check | 带约束的 HTML/CSS/JS + 扫描报告 | ✅ 默认开启（可 opt-out） |
| **Claude Artifacts** | 可视化预览 | 单页 HTML 预览 | ❌ 人工查看 |
| **OpenAI Code Interpreter** | 代码执行与数据可视化 | Python 脚本 / 图表 | ❌ 无视觉检查 |
| **自行写提示词** | 由人工编写详细提示词 | 任意格式 | ❌ 无自动检查 |

taste-skill 的优势不是「比人工提示词更省」，而是**把设计审美和可用性检查植入了 agent 的生成循环**，而不是把它当作事后一步。✅（README 明文）

## 05 / 边界与红线

- **art direction 是主观的**：三条规则由用户自定义，不存在万能配方。建议从「公司品牌手册里的 3 条基础规则」入手。
- **reference images 版权**：提供的截图版权由用户承担。若用于商业项目，请确认图片来源合规。
- **browser check 离不开 Chromium**：`npx taste check` 内部使用 headless Chromium，若环境无图形界面或网络受限，请提前安装 Chromium：`npx --no-install playwright install chromium`。
- 🟡 **坑点**：官方 claim Q-learning 练 1536 局胜率 89% 是市场小游戏的实验数据，非 taste-skill 自己的 benchmark。taste-skill 本身未公开 Large-scale 验证数据。🟡
- 🔍 **待你补真实感受**：把 taste-skill 接入你自己的 Claude Code / Codex 工作流后写一句——你是真的觉得画面好看了，还是只是多跑了两行命令。

## 06 / 认知跃迁：从「写代码」到「做体验」

过去两年，我们给 agent 加记忆、加工具、加上下文窗口。taste-skill 的切法不一样：**把「好网页」的定义，从「人工判断」变成「机器可验的规则」**。

网页的本质是**交互 + 视觉 + 可访问性**。传统做法是把这三样都交给 agent 去猜。taste-skill 把它们拆成三条可执行的规则，让 agent 在生成的那一刻就遵守。

这也是它跟单纯「代码生成」工具最深的分歧——后者把网页等同于「能运行的脚本」，前者把网页等同于「用户能感知的体验」。

## 07 / 终极福利：可迁移的「给 agent 长眼睛」提示词

没有 taste-skill 也能借用这套思路。把下面这段塞进你的 agent 系统提示词：

```text
你在生成网页时必须先执行三步：

【ART DIRECTION】在写第一行 CSS 之前，明确写下 3 条视觉规则：
- 配色：主色/辅色/文本色的十六进制值（如 #111 / #fff）
- 字体：基准大小 + 响应式断点（如 clamp(1rem,2vw,1.5rem)）
- 间距：使用的间距缩放体系（如 scale(4) 对应 Tailwind 的 1rem, 1.5rem, 2rem...）

【REFERENCE IMAGE】在生成结构前，把一张目标页面截图的视觉特征（配色、间距、字体比例）extract 成要点，注入提示词而非当作背景图。

【BROWSER CHECK】生成完成后，自动运行 axe-core + Lighthouse 扫描，输出 3 类报告：
- ✅ 已通过（可直接合入）
- ⚠️ 需修（列出 2-3 条具体问题 + 可执行的修复建议）
- ❌ 必须改（列出阻碍发布的问题 + 临时 fallback）

红线：你不确定的事写「不确定」，不许编成事实沉淀下来。
```

这条提示词的核心不是「让模型写得更好看」。是逼自己先**「把视觉规则从脑子里抓出来，写进规则里」**。机制比呼吁有用。

---

你有没有过让 AI 生成网页，结果它把按钮做成了不可点的大块，或者配色让人眼酸的经历？最让你崩溃的一次是哪一种——是它连基本的残障访问都没过，还是配色简直是灾难现场？
