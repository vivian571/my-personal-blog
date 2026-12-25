import Link from "next/link";
import {
    Library,
    MessageSquareText,
    Box,
    ArrowRight,
    Sparkles,
    MessageCircle,
    Cpu,
    Hammer,
    Clock,
    Rocket,
    Compass,
} from "lucide-react";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import EvolutionTimeline from "@/components/EvolutionTimeline";

export const dynamic = "force-dynamic";

interface PostSummary {
    title: string;
    dateLabel: string;
    ts: number;
    category: string;
    author: string;
    digest: string;
    cover?: string;
    readMins: number;
    slug: string;
}

const SYSTEM_FILES = new Set(["AGENTS", "BOOTSTRAP", "HEARTBEAT", "IDENTITY", "SOUL", "TOOLS", "USER"]);

function getBlogSnapshot() {
    const contentDirectory = path.join(process.cwd(), "content");
    if (!fs.existsSync(contentDirectory)) {
        return {
            spotlight: null as PostSummary | null,
            recentPosts: [] as PostSummary[],
            featuredPosts: [] as PostSummary[],
            stats: { totalAssets: 0, skillsCount: 0, channelsCount: 0 },
            channelCounts: {} as Record<string, number>,
        };
    }

    const files: string[] = [];
    function scan(dir: string) {
        if (!fs.existsSync(dir)) return;
        for (const file of fs.readdirSync(dir)) {
            const fullPath = path.join(dir, file);
            if (fs.statSync(fullPath).isDirectory()) {
                scan(fullPath);
            } else if (file.endsWith(".md")) {
                files.push(fullPath);
            }
        }
    }
    scan(contentDirectory);

    const skillsDir = path.join(contentDirectory, "skills");
    const skillsCount = fs.existsSync(skillsDir)
        ? fs.readdirSync(skillsDir).filter((f) => f.endsWith(".md")).length
        : 0;

    const wechatDir = path.join(contentDirectory, "wechat");
    const channelCounts: Record<string, number> = {};
    if (fs.existsSync(wechatDir)) {
        for (const ch of fs.readdirSync(wechatDir)) {
            const chPath = path.join(wechatDir, ch);
            if (fs.statSync(chPath).isDirectory()) {
                channelCounts[ch] = fs.readdirSync(chPath).filter((f) => f.endsWith(".md")).length;
            }
        }
    }

    const seenTitles = new Set<string>();
    const posts: PostSummary[] = [];

    for (const filePath of files) {
        const base = path.basename(filePath, ".md");
        if (SYSTEM_FILES.has(base)) continue;

        const relativePath = path.relative(contentDirectory, filePath).replace(/\\/g, "/");
        if (relativePath.startsWith("小说/") || relativePath.startsWith("novel/")) continue;

        const stat = fs.statSync(filePath);
        const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
        const { data, content } = matter(raw);
        const title = ((data.title as string) || (data.name as string) || base).trim();
        if (seenTitles.has(title)) continue;
        seenTitles.add(title);

        const parsedDate = data.date ? new Date(data.date) : stat.mtime;
        const ts = Number.isNaN(parsedDate.getTime()) ? stat.mtimeMs : parsedDate.getTime();
        const d = new Date(ts);
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");

        const plain = content.replace(/[#*`>\-\[\]!()]/g, " ").replace(/\s+/g, " ").trim();
        const digest = (data.digest as string) || (data.description as string) || plain.slice(0, 100) + "...";
        const readMins = Math.max(1, Math.round(plain.length / 400));
        const cover = typeof data.cover === "string" && data.cover.startsWith("http") ? data.cover : undefined;

        const topDir = relativePath.split("/")[0];
        const category = (data.category as string) || (data.author as string) || (topDir === "wechat" ? "专栏精选" : topDir);

        posts.push({
            title,
            dateLabel: `${mm}/${dd}`,
            ts,
            category,
            author: (data.author as string) || "以安为心，以序为心",
            digest,
            cover,
            readMins,
            slug: relativePath.replace(/\.md$/, ""),
        });
    }

    posts.sort((a, b) => b.ts - a.ts);

    const withCover = posts.filter((p) => p.cover && p.slug.startsWith("wechat/"));
    const spotlight = withCover[0] || posts[0] || null;
    const featuredPool = posts.filter((p) => p.slug !== spotlight?.slug && (p.slug.startsWith("wechat/") || p.slug.startsWith("fragments/")));

    return {
        spotlight,
        recentPosts: posts.slice(0, 6),
        featuredPosts: featuredPool.slice(0, 4),
        stats: {
            totalAssets: files.length,
            skillsCount,
            channelsCount: Object.keys(channelCounts).length,
        },
        channelCounts,
    };
}

export default function Home() {
    const { spotlight, recentPosts, featuredPosts, stats, channelCounts } = getBlogSnapshot();

    return (
        <div className="space-y-16 animate-fade-in relative pb-12">
            {/* Subtle Ambient Background */}
            <div className="fixed inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none -z-10" />
            <div className="fixed inset-0 noise-overlay opacity-[0.02] pointer-events-none -z-10" />

            {/* Asymmetric Editorial Hero Bento */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
                <div className="lg:col-span-7 flex flex-col justify-between p-8 md:p-10 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md relative overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-[var(--gold-accent)]/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="space-y-6 relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold-accent)]/10 border border-[var(--gold-accent)]/20 text-[var(--gold-accent)] text-[10px] font-black uppercase tracking-[0.2em]">
                            <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold-accent)] animate-pulse" />
                            Asset Protocol Active
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-[var(--text-primary)] leading-[1.08]">
                            打造你的
                            <span className="text-[var(--gold-accent)] italic font-serif mx-2">数字资产</span>
                            帝国
                        </h1>
                        <p className="text-base text-[var(--text-secondary)] max-w-xl leading-relaxed">
                            基于 Ship-Faster 理念构建。将思想碎片、开源深度拆解、Agent 技能库与商业实验沉淀为可复利的知识资产。
                        </p>
                        <div className="flex flex-wrap gap-3 pt-1">
                            <Link
                                href="/wechat"
                                className="px-6 py-3 bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] rounded-2xl font-black text-xs hover:opacity-90 transition-all shadow-md inline-flex items-center gap-2"
                            >
                                浏览媒体矩阵 <ArrowRight size={15} />
                            </Link>
                            <Link
                                href="/archive"
                                className="px-6 py-3 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] rounded-2xl font-bold text-xs hover:border-[var(--gold-accent)] transition-all inline-flex items-center gap-2"
                            >
                                进入数字馆藏
                            </Link>
                            <Link
                                href="/venture"
                                className="px-5 py-3 bg-[var(--background)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--gold-accent)] rounded-2xl font-bold text-xs transition-all inline-flex items-center gap-1.5"
                            >
                                <Rocket size={14} className="text-[var(--gold-accent)]" /> Venture
                            </Link>
                        </div>
                    </div>

                    {/* Live Compact Metrics Strip */}
                    <div className="mt-8 pt-6 border-t border-[var(--border)] grid grid-cols-3 gap-4 relative z-10">
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]/60">Total Assets</span>
                            <p className="text-2xl font-black text-[var(--text-primary)] mt-0.5">{stats.totalAssets}</p>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]/60">Agent Skills</span>
                            <p className="text-2xl font-black text-[var(--gold-accent)] mt-0.5">{stats.skillsCount}</p>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]/60">Channels</span>
                            <p className="text-2xl font-black text-[var(--text-primary)] mt-0.5">{stats.channelsCount}</p>
                        </div>
                    </div>
                </div>

                {/* Spotlight Feature Card */}
                {spotlight && (
                    <Link
                        href={`/posts/${spotlight.slug}`}
                        className="lg:col-span-5 group rounded-[2rem] border border-[var(--border)] bg-[var(--card)] overflow-hidden flex flex-col justify-between hover:border-[var(--gold-accent)]/60 transition-all shadow-lg"
                    >
                        <div className="relative h-48 md:h-56 overflow-hidden bg-[var(--background)]">
                            {spotlight.cover ? (
                                <img
                                    src={spotlight.cover}
                                    alt={spotlight.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-[var(--gold-accent)]/20 via-[var(--card)] to-[var(--background)]" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--card)] via-black/20 to-transparent" />
                            <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest border border-white/10">
                                <Sparkles size={11} className="text-[var(--gold-accent)]" /> 主编主推
                            </div>
                            <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] text-[10px] font-black">
                                {spotlight.author}
                            </div>
                        </div>

                        <div className="p-7 pt-4 flex-1 flex flex-col justify-between gap-4">
                            <div className="space-y-2.5">
                                <div className="flex items-center gap-3 text-[11px] font-bold text-[var(--text-secondary)]/70">
                                    <span>{spotlight.dateLabel}</span>
                                    <span>•</span>
                                    <span className="inline-flex items-center gap-1">
                                        <Clock size={12} /> {spotlight.readMins} 分钟阅读
                                    </span>
                                </div>
                                <h2 className="text-xl font-black text-[var(--text-primary)] leading-snug group-hover:text-[var(--gold-accent)] transition-colors line-clamp-2">
                                    {spotlight.title}
                                </h2>
                                <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                                    {spotlight.digest}
                                </p>
                            </div>
                            <div className="inline-flex items-center gap-1.5 text-xs font-black text-[var(--gold-accent)]">
                                立即阅读 <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    </Link>
                )}
            </section>

            {/* Compact 4-Portal Bento Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <PortalCard
                    href="/library"
                    icon={<Library size={22} />}
                    title="书阁"
                    subtitle="Knowledge Tree"
                    description="长篇系统知识与连载沉淀。"
                />
                <PortalCard
                    href="/fragments"
                    icon={<MessageSquareText size={22} />}
                    title="思想碎片"
                    subtitle="Inspiration"
                    description="白皮书、协议与灵感火花。"
                />
                <PortalCard
                    href="/skills"
                    icon={<Box size={22} />}
                    title="万宝箱"
                    subtitle="Agent Skills"
                    description={`${stats.skillsCount} 个自动化技能与工具流。`}
                />
                <PortalCard
                    href="/foundry"
                    icon={<Hammer size={22} />}
                    title="意安金矿"
                    subtitle="Founder Lab"
                    description="痛点挖掘与一人公司实验。"
                />
            </section>

            {/* Editorial 12-Col Showcase */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left 7 Cols: Magazine Cards with Cover Thumbnails */}
                <div className="lg:col-span-7 space-y-6">
                    <SectionHeader title="精选专栏 · 深度阅读" moreHref="/wechat" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {featuredPosts.map((post) => (
                            <Link
                                key={post.slug}
                                href={`/posts/${post.slug}`}
                                className="group rounded-3xl border border-[var(--border)] bg-[var(--card)] overflow-hidden hover:border-[var(--gold-accent)]/60 transition-all flex flex-col justify-between shadow-paper-sm"
                            >
                                <div className="relative h-32 overflow-hidden bg-[var(--background)]">
                                    {post.cover ? (
                                        <img
                                            src={post.cover}
                                            alt={post.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-[var(--gold-accent)]/15 via-[var(--card)] to-[var(--background)] flex items-center justify-center">
                                            <Compass size={28} className="text-[var(--gold-accent)]/40" />
                                        </div>
                                    )}
                                    <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-white text-[10px] font-bold">
                                        {post.author}
                                    </span>
                                </div>
                                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-[10px] font-bold text-[var(--gold-accent)] uppercase tracking-wider">
                                            <Clock size={11} /> {post.readMins} min
                                            <span className="text-[var(--text-secondary)]/40">• {post.dateLabel}</span>
                                        </div>
                                        <h3 className="font-bold text-[var(--text-primary)] text-sm leading-snug group-hover:text-[var(--gold-accent)] transition-colors line-clamp-2">
                                            {post.title}
                                        </h3>
                                        <p className="text-xs text-[var(--text-secondary)]/75 line-clamp-2 leading-relaxed">
                                            {post.digest}
                                        </p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Right 5 Cols: Recent Stream + Media Matrix */}
                <div className="lg:col-span-5 space-y-10">
                    <div>
                        <SectionHeader title="最近流水" moreHref="/archive" />
                        <div className="divide-y divide-[var(--border)] rounded-3xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
                            {recentPosts.map((post) => (
                                <Link
                                    key={post.slug}
                                    href={`/posts/${post.slug}`}
                                    className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-[var(--gold-accent)]/5 transition-colors"
                                >
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <span className="text-xs font-mono font-bold text-[var(--text-secondary)]/50 group-hover:text-[var(--gold-accent)] shrink-0">
                                            {post.dateLabel}
                                        </span>
                                        <h3 className="font-bold text-[var(--text-primary)] text-sm truncate group-hover:text-[var(--gold-accent)] transition-colors">
                                            {post.title}
                                        </h3>
                                    </div>
                                    <ArrowRight size={14} className="text-[var(--text-secondary)]/30 group-hover:text-[var(--gold-accent)] shrink-0" />
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div>
                        <SectionHeader title="媒体矩阵" moreHref="/wechat" />
                        <div className="space-y-3">
                            <WeChatCard href="/wechat/ai_flow_club" name="AI 流习社" category="Tech" count={channelCounts.ai_flow_club} />
                            <WeChatCard href="/wechat/open_source_core" name="开源智核" category="Code" count={channelCounts.open_source_core} />
                            <WeChatCard href="/wechat/ordinary_life" name="平凡日子记" category="Life" count={channelCounts.ordinary_life} />
                        </div>
                    </div>
                </div>
            </section>

            {/* Compact Evolution Strip */}
            <section className="space-y-6 pt-4 border-t border-[var(--border)]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-[var(--gold-accent)]/10 text-[var(--gold-accent)]">
                            <Cpu size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black tracking-tight">载体进化脉络</h2>
                            <p className="text-xs text-[var(--text-secondary)]">从原始日志到指挥官秩序的演进历程</p>
                        </div>
                    </div>
                    <Link href="/whitepapers" className="text-xs font-bold text-[var(--gold-accent)] hover:underline inline-flex items-center gap-1">
                        查看系统白皮书 <ArrowRight size={13} />
                    </Link>
                </div>
                <EvolutionTimeline />
            </section>
        </div>
    );
}

function SectionHeader({ title, moreHref }: { title: string; moreHref?: string }) {
    return (
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
                <div className="w-1 h-4 bg-[var(--gold-accent)] rounded-full" />
                <h2 className="text-base font-black tracking-tight">{title}</h2>
            </div>
            {moreHref && (
                <Link href={moreHref} className="text-xs font-bold text-[var(--text-secondary)]/60 hover:text-[var(--gold-accent)] transition-colors flex items-center gap-1">
                    全部 <ArrowRight size={12} />
                </Link>
            )}
        </div>
    );
}

function PortalCard({
    href,
    icon,
    title,
    subtitle,
    description,
}: {
    href: string;
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    description: string;
}) {
    return (
        <Link
            href={href}
            className="group p-5 md:p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--gold-accent)]/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4 shadow-paper-sm"
        >
            <div className="flex items-center justify-between">
                <div className="p-3 rounded-2xl bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] group-hover:text-[var(--gold-accent)] group-hover:border-[var(--gold-accent)]/40 transition-colors">
                    {icon}
                </div>
                <ArrowRight size={16} className="text-[var(--text-secondary)]/30 group-hover:text-[var(--gold-accent)] group-hover:translate-x-0.5 transition-all" />
            </div>
            <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]/50">{subtitle}</span>
                <h3 className="text-lg font-black text-[var(--text-primary)] mt-0.5">{title}</h3>
                <p className="text-xs text-[var(--text-secondary)]/75 mt-1 leading-relaxed">{description}</p>
            </div>
        </Link>
    );
}

function WeChatCard({
    href,
    name,
    category,
    count,
}: {
    href: string;
    name: string;
    category: string;
    count?: number;
}) {
    return (
        <Link
            href={href}
            className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] flex items-center justify-between group hover:border-[var(--gold-accent)] transition-colors"
        >
            <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[var(--background)] flex items-center justify-center group-hover:bg-[var(--gold-accent)] group-hover:text-[var(--gold-accent-fg)] transition-colors text-[var(--text-secondary)]">
                    <MessageCircle size={18} />
                </div>
                <div>
                    <h3 className="font-bold text-[var(--text-primary)] text-sm group-hover:text-[var(--gold-accent)] transition-colors">{name}</h3>
                    {typeof count === "number" && (
                        <span className="text-[10px] text-[var(--text-secondary)]/60 font-medium">{count} 篇收录</span>
                    )}
                </div>
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]/50 border border-[var(--border)] px-2.5 py-1 rounded-lg">
                {category}
            </span>
        </Link>
    );
}
