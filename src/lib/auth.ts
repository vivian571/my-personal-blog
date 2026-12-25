import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./schema";
import { sqliteDb, user, session, account, verification } from "./auth-sqlite";

const dbUrl = process.env.DATABASE_URL || "";
const isLocalUnreachablePg =
    !dbUrl ||
    dbUrl.includes("localhost:5432") ||
    dbUrl.includes("127.0.0.1:5432");

const socialProviders: Record<string, { clientId: string; clientSecret: string }> = {};
if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    socialProviders.github = {
        clientId: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
    };
}
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    socialProviders.google = {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
}

const trustedOrigins = Array.from(
    new Set(
        [
            "http://localhost:3000",
            "http://localhost:3005",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:3005",
            process.env.BETTER_AUTH_URL,
        ].filter(Boolean) as string[]
    )
);

export const auth = betterAuth({
    database: isLocalUnreachablePg
        ? drizzleAdapter(sqliteDb, {
              provider: "sqlite",
              schema: { user, session, account, verification },
          })
        : drizzleAdapter(db, {
              provider: "pg",
              schema: { ...schema },
          }),
    emailAndPassword: {
        enabled: true,
        autoSignIn: true,
    },
    trustedOrigins,
    socialProviders,
});
