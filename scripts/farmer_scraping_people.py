"""
Scrapes all TAMK staff from https://www.tuni.fi/en/search?organisation=2&search_type=people
then generates a single PDF: tamk_staff_directory.pdf

Install:
  pip install requests beautifulsoup4 lxml tqdm reportlab

Run:
  python scrape_tamk_people.py

Options at the top of the file:
  FETCH_PROFILES  – set True to also visit each person's profile page
                    for extra detail (campus, bio). Slower but richer.
  OUTPUT_PDF      – output filename
"""

import re
import time
import json
import os
from dataclasses import dataclass, field
from typing import Optional
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup
from tqdm import tqdm

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, HRFlowable, Table, TableStyle
)

# ── CONFIG ─────────────────────────────────────────────────────────────────────

BASE_URL        = "https://www.tuni.fi"
SEARCH_URL      = "https://www.tuni.fi/en/search"
ORGANISATION_ID = "2"           # 2 = TAMK only  |  "" = all Tampere Universities
RESULTS_PER_PAGE = 30
SLEEP_SEC       = 0.4           # polite delay between requests
TIMEOUT_SEC     = 20
FETCH_PROFILES  = True          # fetch individual profile pages for campus/extra info
OUTPUT_PDF      = "tamk_staff_directory.pdf"

# ── DATA MODEL ─────────────────────────────────────────────────────────────────

@dataclass
class Person:
    name:         str   = ""
    university:   str   = ""
    title:        str   = ""
    speciality:   str   = ""   # e.g. subject area under title
    department:   str   = ""
    email:        str   = ""
    phone:        str   = ""
    campus:       str   = ""
    profile_url:  str   = ""

# ── SCRAPER ────────────────────────────────────────────────────────────────────

session = requests.Session()
session.headers.update({
    "User-Agent": "TAMK-Directory-Scraper/1.0",
    "Accept-Language": "en-US,en;q=0.9",
})


def clean(s: str) -> str:
    return re.sub(r"\s+", " ", s or "").strip()


def parse_email(raw: str) -> str:
    """Convert 'first.last [at] tuni.fi' → 'first.last@tuni.fi'"""
    raw = re.sub(r"\s*\[at\]\s*", "@", raw)
    raw = re.sub(r"\s*\[dot\]\s*", ".", raw)
    # strip parenthetical alternative forms
    raw = re.sub(r"\(.*?\)", "", raw)
    return clean(raw)


def get_total_pages(soup) -> int:
    """Read total result count from the page and compute number of pages."""
    showing = soup.find(string=re.compile(r"Showing:\s*\d+-\d+\s*/\s*\d+"))
    if showing:
        m = re.search(r"/\s*(\d+)", showing)
        if m:
            total = int(m.group(1))
            return (total + RESULTS_PER_PAGE - 1) // RESULTS_PER_PAGE
    return 1


def parse_listing_page(html: str):
    """Extract person cards from a listing page."""
    soup = BeautifulSoup(html, "lxml")
    people = []

    # Each person is a link card
    for card in soup.select("a[href^='/en/people/']"):
        p = Person()
        p.profile_url = urljoin(BASE_URL, card["href"])

        # Name is in the h3
        h3 = card.find(["h3", "h2"])
        if h3:
            p.name = clean(h3.get_text())

        # Remaining text nodes in the card
        # Structure varies — collect all visible text lines
        lines = []
        for el in card.find_all(["p", "span", "div"], recursive=True):
            t = clean(el.get_text(separator=" "))
            if t and t != p.name and len(t) > 1:
                lines.append(t)

        # Deduplicate while preserving order
        seen = set()
        unique_lines = []
        for l in lines:
            if l not in seen:
                seen.add(l)
                unique_lines.append(l)
        lines = unique_lines

        # Heuristic assignment: first non-name line = university,
        # then title, then department, then phone/email
        idx = 0
        for line in lines:
            if re.match(r"Tampere University", line, re.I):
                p.university = line
            elif re.match(r"\+358", line):
                p.phone = line
            elif "@" in line or "[at]" in line:
                p.email = parse_email(line)
            elif not p.title:
                p.title = line
            elif not p.department:
                p.department = line

        people.append(p)

    return soup, people


