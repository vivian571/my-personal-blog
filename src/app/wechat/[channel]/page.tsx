import Link from "next/link";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock, MessageCircle } from "lucide-react";
import { CHANNEL_META } from "@/lib/wechat";

export const dynamic = "force-dynamic";

interface ArticleItem {
    title: string;
    digest: string;
    author: string;
    dateStr: string;
    ts: number;
    readMins: number;
    slug: string;
}

export default async function WeChatChannelPage({
    params,
}: {
    params: Promise<{ channel: string }>;
}) {
    const { channel } = await params;
    const channelDir = path.join(process.cwd(), "content", "wechat", channel);

    if (!fs.existsSync(channelDir) || !fs.statSync(channelDir).isDirectory()) {
        notFound();
    }

    const meta = CHANNEL_META[channel] || {
        name: channel,
        tag: "Column",
        desc: "专栏文章归档",
    };

    const files = fs.readdirSync(channelDir).filter((f) => f.endsWith(".md"));
    const seenTitles = new Set<string>();
    const articles: ArticleItem[] = [];

    for (const file of files) {
        const fp = path.join(channelDir, file);
        const stat = fs.statSync(fp);
        const raw = fs.readFileSync(fp, "utf8").replace(/^\uFEFF/, "");
        const { data, content } = matter(raw);
        const title = ((data.title as string) || file.replace(/\.md$/, "")).trim();

        if (seenTitles.has(title)) continue;
        seenTitles.add(title);

        const parsedDate = data.date ? new Date(data.date) : stat.mtime;
        const ts = Number.isNaN(parsedDate.getTime()) ? stat.mtimeMs : parsedDate.getTime();
        const plain = content.replace(/[#*`>\-\[\]!()]/g, " ").replace(/\s+/g, " ").trim();
        const digest = (data.digest as string) || plain.slice(0, 140) + (plain.length > 140 ? "..." : "");
        const readMins = Math.max(1, Math.round(plain.length / 400));

        articles.push({
            title,
            digest,
            author: (data.author as string) || meta.name,
            dateStr: new Date(ts).toLocaleDateString("zh-CN"),
            ts,
            readMins,
            slug: `wechat/${channel}/${file.replace(/\.md$/, "")}`,
        });
    }

    articles.sort((a, b) => b.ts - a.ts);

    return (
        <div className="space-y-12 py-6 animate-fade-in">
            <div>
                <Link
                    href="/wechat"
                    className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors mb-6"
                >
                    <ArrowLeft size={14} /> 返回媒体矩阵
                </Link>

                <header className="space-y-4 border-b border-[var(--border)] pb-8">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold-accent)]/10 border border-[var(--gold-accent)]/20 text-[var(--gold-accent)] text-[10px] font-black uppercase tracking-widest">
                            <MessageCircle size={12} /> {meta.tag}
                        </span>
                        <span className="text-xs font-bold text-[var(--text-secondary)]">
                            共 {articles.length} 篇独立文章
                        </span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[var(--text-primary)]">
                        {meta.name}
                    </h1>
                    <p className="text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                        {meta.desc}
                    </p>
                </header>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {articles.map((art) => (
                    <Link
                        key={art.slug}
                        href={`/posts/${art.slug}`}
                        className="group p-6 md:p-7 rounded-3xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--gold-accent)]/60 transition-all shadow-paper-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
                    >
                        <div className="space-y-3 flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]/70 font-medium">
                                <span className="flex items-center gap-1">
                                    <Calendar size={12} /> {art.dateStr}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <Clock size={12} /> 约 {art.readMins} 分钟
                                </span>
                                <span>•</span>
                                <span>{art.author}</span>
                            </div>
                            <h2 className="text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--gold-accent)] transition-colors leading-snug">
                                {art.title}
                            </h2>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                                {art.digest}
                            </p>
                        </div>

                        <div className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--background)] border border-[var(--border)] text-xs font-black text-[var(--text-primary)] group-hover:bg-[var(--gold-accent)] group-hover:text-[var(--gold-accent-fg)] group-hover:border-[var(--gold-accent)] transition-all w-fit">
                            阅读全文 <ArrowRight size={14} />
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
