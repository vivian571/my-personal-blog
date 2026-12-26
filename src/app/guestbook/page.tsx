import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, MessageSquarePlus } from "lucide-react";
import { GuestbookClient } from "@/components/GuestbookClient";

export const metadata: Metadata = {
    title: "留言板 | 以安为心，以序为行",
    description: "欢迎留下你的足迹。",
};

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
                        <p className="text-sm text-[var(--text-secondary)] mt-0.5">欢迎留下你的足迹，无论是建议、感悟还是简单问候。</p>
                    </div>
                </div>
            </header>

            <GuestbookClient />
        </div>
    );
}
