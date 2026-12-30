"use client";

import React, { useState, useEffect } from "react";
import { Lock, RefreshCcw } from "lucide-react";

interface PaywallOverlayProps {
  articleId: string;
  price: number;
  title: string;
  onUnlock: () => void;
}

export function PaywallOverlay({ articleId, price, title, onUnlock }: PaywallOverlayProps) {
  const [loading, setLoading] = useState(false);
  const [payUrl, setPayUrl] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (orderId && !isPaid) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/payment/status?orderId=${orderId}`);
          const data = await res.json();
          if (data.isPaid) {
            setIsPaid(true);
            onUnlock();
            clearInterval(interval);
          }
        } catch (e) {
          console.error("Failed to poll payment status", e);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [orderId, isPaid, onUnlock]);

  const handleUnlockClick = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, amountInCents: price }),
      });
      const data = await res.json();
      if (data.payUrl && data.orderId) {
        setPayUrl(data.payUrl);
        setOrderId(data.orderId);
      }
    } catch (error) {
      console.error("Failed to create order:", error);
    } finally {
      setLoading(false);
    }
  };

  if (isPaid) return null;

  return (
    <div className="relative mt-8">
      <div className="relative z-20 glass-card rounded-3xl p-8 md:p-10 text-center">
        <div className="w-14 h-14 bg-[var(--gold-accent)]/15 text-[var(--gold-accent)] border border-[var(--gold-accent)]/30 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <Lock size={26} />
        </div>
        <h3 className="text-xl font-black text-[var(--text-primary)] mb-2">私密 / 深度长文</h3>
        <p className="text-sm text-[var(--text-secondary)] mb-7 max-w-md mx-auto leading-relaxed">
          你正在阅读《{title}》的试读部分。解锁全文以获取完整架构与实操细节。
        </p>
        {!payUrl ? (
          <button
            onClick={handleUnlockClick}
            disabled={loading}
            className="bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] px-8 py-3 rounded-2xl text-xs font-black hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <RefreshCcw className="animate-spin" size={16} /> : `解锁全文 (¥${(price / 100).toFixed(2)})`}
          </button>
        ) : (
          <div className="flex flex-col items-center">
            <div className="p-4 bg-white rounded-2xl shadow-md mb-4 inline-block">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(payUrl)}`}
                alt="Payment QR Code"
                className="w-32 h-32"
              />
            </div>
            <p className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-2">
              <RefreshCcw className="animate-spin text-[var(--gold-accent)]" size={14} />
              请使用微信扫码支付，支付成功后自动解锁
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
