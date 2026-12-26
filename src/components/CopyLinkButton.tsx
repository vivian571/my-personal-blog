"use client";

import React, { useState } from "react";
import { Check, Link2 } from "lucide-react";

export function CopyLinkButton({ className = "" }: { className?: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            const input = document.createElement("input");
            input.value = window.location.href;
            document.body.appendChild(input);
            input.select();
            document.execCommand("copy");
            document.body.removeChild(input);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--gold-accent)] hover:border-[var(--gold-accent)]/50 transition-all ${className}`}
        >
            {copied ? (
                <>
                    <Check size={13} className="text-emerald-400" />
                    <span className="text-emerald-400">已复制链接</span>
                </>
            ) : (
                <>
                    <Link2 size={13} />
                    <span>复制链接</span>
                </>
            )}
        </button>
    );
}
