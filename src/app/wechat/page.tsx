import Link from "next/link";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { ArrowRight, MessageCircle, Sparkles, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

import { CHANNEL_META } from "@/lib/wechat";

export default function WeChatMatrixPage() {
    const wechatDir = path.join(process.cwd(), "content", "wechat");
    const channelDirs = fs.existsSync(wechatDir)
        ? fs.readdirSync(wechatDir).filter((name) => fs.statSync(path.join(wechatDir, name)).isDirectory())
        : [];

    const channels = channelDirs.map((id) => {
        const dirPath = path.join(wechatDir, id);
        const files = fs.readdirSync(dirPath).filter((f) => f.endsWith(".md"));
        const articles = files
            .map((file) => {
                const fp = path.join(dirPath, file);
                const stat = fs.statSync(fp);
                const { data } = matter(fs.readFileSync(fp, "utf8"));
                const d = data.date ? new Date(data.date).getTime() : stat.mtimeMs;
                return {
                    title: (data.title as string) || file.replace(/\.md$/, ""),
                    slug: `wechat/${id}/${file.replace(/\.md$/, "")}`,
                    ts: Number.isNaN(d) ? stat.mtimeMs : d,
                };
            })
            .sort((a, b) => b.ts - a.ts);

        const meta = CHANNEL_META[id] || { name: id, tag: "Column", desc: "精选专栏归档内容。" };
        return {
            id,
            ...meta,
            count: articles.length,
            latest: articles.slice(0, 2),
        };
    });

    const totalArticles = channels.reduce((sum, c) => sum + c.count, 0);

    return (
        <div className="space-y-14 py-6 animate-fade-in">
            <header className="space-y-4 border-b border-[var(--border)] pb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold-accent)]/10 border border-[var(--gold-accent)]/20 text-[var(--gold-accent)] text-[10px] font-black uppercase tracking-[0.2em]">
                    <Sparkles size={12} /> Media Matrix
                </div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[var(--text-primary)]">
                    媒体矩阵专栏
                </h1>
                <p className="text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                    汇集 <span className="text-[var(--gold-accent)] font-bold">{channels.length}</span> 个主题专栏、共{" "}
                    <span className="text-[var(--gold-accent)] font-bold">{totalArticles}</span> 篇精选文章，覆盖 AI Agent、开源架构、Prompt 工程与数字生活。
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {channels.map((ch) => (
                    <div
                        key={ch.id}
                        className="group p-7 rounded-3xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--gold-accent)]/50 transition-all shadow-paper-sm flex flex-col justify-between gap-6"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-2xl bg-[var(--gold-accent)]/10 text-[var(--gold-accent)] flex items-center justify-center">
                                        <MessageCircle size={20} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black text-[var(--text-primary)] group-hover:text-[var(--gold-accent)] transition-colors">
                                            {ch.name}
                                        </h2>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]/60">
                                            {ch.tag}
                                        </span>
                                    </div>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-[var(--background)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]">
                                    {ch.count} 篇
                                </span>
                            </div>

                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                {ch.desc}
                            </p>

                            {ch.latest.length > 0 && (
                                <div className="pt-3 border-t border-[var(--border)] space-y-2">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]/50">
                                        最新收录
                                    </p>
                                    {ch.latest.map((art) => (
                                        <Link
                                            key={art.slug}
                                            href={`/posts/${art.slug}`}
                                            className="flex items-start gap-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors line-clamp-1"
                                        >
                                            <FileText size={13} className="shrink-0 mt-0.5 text-[var(--gold-accent)]/70" />
                                            <span className="truncate">{art.title}</span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        <Link
                            href={`/wechat/${ch.id}`}
                            className="inline-flex items-center justify-between px-5 py-3 rounded-2xl bg-[var(--background)] border border-[var(--border)] text-xs font-black text-[var(--text-primary)] group-hover:bg-[var(--gold-accent)] group-hover:text-[var(--gold-accent-fg)] group-hover:border-[var(--gold-accent)] transition-all"
                        >
                            <span>进入专栏列表</span>
                            <ArrowRight size={15} />
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
