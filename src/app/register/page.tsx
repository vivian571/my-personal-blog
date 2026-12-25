"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, User, ShieldPlus, AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { signUp } from "@/lib/auth-client";

export default function RegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setErrorMsg(null);
        setSuccessMsg(null);

        const formData = new FormData(e.currentTarget);
        const name = (formData.get("name") as string).trim();
        const email = (formData.get("email") as string).trim();
        const password = formData.get("password") as string;

        if (password.length < 8) {
            setErrorMsg("密码至少需要 8 位字符");
            setIsLoading(false);
            return;
        }

        try {
            const { error } = await signUp.email({
                email,
                password,
                name,
            });

            if (error) {
                setErrorMsg(error.message || "注册失败，请检查输入信息");
                return;
            }

            setSuccessMsg("注册成功并已自动登录，正在跳转首页...");
            router.push("/");
            router.refresh();
        } catch (err) {
            console.error(err);
            setErrorMsg("注册服务异常，请稍后重试");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto py-10 animate-fade-in">
            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--gold-accent)]/10 text-[var(--gold-accent)] mb-5 shadow-2xl border border-[var(--gold-accent)]/20">
                    <ShieldPlus size={32} />
                </div>
                <h1 className="text-3xl font-black tracking-tighter text-[var(--text-primary)]">申请访问</h1>
                <p className="text-xs text-[var(--text-secondary)]/60 mt-2 uppercase tracking-widest font-bold">
                    New Entity Registration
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
                            Full Name
                        </label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]/40" size={18} />
                            <input
                                type="text"
                                name="name"
                                placeholder="你的昵称"
                                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-2xl py-3.5 pl-12 pr-4 text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--gold-accent)] transition-all"
                                required
                            />
                        </div>
                    </div>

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
                            Password (至少 8 位)
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]/40" size={18} />
                            <input
                                type="password"
                                name="password"
                                minLength={8}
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
                        {isLoading ? "注册中..." : "创建账号并登录"}
                        {!isLoading && <ArrowRight size={18} />}
                    </button>
                </form>
            </div>

            <p className="text-center mt-8 text-xs font-bold text-[var(--text-secondary)]/60">
                已经有账户？{" "}
                <Link href="/login" className="text-[var(--gold-accent)] hover:underline underline-offset-4">
                    直接登录
                </Link>
            </p>
        </div>
    );
}
