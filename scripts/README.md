# TAMK Data Scraper & PDF Builder

A set of 4 Python scripts that scrape TAMK (Tampere University of Applied Sciences) websites and build categorized PDF documents — intended as a knowledge base for a RAG chatbot.

---

## What Each Script Does

### 1. `farmer_scraping_opiskelijanopas.py`
Crawls the entire TAMK student guide at `opiskelijanopas.tuni.fi/en/tamk`.  
Follows all internal links, extracts the main text from each page, and saves everything to a single JSON file: **`tamk_guide_chunks.json`**.

### 2. `farmer_scraping_koppary.py`
Crawls the TAMK section of `koppari.fi` (student support portal).  
Only follows English-language pages (`lang=en`) within the `/tamk` path. Extracts structured content (headings, paragraphs, tables) and saves to **`koppari_tamk_chunks.json`**.

### 3. `farmer_scraping_people.py`
Scrapes the TAMK staff directory from `tuni.fi/en/search`.  
Collects each person's name, title, department, email, phone, and campus. Saves:
- **`tamk_staff.json`** — raw data
- **`tamk_staff_directory.pdf`** — formatted A4 PDF sorted alphabetically by last name

### 4. `build_pdfs.py`
Reads `koppari_tamk_chunks.json` and `tamk_guide_chunks.json` (output of scripts 1 & 2), deduplicates all content, then sorts it into 12 topic categories (new students, housing, health services, internships, etc.) and writes one PDF per category into a **`pdfs/`** folder. Each chunk in every PDF includes its source URL so a chatbot can cite the original page.

---

## Recommended Run Order

```
Step 1:  farmer_scraping_opiskelijanopas.py   →  tamk_guide_chunks.json
Step 2:  farmer_scraping_koppary.py           →  koppari_tamk_chunks.json
Step 3:  build_pdfs.py                        →  pdfs/*.pdf

(independent)
         farmer_scraping_people.py            →  tamk_staff_directory.pdf
```

---

## Setup From a Blank PC

### 1. Install Python

Download Python **3.10 or newer** from [python.org/downloads](https://www.python.org/downloads/).

During installation on Windows **check the box "Add Python to PATH"** before clicking Install.

Verify it works by opening a terminal (CMD or PowerShell) and running:
```
python --version
```

### 2. Download or Clone These Scripts

Put all 4 `.py` files in the same folder, for example `C:\Users\You\Desktop\scripts\`.

### 3. Install Dependencies

Open a terminal, navigate to the folder, and run:

```
pip install requests beautifulsoup4 lxml tqdm reportlab
```

That single command installs everything all 4 scripts need.

| Package | Used by |
|---|---|
| `requests` | scrapers 1, 2, 3 |
| `beautifulsoup4` | scrapers 1, 2, 3 |
| `lxml` | scrapers 1, 2, 3 |
| `tqdm` | scrapers 1, 2, 3 (progress bars) |
| `reportlab` | scraper 3, build_pdfs.py |

### 4. Run the Scripts

Open a terminal in the scripts folder and run them in order:

```bash
python farmer_scraping_opiskelijanopas.py
python farmer_scraping_koppary.py
python build_pdfs.py
python farmer_scraping_people.py
```

Each script prints a live progress bar and a summary when it finishes.

---

## Output Files

| File | Created by |
|---|---|
| `tamk_guide_chunks.json` | `farmer_scraping_opiskelijanopas.py` |
| `koppari_tamk_chunks.json` | `farmer_scraping_koppary.py` |
| `pdfs/01_new_students.pdf` … `pdfs/12_safety_and_conduct.pdf` | `build_pdfs.py` |
| `pdfs/00_general.pdf` | `build_pdfs.py` (pages that matched no category) |
| `tamk_staff_directory.pdf` | `farmer_scraping_people.py` |
| `tamk_staff.json` | `farmer_scraping_people.py` |

---

## Configuration Options

Each script has constants at the top you can edit in a text editor before running:

**Scrapers 1 & 2 (opiskelijanopas / koppary)**
| Variable | Default | Description |
|---|---|---|
| `MAX_PAGES` | `None` | Set a number (e.g. `500`) to limit how many pages are crawled |
| `SLEEP_SEC` | `0.1` / `0.5` | Delay between requests — increase to be more polite to the server |
| `MIN_TEXT_LEN` | `400` / `200` | Skip pages with fewer characters than this |

**Scraper 3 (people)**
| Variable | Default | Description |
|---|---|---|
| `FETCH_PROFILES` | `True` | Set `False` to skip visiting individual profile pages (faster, less data) |
| `OUTPUT_PDF` | `"tamk_staff_directory.pdf"` | Output filename |

**build_pdfs.py**
| Variable | Default | Description |
|---|---|---|
| `OUTPUT_DIR` | `"pdfs"` | Folder where PDFs are written |
| `MIN_TEXT_LEN` | `80` | Drop chunks shorter than this |

---

## Troubleshooting

**`pip` is not recognized** — Python was not added to PATH. Re-run the Python installer and check "Add Python to PATH", or use `python -m pip install ...` instead.

**`ModuleNotFoundError: No module named 'bs4'`** — The install step did not complete. Run the `pip install` command again.

**`FileNotFoundError` when running `build_pdfs.py`** — Scripts 1 and 2 must be run first so the JSON files exist.

**Script runs but saves 0 pages** — The website may have changed its HTML structure, or your network is blocking the requests. Check the error messages printed in the terminal.
