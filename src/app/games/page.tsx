"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MagpieAiPanel } from "@/components/MagpieAiPanel";
import { ArrowLeft, Gamepad2, Sparkles, Play, Copy, Check, X, ExternalLink, Flame, SlidersHorizontal, Heart, QrCode } from "lucide-react";

interface GameItem {
  id: string;
  title: string;
  badgeTitle: string;
  category: string;
  categoryTag: string;
  author: string;
  authorTag: string;
  gradient: string;
  playUrl?: string;
  douyinTaskId?: string;
  douyinQr?: string;
  douyinToken: string;
  summary: string;
  featured?: boolean;
  statusText: string;
}

const CATEGORIES = ["全部", "手作解压", "知识益智", "策略经营", "手速反应"];

const GAMES: GameItem[] = [
  {
    id: "milktea-stack",
    title: "30 秒奶茶叠叠乐，你能叠几层？",
    badgeTitle: "奶茶叠叠乐 · 隐藏款挑战",
    category: "手作解压",
    categoryTag: "手作解压 · 手速对齐",
    author: "以安序工坊",
    authorTag: "抖音小站",
    gradient: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #a1c4fd 100%)",
    playUrl: "/games/milktea-stack/adapters/web/index.html",
    douyinTaskId: "7723897604761258771",
    douyinQr: "/games/qrcode/milktea_douyin_qr.png",
    douyinToken: "#抖音小站 30秒奶茶叠叠乐，你能叠几层？上抖音搜话题 #抖音小站 挑战隐藏款茶饮大师！",
    summary: "单指落下配料层，精准对齐触发 PERFECT 金圈连击，连续 3 次自动加宽回血，最后 10 秒双倍加单！",
    featured: true,
    statusText: "网页已可玩 · 抖音已投稿"
  },
  {
    id: "grammar-whack",
    title: "60 秒语法打地鼠，你能得几分？",
    badgeTitle: "语法打地鼠 · 反应力极限",
    category: "知识益智",
    categoryTag: "知识益智 · 动脑挑战",
    author: "以安序工坊",
    authorTag: "抖音小站",
    gradient: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
    playUrl: "/games/grammar-whack/index.html",
    douyinTaskId: "7723503533525502720",
    douyinQr: "/games/qrcode/grammar_douyin_qr.png",
    douyinToken: "#抖音小站 60秒语法打地鼠，你能得几分？上抖音搜话题 #抖音小站 测测你的语感反应！",
    summary: "60 秒限时语感连击，错位词精准反弹，纯本地零等待计分机制。",
    statusText: "网页已可玩 · 抖音已投稿"
  },
  {
    id: "vault-printer",
    title: "守过30波算你赢！金库与印钞机",
    badgeTitle: "金库与印钞机 · 双秤调度",
    category: "策略经营",
    categoryTag: "策略经营 · 资产博弈",
    author: "AGY Studio",
    authorTag: "开发中原型",
    gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    playUrl: "/games/vault-printer/index.html",
    douyinToken: "#抖音小站 #金库与印钞机 策略资产调度原型正在打磨中，敬请期待！",
    summary: "双秤调度机制：平衡金本位与信用货币，化解 30 波流动性枯竭与恶性通胀。",
    statusText: "网页已可玩 · 原型试玩"
  },
  {
    id: "random-picker",
    title: "一秒点名不纠结：课堂随机点名器",
    badgeTitle: "随机点名器 · 效率利器",
    category: "手速反应",
    categoryTag: "轻工具 · 随机转盘",
    author: "以安小工具",
    authorTag: "小红书小工具",
    gradient: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
    playUrl: "/games/random-picker/index.html",
    douyinToken: "#小工具 纯本地轻量点名器，开箱即用免安装免登录。",
    summary: "纯本地课堂随机抽选工具，专为教师与主持人设计的高帧率转盘。",
    statusText: "网页已可玩 · 小红书工具"
  },
  {
    id: "salary-guard",
    title: "30 秒薪水保卫战",
    badgeTitle: "薪水保卫战 · 年底攒钱",
    category: "手速反应",
    categoryTag: "手速反应 · 攒钱解压",
    author: "以安序工坊",
    authorTag: "痛点新游",
    gradient: "linear-gradient(135deg, #312e81 0%, #ec4899 100%)",
    playUrl: "/games/salary-guard/index.html",
    douyinToken: "#抖音小站 30秒薪水保卫战，你能守住多少年终奖？",
    summary: "左右拖动钱包接住年终奖/退税，躲开自动续费与满减剁手陷阱。",
    statusText: "网页已可玩 · 痛点原型"
  },
  {
    id: "ai-lie-detector",
    title: "60 秒 AI 鉴谎官",
    badgeTitle: "AI 鉴谎官 · 识破幻觉",
    category: "知识益智",
    categoryTag: "知识益智 · Prompt 排雷",
    author: "以安序工坊",
    authorTag: "AI 竞赛候选",
    gradient: "linear-gradient(135deg, #4338ca 0%, #06b6d4 100%)",
    playUrl: "/games/ai-lie-detector/index.html",
    douyinToken: "#抖音小站 #B站Toy 60秒AI鉴谎官，你能识破几句大模型幻觉？",
    summary: "快速分辨大模型回答里的真实知识与一本正经的胡说八道。",
    statusText: "网页已可玩 · AI 原型"
  },
  {
    id: "quick-choice",
    title: "30 秒直觉快选",
    badgeTitle: "直觉快选 · 告别纠结",
    category: "手作解压",
    categoryTag: "轻工具 · 选择困难症",
    author: "以安序工坊",
    authorTag: "痛点新游",
    gradient: "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)",
    playUrl: "/games/quick-choice/index.html",
    douyinToken: "#小工具 30秒直觉快选，午饭/周末/买不买一秒搞定！",
    summary: "30 秒极速滑卡二选一，专治午饭吃什么、周末去哪和剁手纠结。",
    statusText: "网页已可玩 · 痛点原型"
  },
  {
    id: "cyber-muyu",
    title: "30 秒赛博木鱼",
    badgeTitle: "赛博木鱼 · 焦虑减一",
    category: "手作解压",
    categoryTag: "手作解压 · 情绪舒缓",
    author: "以安序工坊",
    authorTag: "痛点新游",
    gradient: "linear-gradient(135deg, #1e1b4b 0%, #b45309 100%)",
    playUrl: "/games/cyber-muyu/index.html",
    douyinToken: "#抖音小站 赛博木鱼：轻敲一下，焦虑减一，功德加一！",
    summary: "纯解压物理敲击反馈与清脆木鱼音效，随时随地缓解职场内耗。",
    statusText: "网页已可玩 · 解压原型"
  },
  {
    id: "prompt-roulette",
    title: "30 秒 Prompt 盲盒抽卡",
    badgeTitle: "Prompt 盲盒 · 灵感炼金",
    category: "知识益智",
    categoryTag: "知识益智 · AI 咒语",
    author: "以安序工坊",
    authorTag: "痛点新游",
    gradient: "linear-gradient(135deg, #312e81 0%, #701a75 100%)",
    playUrl: "/games/prompt-roulette/index.html",
    douyinToken: "#抖音小站 30秒Prompt盲盒抽卡，一键解锁神级AI调优咒语！",
    summary: "汇集全网最强分布式架构、论文脱水与副业SaaS生成咒语，一键盲盒抽取。",
    statusText: "网页已可玩 · 灵感原型"
  },
  {
    id: "deadline-escape",
    title: "30 秒 DD占线逃生",
    badgeTitle: "DD占线逃生 · 极限躲避",
    category: "手速反应",
    categoryTag: "手速反应 · 职场解压",
    author: "以安序工坊",
    authorTag: "痛点新游",
    gradient: "linear-gradient(135deg, #7f1d1d 0%, #450a0a 100%)",
    playUrl: "/games/deadline-escape/index.html",
    douyinToken: "#抖音小站 30秒DD占线逃生：疯狂躲避老板催稿与紧急Bug轰炸！",
    summary: "单指灵巧走位，在 30 秒内疯狂躲避催稿弹幕与突发 Bug 轰炸。",
    statusText: "网页已可玩 · 反应原型"
  },
  {
    id: "bug-squasher",
    title: "30 秒 Bug 终结者",
    badgeTitle: "Bug 终结者 · 极速Debug",
    category: "手速反应",
    categoryTag: "手速反应 · 程序员解压",
    author: "以安序工坊",
    authorTag: "痛点新游",
    gradient: "linear-gradient(135deg, #18181b 0%, #27272a 100%)",
    playUrl: "/games/bug-squasher/index.html",
    douyinToken: "#抖音小站 30秒Bug终结者：发现线上报错，点击红框迅速修复！",
    summary: "30 秒内精准点击消灭跳出来的线上 Bug，体验爽快高频 Debug 节奏。",
    statusText: "网页已可玩 · 手速原型"
  },
  {
    id: "power-wash",
    title: "30 秒清洁解压：屏幕擦擦乐",
    badgeTitle: "清洁解压 · 冲就完事",
    category: "手作解压",
    categoryTag: "手作解压 · 强迫症福音",
    author: "以安序工坊",
    authorTag: "象限爆款",
    gradient: "linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)",
    playUrl: "/games/power-wash/index.html",
    douyinToken: "#抖音小站 30秒清洁解压：脏得越狠，洗得越爽！",
    summary: "单指划水冲刷污渍，揭开闪亮极光底板，专治强迫症与视觉疲劳。",
    statusText: "网页已可玩 · 象限新品"
  },
  {
    id: "chill-fishing",
    title: "30 秒休闲钓鱼：绝不空军",
    badgeTitle: "休闲钓鱼 · 钓鱼佬日常",
    category: "手速反应",
    categoryTag: "休闲治愈 · 反应收杆",
    author: "以安序工坊",
    authorTag: "象限爆款",
    gradient: "linear-gradient(135deg, #38bdf8 0%, #0369a1 100%)",
    playUrl: "/games/chill-fishing/index.html",
    douyinToken: "#抖音小站 30秒休闲钓鱼：鱼没上钩我先上头！",
    summary: "抛竿等感叹号狂点收杆，把摸鱼达人、河豚老板和黄金锦鲤收入囊中。",
    statusText: "网页已可玩 · 象限新品"
  },
  {
    id: "bag-pack",
    title: "30 秒背包整理：再塞一件就起飞",
    badgeTitle: "背包整理 · 强迫症收纳",
    category: "策略经营",
    categoryTag: "策略整理 · 满格清盘",
    author: "以安序工坊",
    authorTag: "象限爆款",
    gradient: "linear-gradient(135deg, #78350f 0%, #f59e0b 100%)",
    playUrl: "/games/bag-pack/index.html",
    douyinToken: "#抖音小站 30秒背包整理：再塞一件就起飞！",
    summary: "30 秒内把短剑、药水、宝石塞满 4×4 背包，满格自动清盘加 200 战力！",
    statusText: "网页已可玩 · 象限新品"
  },
  {
    id: "dice-dungeon",
    title: "30 秒骰子地牢：拼一把大的",
    badgeTitle: "骰子地牢 · 肉鸽构筑",
    category: "策略经营",
    categoryTag: "策略肉鸽 · 运气博弈",
    author: "以安序工坊",
    authorTag: "象限爆款",
    gradient: "linear-gradient(135deg, #3b0764 0%, #a855f7 100%)",
    playUrl: "/games/dice-dungeon/index.html",
    douyinToken: "#抖音小站 30秒骰子地牢：这一掷，看看你能闯到第几层！",
    summary: "掷出双骰拼点数，点数达标即秒杀守卫闯下一层，30 秒肉鸽爽感。",
    statusText: "网页已可玩 · 象限新品"
  },
  {
    id: "color-mix",
    title: "颜色强迫症：一滴就够",
    badgeTitle: "颜色强迫症 · 94%还原",
    category: "手作解压",
    categoryTag: "审美调色 · 极简美学",
    author: "以安序工坊",
    authorTag: "Top1 推荐",
    gradient: "linear-gradient(135deg, #a1c4fd 0%, #fbc2eb 100%)",
    playUrl: "/games/color-mix/index.html",
    douyinToken: "#抖音小站 颜色强迫症：你能用最少滴数调出莫兰迪与极光色吗？",
    summary: "点选红黄蓝黑白颜料滴入调色盘，30 秒内调出 94% 以上相似度！",
    statusText: "网页已可玩 · Top1原型"
  },
  {
    id: "pour-cup",
    title: "水杯倒满不溢出",
    badgeTitle: "水杯倒满 · 极限刹停",
    category: "手速反应",
    categoryTag: "物理手感 · 强迫症",
    author: "以安序工坊",
    authorTag: "Top2 推荐",
    gradient: "linear-gradient(135deg, #38bdf8 0%, #1d4ed8 100%)",
    playUrl: "/games/pour-cup/index.html",
    douyinToken: "#抖音小站 水杯倒满不溢出：按住放水、松手卡住金色满杯线！",
    summary: "长按放水松手有水流惯性，挑战在异形杯里稳稳停在金色满杯区。",
    statusText: "网页已可玩 · Top2原型"
  },
  {
    id: "ai-spot-bug",
    title: "一秒找茬：AI 穿帮了",
    badgeTitle: "AI 穿帮找茬 · 火眼金睛",
    category: "知识益智",
    categoryTag: "热梗找茬 · 30秒挑战",
    author: "以安序工坊",
    authorTag: "Top3 推荐",
    gradient: "linear-gradient(135deg, #f43f5e 0%, #6366f1 100%)",
    playUrl: "/games/ai-spot-bug/index.html",
    douyinToken: "#抖音小站 一秒找茬AI穿帮了：30秒抓出六根手指与逆光影子！",
    summary: "30 秒内从 AI 生图场景里火眼金睛抓出 3 处违背常识的荒诞穿帮。",
    statusText: "网页已可玩 · Top3原型"
  },
  {
    id: "vibe-fortune",
    title: "30 秒赛博运势盲盒",
    badgeTitle: "赛博运势 · Vibe Coding",
    category: "手作解压",
    categoryTag: "手作解压 · 每日上上签",
    author: "以安序工坊",
    authorTag: "痛点新游",
    gradient: "linear-gradient(135deg, #4c1d95 0%, #0f172a 100%)",
    playUrl: "/games/vibe-fortune/index.html",
    douyinToken: "#抖音小站 30秒赛博运势：测一测你今天的AI编程与副业爆发指数！",
    summary: "一键摇一摇测今日 AI 编程运势，收获全栈觉醒与 Agent 附体上上签。",
    statusText: "网页已可玩 · 运势原型"
  }
];

