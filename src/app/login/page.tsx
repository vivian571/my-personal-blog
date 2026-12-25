"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, ShieldCheck, AlertCircle, CheckCircle2, LogOut } from "lucide-react";
import { useState } from "react";
import { signIn, signOut, useSession } from "@/lib/auth-client";

export default function LoginPage() {
    const router = useRouter();
    const { data: session, isPending } = useSession();
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setErrorMsg(null);
        setSuccessMsg(null);

        const formData = new FormData(e.currentTarget);
        const email = (formData.get("email") as string).trim();
        const password = formData.get("password") as string;

        try {
            const { error } = await signIn.email({
                email,
                password,
            });

            if (error) {
                setErrorMsg(error.message || "邮箱或密码错误，请重试（首次使用请先注册账号）");
                return;
            }

            setSuccessMsg("登录成功，正在进入首页...");
            router.push("/");
            router.refresh();
        } catch (err) {
            console.error(err);
            setErrorMsg("连接认证服务失败，请稍后重试");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isPending && session?.user) {
        return (
            <div className="max-w-md mx-auto py-12 animate-fade-in">
                <div className="p-8 rounded-3xl border border-[var(--border)] bg-[var(--card)] shadow-2xl space-y-6 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--gold-accent)]/15 text-[var(--gold-accent)] mx-auto">
                        <CheckCircle2 size={32} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-[var(--text-primary)]">已登录：{session.user.name}</h1>
                        <p className="text-sm text-[var(--text-secondary)] mt-1">{session.user.email}</p>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Link
                            href="/"
                            className="flex-1 py-3 rounded-2xl bg-[var(--text-primary)] text-[var(--background)] font-black text-xs hover:opacity-90 transition-opacity"
                        >
                            返回首页
                        </Link>
                        <button
                            type="button"
                            onClick={async () => {
                                await signOut();
                                router.refresh();
                            }}
                            className="px-5 py-3 rounded-2xl border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:text-red-400 hover:border-red-400/40 transition-colors inline-flex items-center gap-1.5"
                        >
                            <LogOut size={14} /> 退出
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-md mx-auto py-10 animate-fade-in">
            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--text-primary)] text-[var(--background)] mb-5 shadow-2xl">
                    <ShieldCheck size={32} />
                </div>
                <h1 className="text-3xl font-black tracking-tighter text-[var(--text-primary)]">验证身份</h1>
                <p className="text-xs text-[var(--text-secondary)]/60 mt-2 uppercase tracking-widest font-bold">
                    Access Protocol Required
                </p>
            </div>

            <div className="p-8 rounded-3xl border border-[var(--border)] bg-[var(--card)] shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold-accent)] to-transparent opacity-70" />

                {errorMsg && (
                    <div className="mb-6 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold flex items-start gap-2">
                        <AlertCircle size={16} className="shrink-0 mt-0.5" />
                        <span>{errorMsg}</span>
                    </div>
                )}

                {successMsg && (
                    <div className="mb-6 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-start gap-2">
                        <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                        <span>{successMsg}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]/60 ml-1">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]/40" size={18} />
                            <input
                                type="email"
                                name="email"
                                placeholder="name@example.com"
                                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-2xl py-3.5 pl-12 pr-4 text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--gold-accent)] transition-all"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]/60 ml-1">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]/40" size={18} />
                            <input
                                type="password"
                                name="password"
                                placeholder="••••••••"
                                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-2xl py-3.5 pl-12 pr-4 text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--gold-accent)] transition-all"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] rounded-2xl py-3.5 font-black text-sm hover:opacity-90 active:scale-[0.99] transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {isLoading ? "验证中..." : "立即登录"}
                        {!isLoading && <ArrowRight size={18} />}
                    </button>
                </form>
            </div>

            <p className="text-center mt-8 text-xs font-bold text-[var(--text-secondary)]/60">
                还没有账户？{" "}
                <Link href="/register" className="text-[var(--gold-accent)] hover:underline underline-offset-4">
                    立即注册
                </Link>
            </p>
        </div>
    );
}
