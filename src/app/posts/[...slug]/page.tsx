import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import hljs from "highlight.js";
import { Metadata } from "next";
import React from "react";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ContentRenderer } from "@/components/ContentRenderer";
import { ArticleToc, TocItem } from "@/components/ArticleToc";
import { CopyLinkButton } from "@/components/CopyLinkButton";

interface PostData {
  title: string;
  date: string;
  author: string;
  digest?: string;
  readMins: number;
  contentHtml: string;
  toc: TocItem[];
  slug: string;
  isPaid: boolean;
  price: number;
}

type Params = {
  slug: string[];
};

type Props = {
  params: Promise<Params>;
};

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
  const files = fs.readdirSync(dirPath);
  files.forEach(function (file) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else if (file.endsWith(".md")) {
      arrayOfFiles.push(fullPath);
    }
  });
  return arrayOfFiles;
}

function decodeEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x3C;/g, "<")
    .replace(/&#x3E;/g, ">");
}

function enhanceHtml(rawHtml: string): { enhancedHtml: string; toc: TocItem[] } {
  // 1. Server-side syntax highlighting with highlight.js
  let enhanced = rawHtml.replace(
    /<pre><code(?: class="language-([a-zA-Z0-9_+-]+)")?>([\s\S]*?)<\/code><\/pre>/g,
    (_, lang: string | undefined, code: string) => {
      const decoded = decodeEntities(code);
      try {
        if (lang && hljs.getLanguage(lang)) {
          const highlighted = hljs.highlight(decoded, { language: lang }).value;
          return `<pre><code class="hljs language-${lang}">${highlighted}</code></pre>`;
        }
        const auto = hljs.highlightAuto(decoded);
        return `<pre><code class="hljs ${auto.language ? `language-${auto.language}` : ""}">${auto.value}</code></pre>`;
      } catch {
        return `<pre><code class="hljs">${code}</code></pre>`;
      }
    }
  );

  // 2. Inject unique anchor IDs and extract h2/h3 TOC items
  const toc: TocItem[] = [];
  const seenIds = new Map<string, number>();

  enhanced = enhanced.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, levelStr: string, innerHtml: string) => {
    const level = Number(levelStr) as 2 | 3;
    const text = decodeEntities(innerHtml.replace(/<[^>]+>/g, "")).trim();
    if (!text) return `<h${level}>${innerHtml}</h${level}>`;

    const baseId = `sec-${text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 48)}` || `sec-${toc.length + 1}`;

    const count = seenIds.get(baseId) || 0;
    seenIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count}`;

    toc.push({ id, text, level });
    return `<h${level} id="${id}">${innerHtml}</h${level}>`;
  });

  return { enhancedHtml: enhanced, toc };
}

const contentDirectory = path.join(process.cwd(), "content");

export async function generateStaticParams() {
  if (!fs.existsSync(contentDirectory)) return [];
  const filePaths = getAllFiles(contentDirectory);
  return filePaths.map((filePath) => {
    const relativePath = path.relative(contentDirectory, filePath).replace(/\\/g, "/");
    const pathSlug = relativePath.replace(/\.md$/, "");
    const fileContents = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
    const { data } = matter(fileContents);

    return {
      slug: (data.slug || pathSlug).split("/"),
    };
  });
}

async function getPostData(slugArray: string[]): Promise<PostData | null> {
  const slug = decodeURIComponent(slugArray.join("/"));
  const flatSlug = decodeURIComponent(slugArray[slugArray.length - 1]);

  if (!fs.existsSync(contentDirectory)) return null;
  const filePaths = getAllFiles(contentDirectory);
  const fullPath = filePaths.find((filePath) => {
    const relativePath = path.relative(contentDirectory, filePath).replace(/\\/g, "/");
    const pathSlug = relativePath.replace(/\.md$/, "");
    const fileName = path.basename(filePath, ".md");

    const fileContents = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
    const { data } = matter(fileContents);
    const definedSlug = data.slug || pathSlug;

    return (
      definedSlug === slug ||
      pathSlug === slug ||
      fileName === slug ||
      definedSlug.toLowerCase() === slug.toLowerCase() ||
      pathSlug.toLowerCase() === slug.toLowerCase() ||
      fileName.toLowerCase() === flatSlug.toLowerCase()
    );
  });

  if (!fullPath) return null;

  const stat = fs.statSync(fullPath);
  const fileContents = fs.readFileSync(fullPath, "utf8").replace(/^\uFEFF/, "");
  const matterResult = matter(fileContents);

  const processedContent = await remark().use(html).process(matterResult.content);
  const { enhancedHtml, toc } = enhanceHtml(processedContent.toString());

  const plain = matterResult.content.replace(/[#*`>\-\[\]!()]/g, " ").replace(/\s+/g, " ").trim();
  const readMins = Math.max(1, Math.round(plain.length / 400));
  const rawDate = matterResult.data.date ? new Date(matterResult.data.date) : stat.mtime;
  const safeDate = Number.isNaN(rawDate.getTime()) ? stat.mtime.toISOString() : rawDate.toISOString();

  return {
    slug,
    contentHtml: enhancedHtml,
    toc,
    title: (matterResult.data.title as string) || (matterResult.data.name as string) || path.basename(fullPath, ".md"),
    date: safeDate,
    author: (matterResult.data.author as string) || "以安为心，以序为行",
    digest: matterResult.data.digest as string | undefined,
    readMins,
    isPaid: matterResult.data.isPaid === true || matterResult.data.isPaid === "true",
    price: parseInt(matterResult.data.price || "0", 10),
  };
}

