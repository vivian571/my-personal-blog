import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Gamepad2, ExternalLink, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "互动工坊 | 以安为心，以序为行",
  description: "30 秒轻量 AI 小游戏与互动原型展厅。",
};

export default function GamesPage() {
  return (
    <div className="space-y-10 py-4 animate-fade-in">
      <header className="space-y-4 border-b border-[var(--border)] pb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors"
        >
          <ArrowLeft size={14} /> 返回首页
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[var(--gold-accent)]/15 border border-[var(--gold-accent)]/30 text-[var(--gold-accent)] flex items-center justify-center">
              <Gamepad2 size={24} />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight text-[var(--text-primary)]">互动工坊</h1>
              <p className="text-sm text-[var(--text-secondary)] mt-0.5">3 秒看懂 · 10 秒上手 · 单手 30 秒一局的轻量小游戏展厅</p>
            </div>
          </div>
          <a
            href="/games/milktea-stack/adapters/web/index.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl glass-card text-xs font-black text-[var(--text-primary)] hover:border-[var(--gold-accent)] hover:text-[var(--gold-accent)] transition-colors"
          >
            全屏试玩 <ExternalLink size={14} />
          </a>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-[402px] h-[720px] rounded-[2rem] overflow-hidden glass-card p-1.5 shadow-2xl">
            <iframe
              src="/games/milktea-stack/adapters/web/index.html"
              title="奶茶叠叠乐"
              className="w-full h-full rounded-[1.6rem] border-0 bg-[#fffaf3]"
            />
          </div>
        </div>
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-3xl glass-card space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--gold-accent)]/10 text-[var(--gold-accent)] text-[10px] font-black uppercase tracking-widest">
              <Sparkles size={11} /> No.01 · 通用核心原型
            </div>
            <h2 className="text-2xl font-black text-[var(--text-primary)]">🧋 奶茶叠叠乐</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              轻点屏幕或按空格键落下配料层（芝士奶盖、厚芋泥、宇治抹茶、草莓脆、黑糖波霸、焦糖布丁）。精准对齐触发 PERFECT 金圈连击，连续 3 次自动加宽回血，最后 10 秒开启双倍冲刺！
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-2xl bg-[var(--background)]/65 border border-[var(--border)]">
                <span className="text-[10px] text-[var(--text-secondary)]/60 font-bold uppercase">单局时长</span>
                <p className="font-black text-[var(--text-primary)] mt-0.5">30 秒</p>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--background)]/65 border border-[var(--border)]">
                <span className="text-[10px] text-[var(--text-secondary)]/60 font-bold uppercase">架构模式</span>
                <p className="font-black text-[var(--text-primary)] mt-0.5">core + adapters</p>
              </div>
            </div>
          </div>
          <div className="p-6 rounded-3xl glass-card space-y-3">
            <h3 className="text-sm font-black text-[var(--text-primary)]">后续平台适配规划</h3>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              <li>✅ 独立站 Web 展厅（当前已可试玩）</li>
              <li>⏳ B站 Toy 外壳适配（只生成草稿）</li>
              <li>⏳ 抖音小站新版外壳适配（只生成草稿）</li>
            </ul>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-black text-[var(--text-primary)]">作品清单</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {[
            ["🧋 奶茶叠叠乐", "抖音小站已公开 · 本页可试玩"],
            ["🐹 语法地鼠", "抖音小站已公开 · 英语语法打地鼠"],
            ["🌍 地理知识点闯关", "抖音小站首发规划 · 答题自动判定"],
            ["🔢 有理数回溯闯关", "已上线闯关游戏 · 数学"],
            ["⚔️ 单词军团", "微信小游戏移植完成 · 待上架"],
            ["⚗️ 3D 元素周期表", "互动作品 · 化学"],
          ].map(([name, desc]) => (
            <div key={name} className="p-4 rounded-2xl glass-card">
              <p className="font-black text-[var(--text-primary)]">{name}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
