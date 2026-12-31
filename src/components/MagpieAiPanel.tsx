"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Send, Bot, AlertCircle, Cpu } from "lucide-react";

interface ModelOption {
    id: string;
    name: string;
}

const QUICK_PROMPTS = [
    {
        label: "🧋 点评《奶茶叠叠乐》",
        prompt: "请用幽默又有洞察的口吻，点评一下《30 秒奶茶叠叠乐》这款单手竖屏小游戏的设计亮点与传播钩子。",
    },
    {
        label: "💡 生成 30 秒新游点子",
        prompt: "请结合年底打工人痛点，再构思 1 个 3 秒看懂、30 秒一局的竖屏小游戏创意（含标题、核心动作和晒分钩子）。",
    },
    {
        label: "🎯 AI 鉴谎官出 2 道题",
        prompt: "请为《60 秒 AI 鉴谎官》小游戏现场出 2 道判断真伪的考题（1 道真话、1 道常见 AI 幻觉），并附一句大白话解析。",
    },
];

export function MagpieAiPanel() {
    const [online, setOnline] = useState<boolean | null>(null);
    const [models, setModels] = useState<ModelOption[]>([]);
    const [selectedModel, setSelectedModel] = useState("group/cloud-fallback");
    const [prompt, setPrompt] = useState("");
    const [reply, setReply] = useState<string | null>(null);
    const [usedModel, setUsedModel] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetch("/api/ai")
            .then((r) => r.json())
            .then((d) => {
                setOnline(Boolean(d.online));
                if (Array.isArray(d.models) && d.models.length > 0) {
                    setModels(d.models);
                    if (d.defaultModel) setSelectedModel(d.defaultModel);
                }
            })
            .catch(() => setOnline(false));
    }, []);

    const askMagpie = async (textToSend?: string) => {
        const q = (textToSend ?? prompt).trim();
        if (!q || loading) return;
        if (textToSend) setPrompt(textToSend);

        setLoading(true);
        setErrorMsg(null);
        try {
            const res = await fetch("/api/ai", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: q, model: selectedModel }),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || "调用失败");
                return;
            }
            setReply(data.reply || "(空回复)");
            setUsedModel(data.model || selectedModel);
        } catch {
            setErrorMsg("请求 /api/ai 失败，请检查服务状态");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="p-6 md:p-7 rounded-[2rem] glass-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[var(--gold-accent)]/15 border border-[var(--gold-accent)]/30 text-[var(--gold-accent)] flex items-center justify-center">
                        <Sparkles size={20} />
                    </div>
                    <div>
                        <h2 className="text-base md:text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
                            Magpie AI 灵光面板
                            <span
                                className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                                    online === true
                                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                        : online === false
                                        ? "bg-[var(--background)] text-[var(--text-secondary)]/70 border-[var(--border)]"
                                        : "bg-[var(--background)] text-[var(--text-secondary)]/50 border-[var(--border)]"
                                }`}
                            >
                                {online === true ? "● 本地网关在线" : online === false ? "○ 仅本地网关可用" : "检测中..."}
                            </span>
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)]/75 mt-0.5">
                            直连本机 127.0.0.1:3425 模型路由，支持游戏点评、创意发散与实时问答
                        </p>
                    </div>
                </div>

                {models.length > 0 && (
                    <div className="flex items-center gap-2">
                        <Cpu size={14} className="text-[var(--gold-accent)]" />
                        <select
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                            className="rounded-xl bg-[var(--background)]/80 border border-[var(--border)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--gold-accent)]"
                        >
                            {models.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((qp) => (
                    <button
                        key={qp.label}
                        type="button"
                        disabled={loading}
                        onClick={() => askMagpie(qp.prompt)}
                        className="px-3.5 py-1.5 rounded-xl bg-[var(--background)]/70 border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--gold-accent)] hover:border-[var(--gold-accent)]/50 transition-colors disabled:opacity-50"
                    >
                        {qp.label}
                    </button>
                ))}
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    askMagpie();
                }}
                className="flex flex-col sm:flex-row gap-3"
            >
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="输入任何问题，或让 Magpie 点评某款小游戏..."
                    className="flex-1 rounded-2xl bg-[var(--background)]/75 border border-[var(--border)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/45 focus:outline-none focus:border-[var(--gold-accent)]"
                />
                <button
                    type="submit"
                    disabled={loading || !prompt.trim()}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] text-xs font-black hover:opacity-90 transition-opacity disabled:opacity-45 shrink-0"
                >
                    <Send size={14} />
                    {loading ? "思考中..." : "发送给 Magpie"}
                </button>
            </form>

            {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold flex items-start gap-2">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                </div>
            )}

            {reply && (
                <div className="p-5 rounded-2xl bg-[var(--background)]/70 border border-[var(--border)] space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--gold-accent)]">
                        <span className="inline-flex items-center gap-1.5">
                            <Bot size={14} /> Magpie 回复
                        </span>
                        {usedModel && <span className="font-mono text-[10px] opacity-75">{usedModel}</span>}
                    </div>
                    <p className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">{reply}</p>
                </div>
            )}
        </section>
    );
}