export async function generateMetadata(props: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await props.params;
  const postData = await getPostData(slug);
  if (!postData) return { title: "文章未找到" };
  return {
    title: `${postData.title} | 以安为心，以序为行`,
    description: postData.digest,
  };
}

export default async function PostPage(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  const postData = await getPostData(slug);
  if (!postData) notFound();

  const backHref = slug[0] === "wechat" && slug[1] ? `/wechat/${slug[1]}` : "/";
  const backLabel = slug[0] === "wechat" ? "返回专栏列表" : "返回首页";

  return (
    <div className="py-4">
      <ReadingProgress />
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--gold-accent)] transition-colors"
        >
          <ArrowLeft size={15} /> {backLabel}
        </Link>
        <CopyLinkButton />
      </div>

      <div className="flex flex-col xl:flex-row items-start gap-10">
        <main className="flex-1 min-w-0 w-full">
          <article className="p-6 md:p-10 rounded-[2rem] glass-card">
            <header className="mb-8 pb-8 border-b border-[var(--border)] space-y-5">
              <h1 className="text-3xl md:text-4xl font-black tracking-tight text-[var(--text-primary)] leading-tight">
                {postData.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]/80 font-medium">
                <span className="inline-flex items-center gap-1.5 text-[var(--gold-accent)] font-bold">
                  <User size={13} /> {postData.author}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={13} />
                  {new Date(postData.date).toLocaleDateString("zh-CN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} /> 约 {postData.readMins} 分钟阅读
                </span>
              </div>

              {postData.digest && (
                <div className="p-5 rounded-2xl bg-[var(--background)]/70 border border-[var(--border)] border-l-4 border-l-[var(--gold-accent)] text-sm text-[var(--text-secondary)] leading-relaxed">
                  {postData.digest}
                </div>
              )}
            </header>

            <ArticleToc items={postData.toc} />

            <div className="article-prose">
              <ContentRenderer
                contentHtml={postData.contentHtml}
                isPaid={postData.isPaid}
                price={postData.price}
                articleId={postData.slug}
                title={postData.title}
              />
            </div>
          </article>

          <footer className="mt-8 pt-6 flex flex-wrap justify-between items-center gap-4">
            <Link
              href={backHref}
              className="px-5 py-2.5 glass-card rounded-2xl text-xs font-bold text-[var(--text-primary)] hover:border-[var(--gold-accent)] hover:text-[var(--gold-accent)] transition-colors"
            >
              ← {backLabel}
            </Link>
            <div className="flex items-center gap-3">
              <CopyLinkButton />
              <Link
                href="/guestbook"
                className="px-5 py-2.5 bg-[var(--gold-accent)] text-[var(--gold-accent-fg)] rounded-2xl text-xs font-black hover:opacity-90 transition-opacity"
              >
                去留言板交流
              </Link>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
