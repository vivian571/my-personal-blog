"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Library,
    MessageSquareText,
    Home,
    Archive,
    Tag,
    User,
    Menu,
    X,
    MessageCircle,
    Cpu,
    Sparkles,
    Rss,
    Rocket,
    LayoutGrid,
    MessageSquarePlus,
    Gamepad2,
    LogOut,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Search } from "@/components/Search";
import { signOut, useSession } from "@/lib/auth-client";

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = useSession();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMobileOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [mobileOpen]);

    const isActive = (href: string) => {
        if (href === "/") return pathname === "/";
        return pathname === href || pathname.startsWith(href + "/");
    };

    const navSections = (
        <nav className="flex-1 px-5 space-y-8">
            <div>
                <p className="px-3 text-[10px] font-black text-[var(--text-primary)]/35 uppercase tracking-[0.2em] mb-2.5">Core</p>
                <div className="space-y-1">
                    <NavItem href="/" icon={<Home size={17} />} label="首页" active={isActive("/")} />
                    <NavItem href="/archive" icon={<Archive size={17} />} label="归档" active={isActive("/archive")} />
                    <NavItem
                        href="/venture"
                        icon={<Rocket size={17} className="text-[var(--gold-accent)]" />}
                        label="Venture 商业化"
                        active={isActive("/venture")}
                        highlight
                    />
                    <NavItem href="/whitepapers" icon={<Sparkles size={17} />} label="Whitepapers" active={isActive("/whitepapers")} />
                </div>
            </div>

            <div>
                <p className="px-3 text-[10px] font-black text-[var(--text-primary)]/35 uppercase tracking-[0.2em] mb-2.5">Discovery</p>
                <div className="space-y-1">
                    <NavItem href="/library" icon={<Library size={17} />} label="书阁" active={isActive("/library")} />
                    <NavItem href="/fragments" icon={<MessageSquareText size={17} />} label="思想碎片" active={isActive("/fragments")} />
                    <NavItem href="/tags" icon={<Tag size={17} />} label="全域标签" active={isActive("/tags")} />
                    <NavItem href="/skills" icon={<Cpu size={17} />} label="Agent 技能 & 万宝箱" active={isActive("/skills")} />
                    <NavItem href="/games" icon={<Gamepad2 size={17} />} label="互动工坊" active={isActive("/games")} />
                </div>
            </div>

            <div>
                <p className="px-3 text-[10px] font-black text-[var(--text-primary)]/35 uppercase tracking-[0.2em] mb-2.5">Connect</p>
                <div className="space-y-1">
                    <NavItem href="/wechat" icon={<LayoutGrid size={17} />} label="媒体矩阵总览" active={pathname === "/wechat"} />
                    <NavItem href="/wechat/ai_flow_club" icon={<MessageCircle size={17} />} label="AI 流习社" active={isActive("/wechat/ai_flow_club")} />
                    <NavItem href="/wechat/open_source_core" icon={<MessageCircle size={17} />} label="开源智核" active={isActive("/wechat/open_source_core")} />
                    <NavItem href="/guestbook" icon={<MessageSquarePlus size={17} />} label="留言板" active={isActive("/guestbook")} />
                </div>
            </div>
        </nav>
    );

    const userFooter = (
        <div className="p-6 border-t border-[var(--sidebar-border)] bg-[var(--background)]/50 backdrop-blur-xl">
            {session?.user ? (
                <div className="flex items-center justify-between gap-3">
                    <Link href="/login" className="flex items-center gap-3 min-w-0 group">
                        <div className="w-9 h-9 shrink-0 rounded-xl bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] flex items-center justify-center font-black text-sm shadow-sm">
                            {(session.user.name || session.user.email || "U").slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-black text-[var(--text-primary)] truncate">{session.user.name}</p>
                            <p className="text-[10px] text-[var(--text-secondary)]/60 truncate">{session.user.email}</p>
                        </div>
                    </Link>
                    <button
                        type="button"
                        title="退出登录"
                        onClick={async () => {
                            await signOut();
                            router.refresh();
                        }}
                        className="p-2 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:text-red-400 hover:border-red-400/40 transition-colors shrink-0"
                    >
                        <LogOut size={15} />
                    </button>
                </div>
            ) : (
                <Link href="/login" className="flex items-center gap-3.5 group">
                    <div className="w-9 h-9 rounded-xl bg-[var(--text-primary)] text-[var(--background)] flex items-center justify-center font-black shadow-md group-hover:bg-[var(--gold-accent)] group-hover:text-[var(--gold-accent-fg)] transition-colors">
                        <User size={18} />
                    </div>
                    <div>
                        <p className="text-xs font-black text-[var(--text-primary)]">登录系统</p>
                        <p className="text-[9px] font-bold text-[var(--text-secondary)]/50 uppercase tracking-tighter group-hover:text-[var(--gold-accent)] transition-colors">
                            Login / Register
                        </p>
                    </div>
                </Link>
            )}
        </div>
    );

    return (
        <div className="flex min-h-screen relative">
            {/* Full-site Soft Aurora Atmosphere */}
            <div className="aurora-backdrop" aria-hidden="true" />
            {/* Desktop Sidebar */}
            <aside className="w-68 lg:w-72 border-r border-[var(--sidebar-border)] bg-[var(--sidebar)] backdrop-blur-2xl hidden lg:flex flex-col sticky top-0 h-screen overflow-y-auto transition-all duration-500 z-40">
                <div className="p-8 pb-5 flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="group flex flex-col">
                            <span className="font-black text-xl leading-snug tracking-tight aurora-text transition-opacity group-hover:opacity-85">
                                以安为心，<br />以序为行
                            </span>
                            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--text-secondary)]/40 mt-1">
                                Protocol 1001
                            </span>
                        </Link>
                        <ThemeToggle />
                    </div>
                    <Search />
                </div>

                {navSections}
                {userFooter}
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setMobileOpen(false)}
                        aria-hidden="true"
                    />
                    <aside className="relative w-72 max-w-[85vw] bg-[var(--sidebar)] border-r border-[var(--sidebar-border)] flex flex-col h-full overflow-y-auto z-10 shadow-2xl">
                        <div className="p-6 flex items-center justify-between border-b border-[var(--sidebar-border)]">
                            <Link href="/" className="font-black text-base tracking-tight text-[var(--text-primary)] truncate">
                                以安为心，以序为行
                            </Link>
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                aria-label="关闭导航菜单"
                                className="p-2 rounded-xl hover:bg-[var(--text-secondary)]/10 text-[var(--text-primary)]"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="py-5 flex-1 flex flex-col">{navSections}</div>
                        {userFooter}
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1 min-w-0 overflow-auto bg-transparent">
                <header className="lg:hidden p-5 border-b border-[var(--sidebar-border)] flex flex-col gap-4 bg-[var(--sidebar)] backdrop-blur-2xl sticky top-0 z-30">
                    <div className="flex justify-between items-center">
                        <Link href="/" className="font-black text-base tracking-tight text-[var(--text-primary)] truncate">
                            以安为心，以序为行
                        </Link>
                        <div className="flex items-center gap-3">
                            <ThemeToggle />
                            <button
                                type="button"
                                onClick={() => setMobileOpen(true)}
                                aria-label="打开导航菜单"
                                className="p-2 hover:bg-[var(--text-secondary)]/10 rounded-xl text-[var(--text-primary)]"
                            >
                                <Menu size={22} />
                            </button>
                        </div>
                    </div>
                    <Search />
                </header>

                <div className="max-w-6xl mx-auto py-8 md:py-12 px-5 md:px-12">
                    {children}
                </div>

                <footer className="border-t border-[var(--sidebar-border)] bg-[var(--sidebar)] backdrop-blur-xl">
                    <div className="max-w-6xl mx-auto py-10 px-5 md:px-12">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-3">
                                <h3 className="text-sm font-black text-[var(--text-primary)] uppercase tracking-widest">Protocol</h3>
                                <p className="text-xs text-[var(--text-secondary)]/70 leading-relaxed max-w-xs">
                                    以安为心，以序为行数字资产协议 V1.0。存放思想碎片、深度技术教程与实用工具的数字领地。
                                </p>
                            </div>
                            <div className="flex gap-12">
                                <div className="space-y-3">
                                    <h3 className="text-sm font-black text-[var(--text-primary)] uppercase tracking-widest">Explore</h3>
                                    <div className="flex flex-col gap-2">
                                        <Link href="/wechat" className="text-xs text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors font-bold">媒体矩阵</Link>
                                        <Link href="/skills" className="text-xs text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors font-bold">Agent 技能</Link>
                                        <Link href="/venture" className="text-xs text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors font-bold">Venture 商业化</Link>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-sm font-black text-[var(--text-primary)] uppercase tracking-widest">Links</h3>
                                    <div className="flex flex-col gap-2">
                                        <Link href="/guestbook" className="text-xs text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors font-bold">留言板</Link>
                                        <Link href="/archive" className="text-xs text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors font-bold">内容归档</Link>
                                        <a href="/api/rss" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors font-bold">
                                            <Rss size={12} /> RSS 订阅
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-10 pt-6 border-t border-[var(--sidebar-border)] flex justify-between items-center">
                            <span className="text-[10px] font-black text-[var(--text-secondary)]/40 uppercase tracking-[0.3em]">
                                © {new Date().getFullYear()} Yian.Studio
                            </span>
                            <div className="flex items-center gap-2.5">
                                <div className="w-2 h-2 rounded-full bg-[var(--gold-accent)] animate-pulse" />
                                <span className="text-[9px] font-black text-[var(--gold-accent)] uppercase tracking-widest">Global Node Active</span>
                            </div>
                        </div>
                    </div>
                </footer>
            </main>
        </div>
    );
}

function NavItem({
    href,
    icon,
    label,
    active,
    highlight,
}: {
    href: string;
    icon: React.ReactNode;
    label: string;
    active?: boolean;
    highlight?: boolean;
}) {
    const base = "flex items-center gap-3.5 px-3.5 py-2.5 text-sm font-bold rounded-2xl group transition-all duration-300";
    const style = active
        ? "bg-[var(--gold-accent)]/15 text-[var(--text-primary)] border border-[var(--gold-accent)]/30 shadow-sm"
        : highlight
        ? "bg-[var(--gold-accent)]/5 text-[var(--gold-accent)] border border-[var(--gold-accent)]/15 hover:bg-[var(--gold-accent)]/10"
        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--text-secondary)]/5";

    return (
        <Link href={href} className={`${base} ${style}`}>
            <div className={`transition-transform group-hover:scale-110 group-hover:rotate-6 ${active ? "text-[var(--gold-accent)]" : ""}`}>
                {icon}
            </div>
            <span className="truncate">{label}</span>
        </Link>
    );
}
