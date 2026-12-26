#!/usr/bin/env python3
"""
公众号 -> 博客增量同步桥梁：wechat-publisher -> my-personal-blog/content/wechat
特性：
- 按正文 SHA-256 与规范化标题双重去重，杜绝一稿多份
- 自动补全缺失的 date（取文件修改时间）、digest、category、author
- 支持 --dry-run（仅预览不写入）和 --limit N（限制单专栏新增篇数）
"""

import argparse
import hashlib
import os
import re
from datetime import datetime
from pathlib import Path
from typing import Dict, Set, Tuple

WECHAT_DOCS_ROOT = Path("/Users/ax/wechat-publisher/wechat/documents")
BLOG_CONTENT_ROOT = Path("/Users/ax/Documents/GitHub/my-personal-blog/content/wechat")

CATEGORY_MAPPING = {
    "AI流习社": {"slug": "ai_flow_club", "tag": "AI Tech", "name": "AI 流习社"},
    "开源智核": {"slug": "open_source_core", "tag": "Open Source", "name": "开源智核"},
    "平凡日子记": {"slug": "ordinary_life", "tag": "Life & Tech", "name": "平凡日子记"},
    "美丽好风景": {"slug": "scenery_media", "tag": "Visual Media", "name": "美丽好风景"},
    "零更_PromptBook": {"slug": "prompt_book", "tag": "Prompt Protocol", "name": "零更 PromptBook"},
    "fluent fan": {"slug": "fluent_fan", "tag": "Fluent Fan", "name": "Fluent Fan"},
    "初心录": {"slug": "original_mind", "tag": "Mindset", "name": "初心录"},
}

def sanitize_filename(filename: str) -> str:
    clean = re.sub(r'[\\/*?:"<>| ]+', '_', filename)
    return clean

def split_frontmatter(raw: str) -> Tuple[str, str]:
    raw = raw.lstrip("\ufeff")
    if raw.startswith("---\n") or raw.startswith("---\r\n"):
        parts = re.split(r"\r?\n---\r?\n", raw, maxsplit=1)
        if len(parts) == 2:
            fm = parts[0].split("---", 1)[1].strip("\r\n")
            return fm, parts[1]
    return "", raw

def normalize_title(title: str) -> str:
    return re.sub(r"[\s\W_]+", "", title.lower())

def body_hash(body: str) -> str:
    normalized = re.sub(r"\s+", " ", body).strip()
    return hashlib.sha256(normalized.encode("utf-8", errors="ignore")).hexdigest()

def yaml_escape(val: str) -> str:
    return val.replace("\\", "\\\\").replace('"', '\\"').replace("\n", " ").strip()

def enrich_article(raw: str, stem: str, mtime: float, cat_info: dict) -> Tuple[str, str, str]:
    fm, body = split_frontmatter(raw)
    title = stem
    date_str = datetime.fromtimestamp(mtime).strftime("%Y-%m-%d")

    has_title = bool(re.search(r"^title\s*:", fm, re.M))
    has_date = bool(re.search(r"^date\s*:", fm, re.M))
    has_category = bool(re.search(r"^category\s*:", fm, re.M))
    has_author = bool(re.search(r"^author\s*:", fm, re.M))
    has_digest = bool(re.search(r"^digest\s*:", fm, re.M))

    if has_title:
        m = re.search(r'^title\s*:\s*["\']?(.+?)["\']?\s*$', fm, re.M)
        if m:
            title = m.group(1).strip()
    else:
        for line in body.splitlines():
            lc = line.strip()
            if lc.startswith("# "):
                title = lc[2:].strip()
                break

    # Build digest from plain text if missing
    plain = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", body)
    plain = re.sub(r"[#*`>\-\[\]()!]", " ", plain)
    plain = re.sub(r"\s+", " ", plain).strip()
    digest = plain[:140] + ("..." if len(plain) > 140 else "")

    additions = []
    if not has_title:
        additions.append(f'title: "{yaml_escape(title)}"')
    if not has_author:
        additions.append(f'author: "{yaml_escape(cat_info["name"])}"')
    if not has_date:
        additions.append(f'date: "{date_str}"')
    if not has_category:
        additions.append(f'category: "{yaml_escape(cat_info["name"])}"')
    if not has_digest and digest:
        additions.append(f'digest: "{yaml_escape(digest)}"')

    if fm:
        new_fm = fm + ("\n" + "\n".join(additions) if additions else "")
    else:
        new_fm = "\n".join(additions + [f'tags: ["{cat_info["tag"]}", "WeChat Matrix"]'])

    final_doc = f"---\n{new_fm}\n---\n\n{body.lstrip()}"
    return final_doc, title, body_hash(body)

