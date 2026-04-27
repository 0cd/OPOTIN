"""
Reads koppari_tamk_chunks.json + tamk_guide_chunks.json,
deduplicates, categorizes by topic, and writes one PDF per category.

Works with BOTH chunk formats:
  • Old format (one entry per page): {title, url, text, description, char_count}
  • New format (one entry per chunk): {chunk_id, url, title, section, text, chunk_index, total_chunks}

In the PDF every piece of information shows its exact source URL so the
chatbot can cite the original page after answering.

Install:
  pip install reportlab
"""

import json
import re
import os
from pathlib import Path
from collections import defaultdict
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.lib.enums import TA_LEFT
from reportlab.lib import colors

# ── CONFIG ────────────────────────────────────────────────────────────────────

_HERE = Path(__file__).parent

INPUT_FILES = [
    str(_HERE / "koppari_tamk_chunks.json"),
    str(_HERE / "tamk_guide_chunks.json"),
]

OUTPUT_DIR = str(_HERE / "pdfs")
MIN_TEXT_LEN = 80   # drop chunks shorter than this after cleaning

# ── CATEGORY RULES ────────────────────────────────────────────────────────────
# Order matters: first match wins. Each entry: (filename, label, keyword list)

CATEGORIES = [
    ("01_new_students",          "New Students & Getting Started", [
        "new student", "register as", "accept your study", "for new student",
        "orientation", "first steps", "welcome week", "good to know at beginning",
        "goin'", "student tutor", "initial study guidance", "original document",
        "new bachelor", "new transfer", "new professional", "open uas route",
        "living in tampere", "travelling to tampere", "immigration", "residence permit",
        "personal identity code", "bank account", "health insurance for new",
    ]),
    ("02_academic_studies",      "Academic Studies & Regulations", [
        "structure of studies", "curricula", "credit transfer", "personal study plan",
        "psp", "studying language", "online studies", "learning project",
        "rdi project", "open university", "academic calendar", "teaching schedule",
        "old study guide", "studying and participation", "retake of course",
        "improvement of grade", "guidelines for student assessment", "degree regulation",
        "laws and regulation", "student rights and obligation", "academic ethics",
        "data protection", "enrolment", "enroll", "study right", "right to study",
        "time limit", "returning to study", "changing the degree", "dropping out",
        "report guide", "wihi", "transcript of record", "student's forms",
        "document copies", "information service", "ai as a support", "how to use ai",
        "pakki", "academic tutor", "service point", "student counsellor",
        "guidance and counselling service",
    ]),
    ("03_thesis_and_graduation", "Thesis, Graduation & Certificates", [
        "thesis", "graduation", "graduate", "degree certificate", "check-list for grad",
        "graduation schedule", "graduation ceremony", "avop", "separate certificate",
        "publicity of thesis", "article-based thesis", "originality of thesis",
        "exam", "electronic exam", "individual arrangement", "scholarship for graduate",
        "life-long learning", "further studies",
    ]),
    ("04_support_and_wellbeing", "Student Support & Wellbeing", [
        "wellbeing", "well-being", "study ability", "study skills", "sparris",
        "motivation", "time management", "self-management", "difficulties in learning",
        "distance learning", "self-study material", "early support", "ote studies",
        "peer support", "peer coaching", "parvi", "special education",
        "accessibility", "individual study arrangement", "koppari",
        "find help", "all services",
    ]),
    ("05_health_and_crisis",     "Health Services & Crisis Support", [
        "fshs", "yths", "health care", "health service", "student health",
        "crisis", "mental health", "mielen", "nyyti", "osviitta",
        "helpline", "helsinkimissio", "substance abuse", "addiction",
        "harassment", "bullying", "equality", "inappropriate conduct",
        "safer space", "equality and equity",
    ]),
    ("06_housing",               "Housing & Accommodation", [
        "toas", "poas", "vts", "housing", "accommodation", "student housing",
        "student apartment",
    ]),
    ("07_financial",             "Financial Aid & Fees", [
        "kela", "financial aid", "financial and debt", "debt counselling",
        "tuition fee", "scholarship", "study allowance", "grant", "student benefit",
        "social counselling", "counselling point of social",
    ]),
    ("08_internationalisation",  "Internationalisation & Exchange", [
        "exchange stud", "exchange period", "studying abroad", "study abroad",
        "incoming exchange", "outgoing", "bip exchange", "trainee exchange",
        "international trainee", "international student exchange",
        "learning agreement", "preliminary study plan", "double and joint degree",
        "benefits of international", "exchange student",
        "non-degree student", "cross-institutional", "club international",
        "international tampere skills", "international tutoring",
        "international business",
    ]),
    ("09_career_and_internship", "Career Services & Internships", [
        "career service", "career counsel", "career planning", "career event",
        "job search", "internship", "jobteaser", "entrepreneurship",
        "start-up", "innovation", "graduates in working life",
        "co-operation with industry", "finding a job", "study & stay",
        "projects supporting job",
    ]),
    ("10_campus_and_it",         "Campus, Facilities & IT", [
        "campus", "restaurant", "fablab", "parking", "opening hours",
        "smoke-free", "virtual access card", "study facilit", "studying facilit",
        "service request", "premises", "it helpdesk", "it service",
        "information security", "tuudo", "pakki",
    ]),
    ("11_sports_and_activities", "Sports, Clubs & Student Life", [
        "sportuni", "sport", "exercise", "break pro", "athletics",
        "club", "association", "tamko", "tolu", "hubs", "connecting point",
        "opiskelijan tampere", "student ambassador", "student represent",
        "feedback on education", "statutory", "pastor", "chaplain",
    ]),
    ("12_safety_and_conduct",    "Safety, Security & Code of Conduct", [
        "safety", "security", "emergenc", "accident insurance",
        "code of conduct", "osaava", "incident", "safer space",
        "failure notice",
    ]),
]

