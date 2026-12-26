import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import crypto from "crypto";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { guestbookMessages } from "@/lib/schema";
import { ensureSqliteAuthTables, guestbookMessage, sqliteDb } from "@/lib/auth-sqlite";

export const dynamic = "force-dynamic";

const dbUrl = process.env.DATABASE_URL || "";
const useSqlite =
    !dbUrl ||
    dbUrl.includes("localhost:5432") ||
    dbUrl.includes("127.0.0.1:5432");

const MAX_BODY_LEN = 500;

export async function GET() {
    try {
        if (useSqlite) {
            await ensureSqliteAuthTables();
            const rows = await sqliteDb
                .select({
                    id: guestbookMessage.id,
                    userId: guestbookMessage.userId,
                    authorName: guestbookMessage.authorName,
                    body: guestbookMessage.body,
                    createdAt: guestbookMessage.createdAt,
                })
                .from(guestbookMessage)
                .orderBy(desc(guestbookMessage.createdAt))
                .limit(100);
            return NextResponse.json({ messages: rows });
        }

        const rows = await db
            .select({
                id: guestbookMessages.id,
                userId: guestbookMessages.userId,
                authorName: guestbookMessages.authorName,
                body: guestbookMessages.body,
                createdAt: guestbookMessages.createdAt,
            })
            .from(guestbookMessages)
            .orderBy(desc(guestbookMessages.createdAt))
            .limit(100);
        return NextResponse.json({ messages: rows });
    } catch (err) {
        console.error("GET /api/guestbook error:", err);
        return NextResponse.json({ error: "读取留言失败" }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) {
        return NextResponse.json({ error: "请先登录后再发表留言" }, { status: 401 });
    }

    let payload: { body?: unknown };
    try {
        payload = await request.json();
    } catch {
        return NextResponse.json({ error: "无效的请求数据" }, { status: 400 });
    }

    const body = typeof payload.body === "string" ? payload.body.trim() : "";
    if (!body) {
        return NextResponse.json({ error: "留言内容不能为空" }, { status: 400 });
    }
    if (body.length > MAX_BODY_LEN) {
        return NextResponse.json({ error: `留言不能超过 ${MAX_BODY_LEN} 字` }, { status: 400 });
    }

    const id = `gb_${crypto.randomBytes(8).toString("hex")}`;
    const now = new Date();
    const authorName = session.user.name || session.user.email?.split("@")[0] || "访客";

    try {
        if (useSqlite) {
            await ensureSqliteAuthTables();
            await sqliteDb.insert(guestbookMessage).values({
                id,
                userId: session.user.id,
                authorName,
                body,
                createdAt: now,
            });
        } else {
            await db.insert(guestbookMessages).values({
                id,
                userId: session.user.id,
                authorName,
                body,
                createdAt: now,
            });
        }

        return NextResponse.json(
            {
                message: {
                    id,
                    userId: session.user.id,
                    authorName,
                    body,
                    createdAt: now.toISOString(),
                },
            },
            { status: 201 }
        );
    } catch (err) {
        console.error("POST /api/guestbook error:", err);
        return NextResponse.json({ error: "发表留言失败，请稍后重试" }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) {
        return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    const id = request.nextUrl.searchParams.get("id")?.trim();
    if (!id) {
        return NextResponse.json({ error: "缺少留言 ID" }, { status: 400 });
    }

    try {
        if (useSqlite) {
            await ensureSqliteAuthTables();
            const existing = await sqliteDb
                .select({ id: guestbookMessage.id, userId: guestbookMessage.userId })
                .from(guestbookMessage)
                .where(eq(guestbookMessage.id, id))
                .limit(1);
            if (existing.length === 0) {
                return NextResponse.json({ error: "留言不存在" }, { status: 404 });
            }
            if (existing[0].userId !== session.user.id) {
                return NextResponse.json({ error: "只能删除自己的留言" }, { status: 403 });
            }
            await sqliteDb.delete(guestbookMessage).where(eq(guestbookMessage.id, id));
        } else {
            const existing = await db
                .select({ id: guestbookMessages.id, userId: guestbookMessages.userId })
                .from(guestbookMessages)
                .where(eq(guestbookMessages.id, id))
                .limit(1);
            if (existing.length === 0) {
                return NextResponse.json({ error: "留言不存在" }, { status: 404 });
            }
            if (existing[0].userId !== session.user.id) {
                return NextResponse.json({ error: "只能删除自己的留言" }, { status: 403 });
            }
            await db.delete(guestbookMessages).where(eq(guestbookMessages.id, id));
        }

        return NextResponse.json({ ok: true });
    } catch (err) {
        console.error("DELETE /api/guestbook error:", err);
        return NextResponse.json({ error: "删除留言失败" }, { status: 500 });
    }
}