def fetch_profile(url: str, person: Person):
    """Fetch an individual profile page and enrich the person object."""
    try:
        resp = session.get(url, timeout=TIMEOUT_SEC)
        if resp.status_code != 200:
            return
        soup = BeautifulSoup(resp.text, "lxml")

        # Campus — look for keywords in text
        body_text = soup.get_text(separator="\n")
        campus_match = re.search(
            r"(Main Campus|Kauppi Campus|Hervanta Campus|City Centre Campus|[A-Z][a-z]+ Campus)",
            body_text
        )
        if campus_match and not person.campus:
            person.campus = campus_match.group(1)

        # Fill gaps: phone, email, department if still missing
        if not person.phone:
            pm = re.search(r"\+358\d[\d\s\-]{6,}", body_text)
            if pm:
                person.phone = clean(pm.group(0))

        if not person.email:
            em = re.search(r"[\w.\-]+\s*\[at\]\s*tuni\.fi", body_text)
            if em:
                person.email = parse_email(em.group(0))

    except Exception as e:
        pass  # silently skip, partial data is fine


def scrape_all() -> list[Person]:
    print("Fetching page 1 to determine total...")
    params = {
        "organisation": ORGANISATION_ID,
        "search_type":  "people",
    }
    resp = session.get(SEARCH_URL, params=params, timeout=TIMEOUT_SEC)
    soup, people = parse_listing_page(resp.text)
    total_pages = get_total_pages(soup)
    print(f"  Total pages: {total_pages}  (est. {total_pages * RESULTS_PER_PAGE} people)")

    all_people = people[:]
    time.sleep(SLEEP_SEC)

    for page in tqdm(range(1, total_pages), desc="Listing pages", unit="page"):
        p = dict(params)
        p["page"] = page
        try:
            r = session.get(SEARCH_URL, params=p, timeout=TIMEOUT_SEC)
            _, persons = parse_listing_page(r.text)
            all_people.extend(persons)
        except Exception as e:
            tqdm.write(f"  !! page {page} failed: {e}")
        time.sleep(SLEEP_SEC)

    # Remove entries with no name (navigation links etc.)
    all_people = [p for p in all_people if p.name and len(p.name) > 1]

    # Deduplicate by name
    seen_names = set()
    unique = []
    for p in all_people:
        key = p.name.lower().strip()
        if key not in seen_names:
            seen_names.add(key)
            unique.append(p)

    print(f"  Collected {len(unique)} unique people")

    if FETCH_PROFILES:
        print("Fetching individual profile pages for extra detail...")
        for person in tqdm(unique, desc="Profiles", unit="person"):
            if person.profile_url:
                fetch_profile(person.profile_url, person)
                time.sleep(SLEEP_SEC)

    # Sort alphabetically by last name
    def sort_key(p):
        parts = p.name.strip().split()
        return parts[-1].lower() if parts else ""

    unique.sort(key=sort_key)
    return unique

# ── PDF BUILDER ────────────────────────────────────────────────────────────────

