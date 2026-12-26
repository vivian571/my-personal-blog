"use client";

import React, { useEffect, useState } from "react";
import { List, ChevronDown, ChevronUp } from "lucide-react";

export interface TocItem {
    id: string;
    text: string;
    level: 2 | 3;
}

export function ArticleToc({ items }: { items: TocItem[] }) {
    const [activeId, setActiveId] = useState<string>(items[0]?.id || "");
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (items.length === 0) return;
        const elements = items
            .map((it) => document.getElementById(it.id))
            .filter((el): el is HTMLElement => el !== null);
        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((e) => e.isIntersecting);
                if (visible.length > 0) {
                    setActiveId(visible[0].target.id);
                }
            },
            { rootMargin: "-80px 0px -65% 0px", threshold: 0.1 }
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [items]);

    if (items.length < 2) return null;

    return (
        <div className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--background)]/55 backdrop-blur-xl overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-xs font-black text-[var(--text-primary)] hover:text-[var(--gold-accent)] transition-colors"
            >
                <span className="inline-flex items-center gap-2">
                    <List size={14} className="text-[var(--gold-accent)]" />
                    目录大纲 · {items.length} 节
                </span>
                {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            {open && (
                <ul className="px-3 pb-3 pt-2 border-t border-[var(--border)] space-y-1 max-h-80 overflow-y-auto">
                    {items.map((item) => {
                        const isActive = activeId === item.id;
                        return (
                            <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
                                <a
                                    href={`#${item.id}`}
                                    onClick={() => setOpen(false)}
                                    className={`block text-xs leading-snug py-1.5 px-2.5 rounded-lg transition-colors border-l-2 ${
                                        isActive
                                            ? "border-[var(--gold-accent)] text-[var(--gold-accent)] bg-[var(--gold-accent)]/10 font-bold"
                                            : "border-transparent text-[var(--text-secondary)]/85 hover:text-[var(--text-primary)] hover:bg-[var(--text-secondary)]/5"
                                    }`}
                                >
                                    {item.text}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
