import Link from "next/link";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { ArrowLeft, ArrowRight, MessageSquareText, Sparkles, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

interface FragmentItem {
    slug: string;
    title: string;
    dateLabel: string;
    ts: number;
    snippet: string;
    source: string;
    readMins: number;
}

function getFragments(): FragmentItem[] {
    const contentDir = path.join(process.cwd(), "content");
    const fragments: FragmentItem[] = [];

    function scan(dir: string) {
        if (!fs.existsSync(dir)) return;
        const items = fs.readdirSync(dir);
        for (const item of items) {
            const fullPath = path.join(dir, item);
            const stats = fs.statSync(fullPath);
            if (stats.isDirectory()) {
                scan(fullPath);
            } else if (item.endsWith(".md")) {
                const rel = path.relative(contentDir, fullPath).replace(/\\/g, "/");
                const isFragment =
                    rel.startsWith("fragments/") ||
                    rel.startsWith("wechat/ordinary_life/") ||
                    rel.startsWith("wechat/original_mind/");
                if (!isFragment) continue;

                const raw = fs.readFileSync(fullPath, "utf8").replace(/^\uFEFF/, "");
                const { data, content: text } = matter(raw);
                const parsedDate = data.date ? new Date(data.date) : stats.mtime;
                const ts = Number.isNaN(parsedDate.getTime()) ? stats.mtimeMs : parsedDate.getTime();
                const plain = text.replace(/[#*`>\-\[\]!()]/g, " ").replace(/\s+/g, " ").trim();

                fragments.push({
                    slug: rel.replace(/\.md$/, ""),
                    title: ((data.title as string) || item.replace(/\.md$/, "")).trim(),
                    dateLabel: new Date(ts).toLocaleDateString("zh-CN"),
                    ts,
                    snippet: (data.digest as string) || plain.slice(0, 120) + (plain.length > 120 ? "..." : ""),
                    source: rel.startsWith("fragments/") ? "协议与白皮书" : rel.includes("original_mind") ? "原心" : "平凡日子记",
                    readMins: Math.max(1, Math.round(plain.length / 400)),
                });
            }
        }
    }

    scan(contentDir);
    return fragments.sort((a, b) => b.ts - a.ts);
}

export default function FragmentsPage() {
    const fragments = getFragments();

    return (
        <div className="space-y-12 py-4 animate-fade-in">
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
                            <MessageSquareText size={24} />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-[var(--text-primary)]">思想碎片</h1>
                            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                                Fragments — 协议草案、深度思考与灵感种子（共 {fragments.length} 篇）
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {fragments.map((fragment) => (
                    <Link
                        key={fragment.slug}
                        href={`/posts/${fragment.slug}`}
                        className="group p-6 rounded-3xl flex flex-col justify-between bg-[var(--card)] border border-[var(--border)] hover:border-[var(--gold-accent)]/60 transition-all shadow-paper-sm gap-4"
                    >
                        <div className="space-y-3">
                            <div className="flex items-center justify-between w-full">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--gold-accent)]/10 text-[var(--gold-accent)] text-[10px] font-black uppercase tracking-wider">
                                    <Sparkles size={11} /> {fragment.source}
                                </span>
                                <span className="text-[11px] text-[var(--text-secondary)]/60 font-medium inline-flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1"><Clock size={11} /> {fragment.readMins}m</span>
                                    <span>• {fragment.dateLabel}</span>
                                </span>
                            </div>

                            <h2 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--gold-accent)] transition-colors leading-snug">
                                {fragment.title}
                            </h2>
                            <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                                {fragment.snippet}
                            </p>
                        </div>

                        <div className="text-[11px] font-black text-[var(--gold-accent)] flex items-center gap-1 pt-2 border-t border-[var(--border)]/60">
                            <span>阅读详情</span>
                            <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </Link>
                ))}

                {fragments.length === 0 && (
                    <div className="col-span-full py-20 text-center text-[var(--text-secondary)]/50 border border-dashed border-[var(--border)] rounded-3xl">
                        当前暂未收录思想碎片。
                    </div>
                )}
            </div>
        </div>
    );
}
