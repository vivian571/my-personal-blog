"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Send, Trash2, Sparkles, AlertCircle, CheckCircle2, MessageSquare } from "lucide-react";
import { useSession } from "@/lib/auth-client";

interface GuestbookItem {
    id: string;
    userId: string;
    authorName: string;
    body: string;
    createdAt: string;
}

const MAX_LEN = 500;

export function GuestbookClient() {
    const { data: session, isPending } = useSession();
    const [messages, setMessages] = useState<GuestbookItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [body, setBody] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const loadMessages = async () => {
        try {
            const res = await fetch("/api/guestbook", { cache: "no-store" });
            const data = await res.json();
            if (res.ok && Array.isArray(data.messages)) {
                setMessages(data.messages);
            }
        } catch (err) {
            console.error("Failed to load guestbook:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMessages();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = body.trim();
        if (!trimmed) {
            setErrorMsg("请先写下一点想法再发送。");
            return;
        }
        setSubmitting(true);
        setErrorMsg(null);
        setSuccessMsg(null);
        try {
            const res = await fetch("/api/guestbook", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ body: trimmed }),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || "发表失败，请稍后重试");
                return;
            }
            setMessages((prev) => [data.message, ...prev]);
            setBody("");
            setSuccessMsg("留言已发布！");
            setTimeout(() => setSuccessMsg(null), 2500);
        } catch {
            setErrorMsg("网络异常，请稍后重试");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        setDeletingId(id);
        setErrorMsg(null);
        try {
            const res = await fetch(`/api/guestbook?id=${encodeURIComponent(id)}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || "删除失败");
                return;
            }
            setMessages((prev) => prev.filter((m) => m.id !== id));
        } catch {
            setErrorMsg("删除失败，请稍后重试");
        } finally {
            setDeletingId(null);
        }
    };

    const formatTime = (iso: string) => {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return "";
        return d.toLocaleString("zh-CN", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="space-y-8">
            {!isPending && session?.user ? (
                <form
                    onSubmit={handleSubmit}
                    className="p-6 md:p-7 rounded-3xl glass-card space-y-4"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] flex items-center justify-center font-black text-sm">
                                {(session.user.name || session.user.email || "U").slice(0, 1).toUpperCase()}
                            </div>
                            <div>
                                <p className="text-xs font-black text-[var(--text-primary)]">以 {session.user.name} 身份留言</p>
                                <p className="text-[10px] text-[var(--text-secondary)]/60">支持删除自己发布的留言</p>
                            </div>
                        </div>
                        <span className="text-[11px] font-mono text-[var(--text-secondary)]/60">{body.length}/{MAX_LEN}</span>
                    </div>

                    <textarea
                        value={body}
                        onChange={(e) => setBody(e.target.value.slice(0, MAX_LEN))}
                        rows={3}
                        placeholder="写下你的想法、建议，或者留下一句问候..."
                        className="w-full rounded-2xl bg-[var(--background)]/75 border border-[var(--border)] p-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/45 focus:outline-none focus:border-[var(--gold-accent)] resize-none"
                    />

                    {errorMsg && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold flex items-center gap-2">
                            <AlertCircle size={14} className="shrink-0" /> {errorMsg}
                        </div>
                    )}
                    {successMsg && (
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
                            <CheckCircle2 size={14} className="shrink-0" /> {successMsg}
                        </div>
                    )}

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={submitting || !body.trim()}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] text-xs font-black hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-45"
                        >
                            <Send size={14} />
                            {submitting ? "发送中..." : "发布留言"}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="p-6 rounded-3xl glass-card flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--gold-accent)]">
                            <Sparkles size={12} /> Interactive Guestbook
                        </div>
                        <p className="text-sm text-[var(--text-secondary)]">登录账号后即可直接发布留言并管理自己的发言。</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link href="/register" className="px-4 py-2.5 rounded-2xl bg-[var(--background)]/80 border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--gold-accent)] transition-colors">注册</Link>
                        <Link href="/login" className="px-5 py-2.5 rounded-2xl bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] text-xs font-black hover:opacity-90 transition-opacity">立即登录</Link>
                    </div>
                </div>
            )}

            <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                    <h2 className="text-sm font-black text-[var(--text-primary)] inline-flex items-center gap-2">
                        <MessageSquare size={15} className="text-[var(--gold-accent)]" /> 全部留言 ({messages.length})
                    </h2>
                </div>

                {loading ? (
                    <div className="p-10 rounded-3xl glass-card text-center text-xs text-[var(--text-secondary)]/60">正在加载留言...</div>
                ) : messages.length === 0 ? (
                    <div className="p-12 rounded-3xl glass-card text-center space-y-2 border-dashed">
                        <p className="text-sm font-bold text-[var(--text-primary)]">还没有第一条留言</p>
                        <p className="text-xs text-[var(--text-secondary)]/60">登录后来抢占沙发吧 ✨</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isOwner = session?.user?.id === msg.userId;
                        return (
                            <div key={msg.id} className="p-6 rounded-3xl glass-card space-y-3">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 rounded-xl bg-[var(--gold-accent)]/15 text-[var(--gold-accent)] flex items-center justify-center font-black text-xs shrink-0">
                                            {(msg.authorName || "?").slice(0, 1).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <span className="text-sm font-black text-[var(--text-primary)] truncate block">{msg.authorName}</span>
                                            <span className="text-[10px] font-medium text-[var(--text-secondary)]/60">{formatTime(msg.createdAt)}</span>
                                        </div>
                                    </div>
                                    {isOwner && (
                                        <button type="button" disabled={deletingId === msg.id} onClick={() => handleDelete(msg.id)} title="删除这条留言" className="p-2 rounded-xl text-[var(--text-secondary)]/50 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40">
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </div>
                                <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap break-words">{msg.body}</p>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
