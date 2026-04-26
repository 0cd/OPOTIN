"""
Crawl https://www.koppari.fi/tamk/?lang=en (same domain + path),
extract main text, and save JSON chunks for RAG.

Install:
  pip install requests beautifulsoup4 lxml tqdm
"""
import json
import re
import time
from collections import deque
from urllib.parse import urljoin, urlparse, parse_qs, urlencode, urlunparse

import requests
from bs4 import BeautifulSoup
from tqdm import tqdm


START_URL = "https://www.koppari.fi/tamk/?lang=en"
ALLOW_PREFIX = "https://www.koppari.fi"

# Only follow URLs that contain these path segments (keeps us in TAMK section)
REQUIRED_PATH_SEGMENTS = ["/tamk"]

# Force English by ensuring lang=en is always appended
FORCE_LANG = "en"

SLEEP_SEC = 0.5          # koppari.fi is a smaller site, be polite
TIMEOUT_SEC = 30
MIN_TEXT_LEN = 200       # lower threshold — some pages are short but valuable

# Optional safety limit (set to None to crawl everything)
MAX_PAGES = None


session = requests.Session()
session.headers.update({
    "User-Agent": "Koppari-RAG-Crawler/1.0",
    "Accept-Language": "en-US,en;q=0.9",
})


def enforce_english(url: str) -> str:
    """Ensure every URL has lang=en so we always get English content."""
    parsed = urlparse(url)
    params = parse_qs(parsed.query, keep_blank_values=True)
    params["lang"] = [FORCE_LANG]
    new_query = urlencode({k: v[0] for k, v in params.items()})
    return urlunparse(parsed._replace(query=new_query))


def clean_text(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


def extract_main_text(html: str) -> str:
    soup = BeautifulSoup(html, "lxml")

    # Remove noise elements
    for tag in soup(["script", "style", "noscript", "header", "footer",
                     "nav", "aside", "form", "iframe"]):
        tag.decompose()

    # koppari.fi uses WordPress — try common content containers first
    main = (
        soup.find("article")
        or soup.find("div", class_=re.compile(r"entry-content|post-content|page-content|site-content", re.I))
        or soup.find("main")
        or soup.body
        or soup
    )

    # Extract structured text: headings labelled, lists preserved
    chunks = []
    for el in main.find_all(["h1","h2","h3","h4","h5","h6","p","li","td","th"], recursive=True):
        text = clean_text(el.get_text(separator=" "))
        if not text:
            continue
        if el.name in ["h1","h2","h3","h4","h5","h6"]:
            chunks.append(f"\n## {text}")
        elif el.name in ["td","th"]:
            chunks.append(f"| {text} |")
        else:
            chunks.append(text)

    return "\n".join(chunks)


def get_title(html: str) -> str:
    soup = BeautifulSoup(html, "lxml")
    # Try og:title first (often cleaner on WordPress sites)
    og = soup.find("meta", property="og:title")
    if og and og.get("content"):
        return og["content"].strip()
    if soup.title and soup.title.string:
        return soup.title.string.strip()
    return ""


def get_meta_description(html: str) -> str:
    soup = BeautifulSoup(html, "lxml")
    meta = soup.find("meta", attrs={"name": "description"})
    if meta and meta.get("content"):
        return meta["content"].strip()
    og = soup.find("meta", property="og:description")
    if og and og.get("content"):
        return og["content"].strip()
    return ""


def get_links(html: str, base_url: str):
    soup = BeautifulSoup(html, "lxml")
    out = set()
    for a in soup.find_all("a", href=True):
        href = urljoin(base_url, a["href"])
        href = href.split("#", 1)[0]  # drop anchors

        if not href.startswith(ALLOW_PREFIX):
            continue

        parsed = urlparse(href)

        # Only follow paths that belong to the TAMK section
        if not any(seg in parsed.path for seg in REQUIRED_PATH_SEGMENTS):
            continue

        # Skip binary/media files
        if re.search(r"\.(pdf|jpg|jpeg|png|gif|svg|webp|mp4|zip|docx?|xlsx?)$",
                     parsed.path, re.I):
            continue

        out.add(enforce_english(href))
    return out


def is_html_response(resp: requests.Response) -> bool:
    ctype = resp.headers.get("Content-Type", "")
    return "text/html" in ctype.lower()


def main():
    seen = set()
    queue = deque([START_URL])
    docs = []

    stats = {
        "fetched": 0,
        "saved": 0,
        "skipped_short": 0,
        "skipped_nonhtml": 0,
        "http_error": 0,
        "exceptions": 0,
        "discovered": 1,
    }

    start_time = time.time()
    last_log = start_time

    pbar = tqdm(total=1, desc="Crawling", unit="page")

    try:
        while queue:
            if MAX_PAGES is not None and stats["fetched"] >= MAX_PAGES:
                print(f"\nReached MAX_PAGES={MAX_PAGES}. Stopping.")
                break

            url = queue.popleft()
            if url in seen:
                continue
            seen.add(url)

            pbar.set_postfix_str(f"saved={stats['saved']} queue={len(queue)}")
            pbar.set_description_str("Fetching")
            tqdm.write(f"GET {url}")

            try:
                resp = session.get(url, timeout=TIMEOUT_SEC)
            except Exception as e:
                stats["exceptions"] += 1
                tqdm.write(f"  !! EXCEPTION: {e}")
                continue

            stats["fetched"] += 1
            pbar.update(1)

            if resp.status_code != 200:
                stats["http_error"] += 1
                tqdm.write(f"  !! HTTP {resp.status_code} (skipping)")
                continue

            if not is_html_response(resp):
                stats["skipped_nonhtml"] += 1
                tqdm.write("  .. non-HTML content (skipping)")
                continue

            html = resp.text
            text = extract_main_text(html)

            if len(text) <= MIN_TEXT_LEN:
                stats["skipped_short"] += 1
                tqdm.write(f"  .. too short ({len(text)} chars), skipping")
            else:
                docs.append({
                    "url": url,
                    "title": get_title(html),
                    "description": get_meta_description(html),
                    "text": text,
                    "char_count": len(text),
                })
                stats["saved"] += 1

            # Discover more links
            new_links = 0
            for link in get_links(html, url):
                if link not in seen:
                    queue.append(link)
                    new_links += 1

            stats["discovered"] += new_links
            if pbar.total < stats["discovered"]:
                pbar.total = stats["discovered"]
                pbar.refresh()

            now = time.time()
            if now - last_log >= 5:
                elapsed = now - start_time
                speed = stats["fetched"] / elapsed if elapsed > 0 else 0
                tqdm.write(
                    f"[{elapsed:6.1f}s] fetched={stats['fetched']} saved={stats['saved']} "
                    f"seen={len(seen)} queue={len(queue)} speed={speed:.2f}/s "
                    f"http_err={stats['http_error']} exc={stats['exceptions']}"
                )
                last_log = now

            time.sleep(SLEEP_SEC)

    finally:
        pbar.close()

    out_file = "koppari_tamk_chunks.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(docs, f, ensure_ascii=False, indent=2)

    elapsed = time.time() - start_time
    print("\n=== Done ===")
    print(f"Fetched:       {stats['fetched']}")
    print(f"Saved:         {stats['saved']}")
    print(f"Skipped short: {stats['skipped_short']}")
    print(f"HTTP errors:   {stats['http_error']}")
    print(f"Exceptions:    {stats['exceptions']}")
    print(f"Time:          {elapsed:.1f} sec")
    print(f"Output:        {out_file}")


if __name__ == "__main__":
    main()