FALLBACK_CATEGORY = ("00_general", "General Information")


# ── TEXT HELPERS ──────────────────────────────────────────────────────────────

def clean_text(text: str) -> str:
    """Remove excessive whitespace and duplicate lines."""
    seen: set[str] = set()
    cleaned = []
    for line in text.splitlines():
        line = re.sub(r"\s+", " ", line).strip()
        if not line or line in seen:
            continue
        seen.add(line)
        cleaned.append(line)
    return "\n".join(cleaned)


def normalise_title(title: str) -> str:
    for suffix in [" - Koppari TAMK", " | TAMK", " | Tampere Universities"]:
        title = title.replace(suffix, "")
    return title.strip()


def xml_escape(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# ── CATEGORISATION ────────────────────────────────────────────────────────────

def categorise(title: str, section: str, text: str) -> str:
    # Use title + section heading + first 600 chars of text for matching
    combined = (title + " " + section + " " + text[:600]).lower()
    for filename, _, keywords in CATEGORIES:
        for kw in keywords:
            if kw.lower() in combined:
                return filename
    return FALLBACK_CATEGORY[0]


# ── LOADING & DEDUPLICATION ───────────────────────────────────────────────────

def is_new_format(doc: dict) -> bool:
    """New format has chunk_id; old format has char_count at page level."""
    return "chunk_id" in doc


def load_and_deduplicate(files: list[str]) -> list[dict]:
    """
    Load all JSON files and return a unified list of chunk dicts.

    Each returned dict always has:
      chunk_id  – stable unique key (for dedup)
      url       – source page the bot will cite        ← KEY FIELD
      title     – page title
      section   – section heading (empty string for old-format docs)
      text      – content text
    """
    raw: list[dict] = []
    for path in files:
        try:
            with open(path, encoding="utf-8") as f:
                raw.extend(json.load(f))
            print(f"  Loaded {path}")
        except FileNotFoundError:
            print(f"  WARNING: file not found — {path} (skipping)")

    seen_ids: set[str] = set()
    chunks: list[dict] = []

    for doc in raw:
        if is_new_format(doc):
            # ── New chunk format ──────────────────────────────────────────
            chunk_id = doc.get("chunk_id", "")
            if not chunk_id or chunk_id in seen_ids:
                continue
            seen_ids.add(chunk_id)

            text = clean_text(doc.get("text", ""))
            if len(text) < MIN_TEXT_LEN:
                continue

            chunks.append({
                "chunk_id": chunk_id,
                "url":      doc.get("url", ""),       # ← source for citation
                "title":    normalise_title(doc.get("title", "")),
                "section":  doc.get("section", ""),   # section heading
                "text":     text,
            })

        else:
            # ── Old page format (one entry = whole page) ──────────────────
            # Build a synthetic chunk_id from the URL so dedup still works
            url   = doc.get("url", "")
            title = normalise_title(doc.get("title", ""))
            if not title:
                continue

            chunk_id = f"legacy_{url}"
            if chunk_id in seen_ids:
                continue
            seen_ids.add(chunk_id)

            text = clean_text(doc.get("text", ""))
            if len(text) < MIN_TEXT_LEN:
                continue

            chunks.append({
                "chunk_id": chunk_id,
                "url":      url,                      # ← source for citation
                "title":    title,
                "section":  "",
                "text":     text,
            })

    return chunks


# ── PDF STYLES ────────────────────────────────────────────────────────────────

def build_styles():
    base = getSampleStyleSheet()

    cat_title = ParagraphStyle(
        "CatTitle",
        parent=base["Title"],
        fontSize=20, leading=26,
        textColor=colors.HexColor("#1a1a2e"),
        spaceAfter=6,
    )
    page_heading = ParagraphStyle(
        "PageHeading",
        parent=base["Heading2"],
        fontSize=13, leading=18,
        textColor=colors.HexColor("#16213e"),
        spaceBefore=16, spaceAfter=2,
    )
    # The URL printed under every block of content ← this is the citation link
    source_url = ParagraphStyle(
        "SourceURL",
        parent=base["Normal"],
        fontSize=7.5,
        textColor=colors.HexColor("#0055aa"),   # blue so it reads as a link
        spaceAfter=5,
    )
    section_heading = ParagraphStyle(
        "SectionHeading",
        parent=base["Normal"],
        fontSize=10, leading=14,
        textColor=colors.HexColor("#0f3460"),
        fontName="Helvetica-Bold",
        spaceBefore=6, spaceAfter=2,
    )
    body = ParagraphStyle(
        "Body",
        parent=base["Normal"],
        fontSize=9, leading=14,
        textColor=colors.HexColor("#222222"),
        spaceAfter=4,
        alignment=TA_LEFT,
    )
    chunk_label = ParagraphStyle(
        "ChunkLabel",
        parent=base["Normal"],
        fontSize=7,
        textColor=colors.HexColor("#aaaaaa"),
        spaceAfter=2,
    )
    return cat_title, page_heading, source_url, section_heading, body, chunk_label


# ── PDF CONTENT HELPERS ───────────────────────────────────────────────────────

def text_to_flowables(text: str, body_style, section_style) -> list:
    flowables = []
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith("## "):
            flowables.append(Paragraph(xml_escape(line[3:]), section_style))
        elif line.startswith("| ") and line.endswith(" |"):
            flowables.append(Paragraph("  " + xml_escape(line[2:-2]), body_style))
        else:
            flowables.append(Paragraph(xml_escape(line), body_style))
    return flowables


def write_pdf(filename: str, label: str, chunks: list) -> str:
    """
    Group chunks by source page (url) and render them.

    Layout per page:
      [Page Title]              ← Heading2
      Source: https://...       ← blue, the citation URL the bot will output
      ─────────────────────
        [section heading]       ← bold teal  (if present)
        paragraph text…
        paragraph text…
                                ← spacer between chunks of the same page
      ══════════════════════    ← thick rule between different pages
    """
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    path = os.path.join(OUTPUT_DIR, f"{filename}.pdf")

    doc = SimpleDocTemplate(
        path, pagesize=A4,
        leftMargin=2*cm, rightMargin=2*cm,
        topMargin=2.5*cm, bottomMargin=2.5*cm,
        title=label,
        author="TAMK Chatbot Knowledge Base",
    )

    (cat_title_style, page_heading_style,
     url_style, section_style, body_style, chunk_label_style) = build_styles()

    story = []

    # ── Category cover ──────────────────────────────────────────────────────
    story.append(Paragraph(xml_escape(label), cat_title_style))
    story.append(Paragraph(
        f"{len(chunks)} chunks from {len({c['url'] for c in chunks})} pages "
        f"· TAMK Student Knowledge Base",
        url_style,
    ))
    story.append(HRFlowable(
        width="100%", thickness=1.5,
        color=colors.HexColor("#1a1a2e"), spaceAfter=18,
    ))

    # ── Group chunks by URL so all content from the same page is together ──
    pages: dict[str, list[dict]] = defaultdict(list)
    page_order: list[str] = []
    for chunk in chunks:
        url = chunk["url"]
        if url not in pages:
            page_order.append(url)
        pages[url].append(chunk)

    for url in page_order:
        page_chunks = pages[url]
        title = page_chunks[0]["title"] or url

        # Page title heading
        story.append(Paragraph(xml_escape(title), page_heading_style))
        story.append(HRFlowable(
            width="100%", thickness=0.4,
            color=colors.HexColor("#cccccc"), spaceAfter=5,
        ))

        # Render each chunk under this page
        for i, chunk in enumerate(page_chunks):
            # Tiny chunk label (helps with debugging / traceability)
            story.append(Paragraph(
                f"chunk {chunk['chunk_id']}",
                chunk_label_style,
            ))

            story.extend(text_to_flowables(chunk["text"], body_style, section_style))

            # ── Source URL — printed under EACH chunk so the bot can cite it ──
            story.append(Paragraph(
                f"Source: {xml_escape(chunk['url'])}",
                url_style,
            ))
            story.append(Spacer(1, 8))

        # Thick separator between pages
        story.append(HRFlowable(
            width="100%", thickness=1.0,
            color=colors.HexColor("#888888"), spaceAfter=12,
        ))

    doc.build(story)
    return path


# ── MAIN ──────────────────────────────────────────────────────────────────────

def main() -> None:
    print("Loading and deduplicating chunks...")
    chunks = load_and_deduplicate(INPUT_FILES)
    print(f"  Total unique chunks: {len(chunks)}")
    print(f"  Unique source URLs:  {len({c['url'] for c in chunks})}")

    # Categorise each chunk
    buckets: dict[str, list[dict]] = defaultdict(list)
    for chunk in chunks:
        cat = categorise(chunk["title"], chunk["section"], chunk["text"])
        buckets[cat].append(chunk)

    label_lookup = {fn: lbl for fn, lbl, _ in CATEGORIES}
    label_lookup[FALLBACK_CATEGORY[0]] = FALLBACK_CATEGORY[1]

    print("\nCategory breakdown:")
    for cat_fn, cat_chunks in sorted(buckets.items()):
        urls = len({c["url"] for c in cat_chunks})
        print(f"  {cat_fn:40s} {len(cat_chunks):4d} chunks  ({urls} pages)")

    print(f"\nGenerating PDFs in {OUTPUT_DIR} ...")
    generated = []
    for cat_fn, cat_chunks in sorted(buckets.items()):
        label = label_lookup.get(cat_fn, cat_fn)
        path  = write_pdf(cat_fn, label, cat_chunks)
        size_kb = os.path.getsize(path) // 1024
        urls    = len({c["url"] for c in cat_chunks})
        print(f"  ✓  {os.path.basename(path):45s} "
              f"({len(cat_chunks)} chunks, {urls} pages, {size_kb} KB)")
        generated.append(path)

    print(f"\nDone. {len(generated)} PDFs written to {OUTPUT_DIR}")
    print("\nEach chunk in the PDF shows its source URL.")
    print("Your bot can read this URL from the chunk metadata and append it")
    print('after every answer, e.g.: "Read more: https://..."')


if __name__ == "__main__":
    main()