export default function GamesHubPage() {
  const [activeCategory, setActiveCategory] = useState("全部");
  const [playingGame, setPlayingGame] = useState<GameItem | null>(null);
  const [qrGame, setQrGame] = useState<GameItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  const filteredGames = GAMES.filter((g) => activeCategory === "全部" || g.category === activeCategory);
  const featuredGame = GAMES.find((g) => g.featured) || GAMES[0];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const inp = document.createElement("input");
      inp.value = text;
      document.body.appendChild(inp);
      inp.select();
      document.execCommand("copy");
      document.body.removeChild(inp);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleLike = (id: string) => {
    setLikedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-10 py-2 animate-fade-in pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-rose-500 to-indigo-500 text-white flex items-center justify-center shadow-lg">
            <Gamepad2 size={24} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-[var(--text-primary)] flex items-center gap-2">
              小站游戏馆
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[var(--gold-accent)]/15 text-[var(--gold-accent)]">
                DOUBRIDGE HUB
              </span>
            </h1>
            <p className="text-xs text-[var(--text-secondary)]/75 mt-0.5">
              基于“3秒看懂 · 30秒一局 · 单手微操作”标准的轻量互动矩阵
            </p>
          </div>
        </div>
        <Link href="/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl glass-card text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors">
          <ArrowLeft size={14} /> 返回主站
        </Link>
      </div>

      {featuredGame && (
        <div className="relative rounded-[2.5rem] overflow-hidden glass-card shadow-2xl group">
          <div className="absolute inset-0 opacity-45 dark:opacity-30 pointer-events-none transition-transform duration-1000 group-hover:scale-105" style={{ background: featuredGame.gradient }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] via-[var(--background)]/60 to-transparent" />
          <div className="relative p-8 md:p-12 flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 z-10">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-amber-300 border border-amber-300/30 text-[10px] font-black uppercase tracking-widest">
                <Flame size={12} className="animate-pulse text-amber-400" /> 编辑精选 · 主推作品
              </div>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight text-[var(--text-primary)] leading-tight">
                {featuredGame.badgeTitle}
              </h2>
              <p className="text-sm md:text-base text-[var(--text-secondary)] leading-relaxed">
                {featuredGame.summary}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {featuredGame.playUrl && (
                  <button type="button" onClick={() => setPlayingGame(featuredGame)} className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--text-primary)] text-[var(--background)] font-black text-xs hover:scale-105 transition-all shadow-xl">
                    <Play size={15} fill="currentColor" /> 立即网页试玩
                  </button>
                )}
                {featuredGame.douyinQr && (
                  <button type="button" onClick={() => setQrGame(featuredGame)} className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl glass-card font-black text-xs text-[var(--text-primary)] hover:border-[var(--gold-accent)] transition-all">
                    <QrCode size={15} className="text-[var(--gold-accent)]" /> 抖音真机预览
                  </button>
                )}
                <button type="button" onClick={() => handleCopy(featuredGame.id, featuredGame.douyinToken)} className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl glass-card font-bold text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
                  {copiedId === featuredGame.id ? <><Check size={14} className="text-emerald-400" /> 口令已复制</> : <><Copy size={14} /> 复制口令</>}
                </button>
              </div>
            </div>
            <div className="hidden md:flex flex-col items-end gap-2 text-right">
              <span className="text-xs font-mono font-bold text-[var(--gold-accent)] uppercase tracking-widest">
                STATUS: {featuredGame.statusText}
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]/60 font-medium">
                抖音小站任务 ID: {featuredGame.douyinTaskId || "---"}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-2xl text-xs font-black transition-all ${
                activeCategory === cat
                  ? "bg-[var(--text-primary)] text-[var(--background)] shadow-md"
                  : "glass-card text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--gold-accent)]/40"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-card text-[11px] font-bold text-[var(--text-secondary)]/70">
          <SlidersHorizontal size={13} /> 共 {filteredGames.length} 款作品
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredGames.map((game) => {
          const isLiked = likedMap[game.id];
          return (
            <div key={game.id} className="group rounded-[2rem] glass-card overflow-hidden flex flex-col justify-between hover:border-[var(--gold-accent)]/60 transition-all duration-300 shadow-paper-sm hover:-translate-y-1">
              <div
                className="relative h-48 flex items-center justify-center p-6 text-center overflow-hidden cursor-pointer"
                style={{ background: game.gradient }}
                onClick={() => (game.playUrl ? setPlayingGame(game) : setQrGame(game))}
              >
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-colors" />
                <div className="absolute top-3.5 left-3.5 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-white text-[10px] font-bold">
                  {game.categoryTag}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLikedMap((prev) => ({ ...prev, [game.id]: !prev[game.id] }));
                  }}
                  className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white/80 hover:text-rose-400 transition-colors"
                >
                  <Heart size={14} fill={isLiked ? "#f43f5e" : "none"} className={isLiked ? "text-rose-500" : ""} />
                </button>
                <div className="relative z-10 space-y-2">
                  <h3 className="text-xl font-black text-white drop-shadow-md leading-tight">{game.title}</h3>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-slate-900 text-[11px] font-black shadow-lg opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                    <Play size={11} fill="currentColor" />
                    {game.playUrl ? "网页试玩" : "查看详情"}
                  </div>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]/60 font-medium">
                    <span>{game.author}</span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--background)] border border-[var(--border)] text-[10px] font-bold">
                      {game.authorTag}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]/80 leading-relaxed line-clamp-2">{game.summary}</p>
                </div>

                <div className="pt-3 border-t border-[var(--border)]/70 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(game.id, game.douyinToken)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--background)]/75 border border-[var(--border)] text-[11px] font-bold text-[var(--text-primary)] hover:border-[var(--gold-accent)] transition-all"
                  >
                    {copiedId === game.id ? <><Check size={12} className="text-emerald-400" /> 已复制口令</> : <><Copy size={12} /> 复制口令</>}
                  </button>
                  {game.douyinQr && (
                    <button type="button" onClick={() => setQrGame(game)} title="打开抖音真机预览码" className="p-2 rounded-xl bg-[var(--background)]/75 border border-[var(--border)] text-[var(--gold-accent)] hover:border-[var(--gold-accent)] transition-colors">
                      <QrCode size={15} />
                    </button>
                  )}
                  {game.playUrl && (
                    <button type="button" onClick={() => setPlayingGame(game)} title="在网页内单手试玩" className="p-2 rounded-xl bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] hover:opacity-90 transition-opacity">
                      <Play size={15} fill="currentColor" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <MagpieAiPanel />

      {playingGame && playingGame.playUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="relative w-full max-w-[420px] rounded-[2.5rem] glass-card p-3 shadow-2xl flex flex-col items-center">
            <div className="w-full flex items-center justify-between px-3 py-2 border-b border-[var(--border)]/60 mb-2">
              <span className="text-xs font-black text-[var(--text-primary)] truncate">{playingGame.title}</span>
              <button type="button" onClick={() => setPlayingGame(null)} className="p-1.5 rounded-full hover:bg-[var(--text-secondary)]/15 text-[var(--text-secondary)]">
                <X size={18} />
              </button>
            </div>
            <div className="w-full h-[760px] max-h-[82vh] rounded-[2rem] overflow-hidden bg-[#fffaf3] border border-[var(--border)]">
              <iframe src={playingGame.playUrl} title={playingGame.title} className="w-full h-full border-0" />
            </div>
            <div className="w-full flex items-center justify-between px-4 pt-3 text-[11px] text-[var(--text-secondary)]">
              <span>单手轻点屏幕即可游玩</span>
              <a href={playingGame.playUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-[var(--gold-accent)] hover:underline">
                全屏独立窗口 <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      )}

      {qrGame && qrGame.douyinQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="relative w-full max-w-sm rounded-[2rem] glass-card p-6 shadow-2xl space-y-5 text-center">
            <button type="button" onClick={() => setQrGame(null)} className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[var(--text-secondary)]/15 text-[var(--text-secondary)]">
              <X size={18} />
            </button>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold-accent)]/15 text-[var(--gold-accent)] text-[10px] font-black uppercase tracking-widest mx-auto">
              <QrCode size={12} /> 抖音小站真机扫码
            </div>
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)]">{qrGame.title}</h3>
              <p className="text-xs text-[var(--text-secondary)]/70 mt-1">抖音 App 扫描下方二维码，在长图文中直接体验此版本</p>
            </div>
            <div className="p-4 rounded-2xl bg-white mx-auto w-fit shadow-md">
              <img src={qrGame.douyinQr} alt="抖音预览二维码" className="w-48 h-48 object-contain" />
            </div>
            <div className="p-3 rounded-xl bg-[var(--background)]/80 border border-[var(--border)] text-left text-[11px] text-[var(--text-secondary)]/75 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">💡 体验提示：</p>
              <p>1. 请使用抖音 41.1.5 或更高版本扫描</p>
              <p>2. 任务 ID: <span className="font-mono font-bold">{qrGame.douyinTaskId}</span></p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(qrGame.id, qrGame.douyinToken)}
              className="w-full py-2.5 rounded-xl bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] text-xs font-black shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
            >
              {copiedId === qrGame.id ? <><Check size={14} /> 口令已复制！</> : <><Copy size={14} /> 复制口令</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