def esc(s: str) -> str:
    """Escape XML special characters for ReportLab Paragraph."""
    return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def build_styles():
    base = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "DirTitle", parent=base["Title"],
        fontSize=22, leading=28,
        textColor=colors.HexColor("#1a1a2e"),
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "DirSubtitle", parent=base["Normal"],
        fontSize=9, textColor=colors.HexColor("#888888"),
        spaceAfter=2,
    )
    name_style = ParagraphStyle(
        "Name", parent=base["Normal"],
        fontName="Helvetica-Bold",
        fontSize=11, leading=15,
        textColor=colors.HexColor("#0f3460"),
        spaceBefore=8, spaceAfter=1,
    )
    field_label_style = ParagraphStyle(
        "FieldLabel", parent=base["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8, leading=12,
        textColor=colors.HexColor("#555555"),
    )
    field_value_style = ParagraphStyle(
        "FieldValue", parent=base["Normal"],
        fontSize=8, leading=12,
        textColor=colors.HexColor("#222222"),
    )
    url_style = ParagraphStyle(
        "ProfileURL", parent=base["Normal"],
        fontSize=7.5, leading=11,
        textColor=colors.HexColor("#0055aa"),
        spaceAfter=2,
    )
    return title_style, subtitle_style, name_style, field_label_style, field_value_style, url_style


def person_to_flowables(person: Person, name_s, label_s, value_s, url_s):
    flowables = []
    flowables.append(Paragraph(esc(person.name), name_s))

    # Build info rows
    rows = []
    if person.title:
        rows.append(("Role", person.title))
    if person.speciality:
        rows.append(("Speciality", person.speciality))
    if person.department:
        rows.append(("Department", person.department))
    if person.university:
        rows.append(("University", person.university))
    if person.email:
        rows.append(("Email", person.email))
    if person.phone:
        rows.append(("Phone", person.phone))
    if person.campus:
        rows.append(("Campus", person.campus))

    for label, value in rows:
        # Render as two-cell table row for alignment
        tbl = Table(
            [[Paragraph(label, label_s), Paragraph(esc(value), value_s)]],
            colWidths=[3.2*cm, 13.5*cm],
            hAlign="LEFT",
        )
        tbl.setStyle(TableStyle([
            ("VALIGN", (0,0), (-1,-1), "TOP"),
            ("LEFTPADDING",  (0,0), (-1,-1), 0),
            ("RIGHTPADDING", (0,0), (-1,-1), 4),
            ("TOPPADDING",   (0,0), (-1,-1), 1),
            ("BOTTOMPADDING",(0,0), (-1,-1), 1),
        ]))
        flowables.append(tbl)

    # Source link — printed under each person so the bot can cite the profile
    if person.profile_url:
        flowables.append(Paragraph(
            f"Source: {esc(person.profile_url)}",
            url_s,
        ))

    flowables.append(
        HRFlowable(width="100%", thickness=0.4,
                   color=colors.HexColor("#dddddd"), spaceAfter=2)
    )
    return flowables


def write_pdf(people: list[Person], output_path: str):
    pdf = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=2*cm, rightMargin=2*cm,
        topMargin=2.5*cm, bottomMargin=2.5*cm,
        title="TAMK Staff Directory",
        author="TAMK Chatbot Knowledge Base",
    )

    title_s, subtitle_s, name_s, label_s, value_s, url_s = build_styles()
    story = []

    # Cover header
    story.append(Paragraph("TAMK Staff Directory", title_s))
    story.append(Paragraph(
        f"Tampere University of Applied Sciences · {len(people)} staff members",
        subtitle_s
    ))
    story.append(HRFlowable(
        width="100%", thickness=2,
        color=colors.HexColor("#0f3460"), spaceAfter=16
    ))

    for person in people:
        story.extend(person_to_flowables(person, name_s, label_s, value_s, url_s))
        story.append(Spacer(1, 4))

    pdf.build(story)
    print(f"\n✓ PDF written: {output_path}  ({os.path.getsize(output_path)//1024} KB)")


# ── MAIN ───────────────────────────────────────────────────────────────────────

def main():
    people = scrape_all()

    # Also save raw JSON for reference / reuse
    json_path = "tamk_staff.json"
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump([p.__dict__ for p in people], f, ensure_ascii=False, indent=2)
    print(f"✓ JSON saved:  {json_path}")

    write_pdf(people, OUTPUT_PDF)
    print("Done.")


if __name__ == "__main__":
    main()
