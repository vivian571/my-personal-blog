import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, MessageSquarePlus, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "留言板 | 以安为心，以序为心",
  description: "欢迎留下你的足迹。",
};

const SAMPLE_MESSAGES = [
  {
    author: "shanghai_walker",
    time: "今天",
    body: "路过，网站的设计很有质感！🚀",
  },
  {
    author: "code_poet",
    time: "昨天",
    body: "文字和代码的结合，很有意思。期待更多更新。",
  },
  {
    author: "coffee_lover",
    time: "3 天前",
    body: "早安！☕️ 又是充满活力的一天。",
  },
];

export default function GuestbookPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-10 py-4 animate-fade-in">
      <header className="space-y-4 border-b border-[var(--border)] pb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors"
        >
          <ArrowLeft size={14} /> 返回首页
        </Link>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--gold-accent)]/15 border border-[var(--gold-accent)]/30 text-[var(--gold-accent)] flex items-center justify-center">
            <MessageSquarePlus size={24} />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-[var(--text-primary)]">留言板</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              欢迎留下你的足迹，无论是建议、感悟还是简单问候。
            </p>
          </div>
        </div>
      </header>

      <div className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--gold-accent)]">
            <Sparkles size={12} /> Guestbook Node
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            实时互动留言墙将在接入云端数据库后全面开放，当前可先登录体验完整账号系统。
          </p>
        </div>
        <Link
          href="/login"
          className="px-5 py-2.5 rounded-2xl bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] text-xs font-black hover:opacity-90 transition-opacity shrink-0"
        >
          登录账号
        </Link>
      </div>

      <div className="space-y-4">
        {SAMPLE_MESSAGES.map((msg) => (
          <div
            key={msg.author}
            className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] space-y-2.5 shadow-paper-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-[var(--text-primary)]">{msg.author}</span>
              <span className="text-[11px] font-medium text-[var(--text-secondary)]/60">{msg.time}</span>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{msg.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
