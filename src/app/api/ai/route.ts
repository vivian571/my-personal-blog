import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MAGPIE_BASE = (process.env.MAGPIE_BASE_URL || "http://127.0.0.1:3425/v1").replace(/\/$/, "");
const MAGPIE_MODEL = process.env.MAGPIE_MODEL || "group/cloud-fallback";
const MAGPIE_KEY = process.env.MAGPIE_API_KEY || "local-magpie";

export async function GET() {
    try {
        const res = await fetch(`${MAGPIE_BASE}/models`, {
            headers: { Authorization: `Bearer ${MAGPIE_KEY}` },
            signal: AbortSignal.timeout(2500),
        });
        if (!res.ok) {
            return NextResponse.json({ online: false, base: MAGPIE_BASE, status: res.status });
        }
        const data = await res.json();
        const models = Array.isArray(data?.data) ? data.data.slice(0, 8).map((m: { id: string; display_name?: string }) => ({ id: m.id, name: m.display_name || m.id })) : [];
        return NextResponse.json({ online: true, defaultModel: MAGPIE_MODEL, models });
    } catch {
        return NextResponse.json({ online: false, reason: "当前环境未检测到本地 Magpie 网关（127.0.0.1:3425）" });
    }
}

export async function POST(request: NextRequest) {
    let payload: { prompt?: unknown; model?: unknown; system?: unknown };
    try {
        payload = await request.json();
    } catch {
        return NextResponse.json({ error: "无效的请求体" }, { status: 400 });
    }

    const prompt = typeof payload.prompt === "string" ? payload.prompt.trim() : "";
    if (!prompt) {
        return NextResponse.json({ error: "请输入内容" }, { status: 400 });
    }

    const model = typeof payload.model === "string" && payload.model.trim() ? payload.model.trim() : MAGPIE_MODEL;
    const system = typeof payload.system === "string" && payload.system.trim()
        ? payload.system.trim()
        : "你是「以安为心，以序为行」数字博物馆的本地 AI 助手，回答简洁、有洞察、中文输出。";

    try {
        const res = await fetch(`${MAGPIE_BASE}/chat/completions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${MAGPIE_KEY}`,
            },
            body: JSON.stringify({
                model,
                messages: [
                    { role: "system", content: system },
                    { role: "user", content: prompt.slice(0, 2000) },
                ],
                temperature: 0.7,
                max_tokens: 400,
            }),
            signal: AbortSignal.timeout(25000),
        });

        const data = await res.json();
        if (!res.ok) {
            return NextResponse.json({ error: data?.error?.message || "Magpie 调用失败" }, { status: res.status });
        }
        const reply = data?.choices?.[0]?.message?.content || "";
        return NextResponse.json({ reply, model: data?.model || model });
    } catch {
        return NextResponse.json(
            { error: "无法连接本地 Magpie 网关（请确认本机 127.0.0.1:3425 已启动，或线上配置 MAGPIE_BASE_URL）" },
            { status: 503 }
        );
    }
}
