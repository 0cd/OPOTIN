"""
Crawl https://opiskelijanopas.tuni.fi/en/tamk (same domain + path),
extract main text, and save JSON chunks for RAG.

Install:
  pip install requests beautifulsoup4 lxml tqdm
"""
import json
import re
import time
from collections import deque
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup
from tqdm import tqdm


START_URL = "https://opiskelijanopas.tuni.fi/en/tamk"
ALLOW_PREFIX = "https://opiskelijanopas.tuni.fi/en/tamk"

SLEEP_SEC = 0.1
TIMEOUT_SEC = 30
MIN_TEXT_LEN = 400

# Optional safety limit (set to None to crawl everything)
MAX_PAGES = None  # e.g. 500


session = requests.Session()
session.headers.update({"User-Agent": "TAMK-Guide-Crawler/1.0"})


def clean_text(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


def extract_main_text(html: str) -> str:
    soup = BeautifulSoup(html, "lxml")
    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()

    main = soup.find("main") or soup.body or soup
    text = main.get_text(separator="\n")
    lines = [clean_text(x) for x in text.splitlines()]
    lines = [x for x in lines if x]
    return "\n".join(lines)


def get_title(html: str) -> str:
    soup = BeautifulSoup(html, "lxml")
    if soup.title and soup.title.string:
        return soup.title.string.strip()
    return ""


def get_links(html: str, base_url: str):
    soup = BeautifulSoup(html, "lxml")
    out = set()
    for a in soup.find_all("a", href=True):
        href = urljoin(base_url, a["href"])
        href = href.split("#", 1)[0]  # drop anchors
        if href.startswith(ALLOW_PREFIX):
            out.add(href)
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

    # tqdm progress bar: total is unknown at start, we update dynamically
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

            # show current URL in the progress bar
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
            else:
                docs.append({"url": url, "title": get_title(html), "text": text})
                stats["saved"] += 1

            # discover more links
            new_links = 0
            for link in get_links(html, url):
                if link not in seen:
                    queue.append(link)
                    new_links += 1

            stats["discovered"] += new_links
            # update tqdm "total" so the bar doesn't instantly finish
            if pbar.total < stats["discovered"]:
                pbar.total = stats["discovered"]
                pbar.refresh()

            # periodic status log every ~5 seconds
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

    out_file = "tamk_guide_chunks.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(docs, f, ensure_ascii=False, indent=2)

    elapsed = time.time() - start_time
    print("\nDone.")
    print(f"Fetched: {stats['fetched']}")
    print(f"Saved:   {stats['saved']}")
    print(f"Seen:    {len(seen)}")
    print(f"Queue:   {len(queue)}")
    print(f"Time:    {elapsed:.1f} sec")
    print(f"Wrote:   {out_file}")


if __name__ == "__main__":
    main()