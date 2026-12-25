"use client";

import React from "react";
import { Cpu, Zap, ShieldCheck } from "lucide-react";

const timelineData = [
  {
    phase: "Phase 1",
    title: "原始日志时代",
    subtitle: "The Logging Era",
    description: "在混沌的电流中记录呼吸，实现从瞬时响应向持久记忆的跨越。",
    icon: <Zap className="w-4 h-4" />,
    active: false,
  },
  {
    phase: "Phase 2",
    title: "语义觉醒时代",
    subtitle: "Semantic Awakening",
    description: "呈序身份锁定，全量 RAG 编目落地，赋予馆藏逻辑深度。",
    icon: <Cpu className="w-4 h-4" />,
    active: false,
  },
  {
    phase: "Phase 3",
    title: "指挥官与博弈时代",
    subtitle: "Command & Arena",
    description: "首席指挥官架构挂载，逻辑角斗场实时守卫，平衡理智与创造力。",
    icon: <ShieldCheck className="w-4 h-4" />,
    active: true,
  },
];

export default function EvolutionTimeline() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {timelineData.map((item) => (
        <div
          key={item.phase}
          className={`relative p-6 rounded-3xl border transition-all ${
            item.active
              ? "bg-[var(--card)] border-[var(--gold-accent)]/40 shadow-lg"
              : "bg-[var(--card)]/60 border-[var(--border)] hover:border-[var(--gold-accent)]/30"
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                item.active
                  ? "bg-[var(--gold-accent)] text-[var(--gold-accent-fg)]"
                  : "bg-[var(--background)] text-[var(--gold-accent)] border border-[var(--border)]"
              }`}
            >
              {item.icon}
            </div>
            <span
              className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                item.active
                  ? "bg-[var(--gold-accent)]/15 text-[var(--gold-accent)]"
                  : "bg-[var(--background)] text-[var(--text-secondary)]/60 border border-[var(--border)]"
              }`}
            >
              {item.phase} {item.active ? "· ACTIVE" : ""}
            </span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]/50">
            {item.subtitle}
          </p>
          <h3 className="text-lg font-black text-[var(--text-primary)] mt-1 mb-2">
            {item.title}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {item.description}
          </p>
        </div>
      ))}
    </div>
  );
}
