import fs from "fs";
import path from "path";
import Link from "next/link";
import { ArrowLeft, Clock, Book } from "lucide-react";
import matter from "gray-matter";
import ReactMarkdown from "react-markdown";

export default async function ChapterPage({ params }: { params: Promise<{ book: string; chapter: string[] }> }) {
    const { book: encodedBook, chapter: encodedChapter } = await params;
    const book = decodeURIComponent(encodedBook);
    const chapter = encodedChapter.map((segment) => decodeURIComponent(segment));
    const chapterSlug = chapter.join("/");

    let filePath = path.join(process.cwd(), "content/小说", book, `${chapterSlug}.md`);
    if (!fs.existsSync(filePath)) {
        filePath = path.join(process.cwd(), "content/小说", book, `${chapterSlug}.txt`);
    }

    if (!fs.existsSync(filePath)) {
        return (
            <div className="p-16 text-center rounded-3xl glass-card text-[var(--text-secondary)]">
                章节未找到
            </div>
        );
    }

    const fileContents = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(fileContents);
    const title = (data.title as string) || chapter[chapter.length - 1];
    const date = (data.date as string) || "馆藏章节";

    return (
        <article className="max-w-3xl mx-auto py-4 space-y-8 animate-fade-in">
            <Link
                href={`/library/${book}`}
                className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors"
            >
                <ArrowLeft size={14} /> 返回目录
            </Link>

            <div className="p-6 md:p-10 rounded-[2rem] glass-card space-y-8">
                <header className="pb-6 border-b border-[var(--border)] space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold-accent)]/10 text-[var(--gold-accent)] text-[10px] font-black uppercase tracking-widest">
                        <Book size={12} /> {book}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight text-[var(--text-primary)] leading-tight">
                        {title}
                    </h1>
                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]/75 font-medium">
                        <Clock size={13} className="text-[var(--gold-accent)]" />
                        <span>{date}</span>
                    </div>
                </header>

                <div className="article-prose">
                    <ReactMarkdown>{content}</ReactMarkdown>
                </div>
            </div>

            <footer className="pt-4 text-center">
                <p className="text-xs text-[var(--text-secondary)]/60 italic">
                    本章完 — 收录于「以安为心，以序为行」书阁
                </p>
            </footer>
        </article>
    );
}