def collect_existing(dest_dir: Path) -> Tuple[Set[str], Set[str]]:
    hashes: Set[str] = set()
    titles: Set[str] = set()
    if not dest_dir.exists():
        return hashes, titles
    for fp in dest_dir.glob("*.md"):
        try:
            raw = fp.read_text(encoding="utf-8", errors="ignore")
            fm, body = split_frontmatter(raw)
            hashes.add(body_hash(body))
            m = re.search(r'^title\s*:\s*["\']?(.+?)["\']?\s*$', fm, re.M)
            if m:
                titles.add(normalize_title(m.group(1)))
        except Exception:
            continue
    return hashes, titles

def sync_articles(dry_run: bool = False, limit_per_channel: int = 0) -> int:
    mode = "[DRY-RUN] " if dry_run else ""
    print(f"{mode}🚀 开始执行公众号 -> 博客增量去重同步: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

    if not WECHAT_DOCS_ROOT.exists():
        print(f"❌ 源目录不存在: {WECHAT_DOCS_ROOT}")
        return 0

    total_added = 0
    total_skipped = 0
    stats: Dict[str, Tuple[int, int]] = {}

    for src_name, cat_info in CATEGORY_MAPPING.items():
        src_dir = WECHAT_DOCS_ROOT / src_name
        dest_dir = BLOG_CONTENT_ROOT / cat_info["slug"]
        if not src_dir.exists():
            continue

        dest_dir.mkdir(parents=True, exist_ok=True)
        existing_hashes, existing_titles = collect_existing(dest_dir)

        candidates = sorted(
            [p for p in src_dir.glob("*.md") if p.is_file()],
            key=lambda p: p.stat().st_mtime,
            reverse=True,
        )

        added = 0
        skipped = 0
        for fp in candidates:
            if limit_per_channel and added >= limit_per_channel:
                break
            try:
                raw = fp.read_text(encoding="utf-8", errors="ignore")
                mtime = fp.stat().st_mtime
                doc, title, h = enrich_article(raw, fp.stem, mtime, cat_info)
                nt = normalize_title(title)
                if h in existing_hashes or (nt and nt in existing_titles):
                    skipped += 1
                    continue

                target_name = sanitize_filename(fp.name)
                dest_fp = dest_dir / target_name
                if dest_fp.exists():
                    skipped += 1
                    continue

                if not dry_run:
                    dest_fp.write_text(doc, encoding="utf-8")

                existing_hashes.add(h)
                if nt:
                    existing_titles.add(nt)
                added += 1
                print(f"  + [{cat_info['slug']}] {target_name} — {title[:42]}")
            except Exception as e:
                print(f"  ⚠️ 失败 [{fp.name}]: {e}")

        stats[cat_info["slug"]] = (added, skipped)
        total_added += added
        total_skipped += skipped

    print("\n📊 同步统计:")
    for slug, (a, s) in stats.items():
        print(f"  - {slug}: 新增 {a} 篇, 跳过重复/已存在 {s} 篇")
    print(f"✅ {mode}完成！共新增 {total_added} 篇，去重跳过 {total_skipped} 篇。")
    return total_added

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="仅预览不写入")
    parser.add_argument("--limit", type=int, default=0, help="每个专栏最多新增篇数 (0=不限)")
    args = parser.parse_args()
    sync_articles(dry_run=args.dry_run, limit_per_channel=args.limit)
