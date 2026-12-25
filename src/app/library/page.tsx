import Link from "next/link";
import fs from "fs";
import path from "path";
import { ArrowLeft, ArrowRight, Book, Library as LibraryIcon } from "lucide-react";

export const dynamic = "force-dynamic";

interface BookItem {
    slug: string;
    title: string;
    chapters: number;
    type: string;
}

function countChapters(dir: string): number {
    let count = 0;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stats = fs.statSync(fullPath);
        if (stats.isDirectory()) {
            count += countChapters(fullPath);
        } else if (item.endsWith(".txt") || item.endsWith(".md")) {
            count++;
        }
    }
    return count;
}

function getBooks(): BookItem[] {
    const novelsDirectory = path.join(process.cwd(), "content/小说");
    if (!fs.existsSync(novelsDirectory)) return [];

    const items = fs.readdirSync(novelsDirectory);
    return items
        .map((item): BookItem | null => {
            const fullPath = path.join(novelsDirectory, item);
            const stats = fs.statSync(fullPath);
            if (stats.isDirectory() && !item.startsWith(".")) {
                return {
                    slug: item,
                    title: item.replace(/_\d+_\d+$/, ""),
                    chapters: countChapters(fullPath),
                    type: "长篇馆藏",
                };
            }
            return null;
        })
        .filter((b): b is BookItem => b !== null);
}

export default function LibraryPage() {
    const books = getBooks();

    return (
        <div className="space-y-12 py-4 animate-fade-in">
            <header className="space-y-4 border-b border-[var(--border)] pb-8">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors"
                >
                    <ArrowLeft size={14} /> 返回首页
                </Link>
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--gold-accent)]/15 border border-[var(--gold-accent)]/30 text-[var(--gold-accent)] flex items-center justify-center">
                        <LibraryIcon size={24} />
                    </div>
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-[var(--text-primary)]">书阁</h1>
                        <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                            Library — 系统知识库与长篇叙事馆藏（共 {books.length} 部）
                        </p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {books.map((book) => (
                    <Link
                        key={book.slug}
                        href={`/library/${book.slug}`}
                        className="group p-6 rounded-3xl flex flex-col justify-between bg-[var(--card)] border border-[var(--border)] hover:border-[var(--gold-accent)]/60 transition-all shadow-paper-sm gap-6"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="w-10 h-10 rounded-xl bg-[var(--gold-accent)]/10 text-[var(--gold-accent)] flex items-center justify-center">
                                    <Book size={20} />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-[var(--background)] border border-[var(--border)] text-[var(--text-secondary)]">
                                    {book.chapters} 章节
                                </span>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]/50">
                                    {book.type}
                                </span>
                                <h2 className="text-xl font-black text-[var(--text-primary)] mt-1 group-hover:text-[var(--gold-accent)] transition-colors">
                                    {book.title}
                                </h2>
                            </div>
                        </div>

                        <div className="inline-flex items-center justify-between px-4 py-2.5 rounded-2xl bg-[var(--background)] border border-[var(--border)] text-xs font-black text-[var(--text-primary)] group-hover:bg-[var(--gold-accent)] group-hover:text-[var(--gold-accent-fg)] group-hover:border-[var(--gold-accent)] transition-all">
                            <span>开始阅读</span>
                            <ArrowRight size={14} />
                        </div>
                    </Link>
                ))}

                {books.length === 0 && (
                    <div className="col-span-full py-20 text-center text-[var(--text-secondary)]/50 border border-dashed border-[var(--border)] rounded-3xl">
                        书阁暂未收录长篇内容。
                    </div>
                )}
            </div>
        </div>
    );
}
