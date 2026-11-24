# AdSorted — Local Meta Ads Library Intelligence & Swipefile Exporter

> **100% Client-Side Meta Ads Library Research, Winning Ad Longevity Detector, Bulk HD Media Downloader, and Multi-Level Reporting Engine for High-Growth Performance Marketers & Creative Strategists.**

![AdSorted Preview](./assets/ad-sorted-preview.gif)

---

## 🚀 New in v1.4.0: High-Fidelity Media & Copy Extraction + Category Angle Filtering

> **Critical Upgrade: Fixed media asset extraction to guarantee 100% video, carousel, and static image capture without brand logo mix-ups. Unlocked complete primary copy, headlines, descriptions, interactive carousel sliders, and category angle segmentation.**

- **🎬 True Creative Media Extraction**: Universal GraphQL interception + DOM parser strictly separates the advertiser avatar from creative assets. Creative video posters, HD video files, carousel slides, and high-res images are now accurately extracted without falling back to the brand logo.
- **📝 Complete Primary Text & Headline Capture**: Preserves full primary ad copy (newlines intact), headline titles, descriptions, and CTA labels without dropping copy that mentions the advertiser brand name.
- **❐ Interactive Carousel Card Slider**: Ad detail drawer now includes an interactive multi-card viewer with *'◀ Prev Card'* and *'Next Card ▶'* buttons to inspect each card's image, title, and link.
- **📋 1-Click Copy Actions**: Instant copy buttons for **"📋 Copy Headline"**, **"📋 Copy Primary Copy"**, and **"📋 Copy Library ID"** with real-time feedback.
- **🏷️ Marketing Angle & Category Filtering**: Added category dropdown supporting E-Commerce & DTC, SaaS & Tech, Lead Gen & B2B, Finance & Real Estate, Health & Wellness, Fashion & Apparel, Food & Beverage, and Education & Coaching.

---

## 🚀 New in v1.3.0: CRM Multi-Layer Filtering, Draggable Widget & Session Reset

> **Major Release: Complete CRM-grade segmentation, draggable in-page floating widget with position memory, instant session reset, mathematical active-date interval overlap filtering, and comprehensive ad drawer inspector.**

- **🧹 Complete Reset Functionality**: Instant one-click session reset with confirmation dialogs both inside the floating in-page widget and the intelligence dashboard. Wipes local storage & in-memory session queues across all open tabs to guarantee zero dataset mixing.
- **🏢 Brand & Account-Wise CRM Segmentation**: Filter by identified brand name (Nike, Adidas, ASICS...), verified Instagram handles (`@handle`), and Facebook page identities with dynamic count badges.
- **📅 Accurate Date Overlap Engine**: Implements true temporal interval overlap math ($\max(T_{start}, F_{start}) \le \min(T_{end}, F_{end})$). Selecting January or any custom range accurately isolates ads active during that window without leaking outside ads.
- **⏱️ Live Running Duration Calculation**: Real-time duration math calculating exact total days, years, months, and days relative to today.
- **📐 Creative Formats & Dimensions**: Direct filtering across Static Image, Video, Carousel, Dynamic Creative, and aspect ratios ($1:1$, $9:16$, $16:9$, $4:5$).
- **🌐 Delivery Platform Breakdown**: Filter by Instagram, Facebook, WhatsApp, Audience Network, and Multi-platform distribution.
- **🎯 Stackable CRM Filter Bar & Group-By View**: Multi-layer filters with active dismissible chips, 'Reset All' button, and dynamic grouping (by Brand, Format, Platform, or Duration).
- **🪟 Interactive Ad Drawer Inspector**: Inspect high-res assets, direct Meta Ad Library link, Library ID with 1-click copy, brand avatar, handle, delivery platforms, headline, copy hooks, CTA, landing destination, and download media.
- **📊 Advanced Multi-Sheet Excel Export**: Full 16-column CRM export reflecting active filter states.
- **🖱️ Draggable Floating In-Page Widget**: Reposition anywhere on screen with smooth drag handle, minimize/maximize state, and persistent coordinates via `localStorage`.

---

## 🌍 New in v1.2.0: Multi-Language Agnostic Engine & Bezier Flying Physics

> **Full alignment with IG sorted architecture: 100% language-agnostic ad extraction (zero reliance on English strings like "Library ID:"), sleek Shadow DOM `<saved-sorted-panel>` floating widget with natural human auto-scroll, and quadratic Bezier curve flight trajectories for sorting.**

- **Language-Agnostic Extraction**: Works across English, Spanish, French, Hindi, German, Portuguese, etc.
- **Shadow DOM Panel**: Fixed bottom-left with live tabular count, glowing status dot, and organic auto-scroller.
- **Curved Bezier Dispersion**: When clicking *'✨ Finish & Sort Piles'*, cards fly along arched Bezier curves directly into the sorted intelligence shelves!

![3D Earth Orbit Demo](./assets/orbital-earth-demo.gif)

---

## 📑 Table of Contents
1. [Core Mission & Problem Statement](#-the-core-mission--problem-statement)
2. [Competitive Audit: 15 Extensions Analyzed & Reverse-Engineered](#-competitive-audit-15-extensions-analyzed--reverse-engineered)
3. [Feature Extraction Matrix & Performance Marketer Logic](#-feature-extraction-matrix--performance-marketer-logic)
4. [What Other Extensions Lacked vs Our Superior Solution](#-what-other-extensions-lacked-vs-our-superior-solution)
5. [Unique Innovations in AdSorted](#-unique-innovations-in-adsorted)
6. [Architecture & Technical Internal Workings](#-architecture--technical-internal-workings)
7. [Visual Diagrams & Workflows](#-visual-diagrams--workflows)
8. [Dashboard & Multi-Level Reporting Engine](#-dashboard--multi-level-reporting-engine)
9. [Google Drive, Sheets & Media Tri-Directional Linking](#-google-drive-sheets--media-tri-directional-linking)
10. [Local Installation & Testing Guide](#-local-installation--testing-guide)

---

## 🎯 The Core Mission & Problem Statement

### The Problem
Performance marketers, media buyers, and DTC agencies spend countless hours every week conducting competitor research on the **Meta (Facebook) Ad Library** (`facebook.com/ads/library`). However, Meta's native interface has critical limitations:
1. **Zero Longevity Context**: It does not tell you how long an ad has been running unless you manually read dates and do mental math.
2. **Ephemeral Ads**: Once a competitor pauses an ad, the link dies forever, breaking creative swipefiles and research docs.
3. **No Direct Media Downloads**: Grabbing MP4 videos or carousel cards requires digging through network inspect tabs or using sketchy third-party web scrapers.
4. **Subscription Traps**: Existing Chrome extensions charge **$49 to $99/month**, lock your saved ads behind cloud walls, and throttle bulk exports.
5. **Ugly, Broken CSV Exports**: Scraping tools dump messy CSVs where line breaks are broken, carousel cards are dropped, and media URLs expire after 24 hours.

### The AdSorted Solution
**AdSorted** is a **100% local, self-contained, zero-subscription Chrome extension (Manifest V3)** that turns the Meta Ad Library into a professional intelligence workspace. Modeled after the minimalist aesthetic of **IG sorted**, it operates completely in-browser without sending your competitive research to any third-party server.

---

## 🔍 Competitive Audit: 15 Extensions Analyzed & Reverse-Engineered

On **November 23, 2026**, 15 top Meta Ad Library extensions were audited from Chrome profile data:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ AUDITED EXTENSIONS: 15 INSTALLED TODAY | BENCHMARK: IG SORTED | TARGET: 100% LOCAL    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

| # | Extension Name | Version | Extension ID | Key Mechanism Extracted |
|---|---|---|---|---|
| 1 | **Cosmisk** | 3.2.2 | `gmgpkakhbmiplfledimlmfeaellpmild` | Run-length signals, brand reports, store X-ray (`xray.html`). |
| 2 | **AdSparo** | 1.1.1 | `jhgpmfdfgihdclapmppfeddggkidnoid` | Winning ad discovery, sorting, filtering, side panel view. |
| 3 | **AdLiSpy Pro** | 4.3.7 | `dikgciibpglgdnigcgcbfnamkhpbjlki` | E-commerce winning product finder, Shopify/WooCommerce store detector. |
| 4 | **Spendo** | 1.11.0 | `difnefkmpkamohpcfofhlmaddiebhhdp` | Ad spend heuristic estimations, estimated view counts, sales performance indicators. |
| 5 | **Ads Library Downloader (AdsLeadz)** | 2.9.13 | `koafkdllaoilkdninpmmnmknjelolphn` | Ad downloader, Shopify store filter, CSV/Excel/PDF/ZIP exporter, brand tracking. |
| 6 | **Ad Library (Tangshu / AdsLibrary.ai)** | 1.1.73 | `amdfepljcddfmbgdnkkkfgkflgakbgjm` | Cross-platform ad saver (Meta, TikTok, YouTube, Instagram), cloud swipefile. |
| 7 | **FB Ad Library Insights (EU Data)** | 1.15.1 | `khpjmpgemenfnfklagpkopjpekdbicip` | Injects hidden EU regulatory transparency data (impressions, spend, reach, demographics, run dates). |
| 8 | **Denote: Save Ads TK & FB** | 1.0.28.2 | `okieokifcnnigcgceookjighhplbhcip` | Ad research workspace, video and carousel extraction, webRequest sniffer. |
| 9 | **Ad Library Insights (Filter ADs)** | 3.1.3 | `bmmbmlcnghehdpemfobefkmnahgdadbo` | Enhances native filters, injects Active Days counter, origin HD video & image grabber. |
| 10 | **Download FB Ads (HookAds)** | 1.0.0 | `foifieoiemkgibhekbackppdmdgohdnj` | Lightweight 1-click single ad video/image downloader. |
| 11 | **Ad Library Cloud** | 3.0.47 | `mmehdbhpbgoegockemckbpjeoflflobc` | HD quality media downloader, cloud library sync. |
| 12 | **AdLibNote: Ad Library Downloader** | 1.0.4.10 | `efaadoiclcgkpnjfgbaiplhebcmbipnn` | Video downloader, folder organization, Excel/ZIP export. |
| 13 | **Klipio — Bulk Downloader & Swipefile** | 1.8.45 | `ifkdgejknpkbhfpplplnjmkjifhacnod` | Bulk downloader, carousel handler, standalone offline HTML report generator (`report-template.html`). |
| 14 | **FB Ad Library Downloader** | 1.1.4 | `gmfpomcdajdegkfkbopipdcjnpcmbefh` | Minimalist media downloader for images and videos. |
| 15 | **Foreplay (Ad Library Saver)** | 3.3.5 | `eaancnanphggbfliooildilcnjocggjm` | Industry-standard swipefile, board creator, landing page screenshot capture, SidePanel. |
| *Ref* | **IG sorted (UI & UX Benchmark)** | 1.1.2 | `cjnafjgijdeifljiageabjaekimoigbe` | **Aesthetic & UX Benchmark**: WXT architecture, Inter + Instrument Serif typography, floating pill, local IndexedDB. |

---

## 💡 Feature Extraction Matrix & Performance Marketer Logic

Why each feature was chosen, when a performance marketer uses it, and how it works:

### 1. The "Winning Ad" Metric (Active Days Calculation)
* **Extracted From**: `Ad Library Insights (Filter)` & `Cosmisk`.
* **The Logic**: In performance marketing, media buyers pause unprofitable ads within 3 to 7 days. If an ad has been running continuously for **30, 60, or 90+ days**, it is mathematically proven to be profitable and scaling.
* **Our Implementation**: Computes `Math.floor((Date.now() - startDate) / 86400000)` and renders a `🔥 84d Active` badge on cards and filters.

### 2. Deep Hook & Primary Copy Isolation
* **Extracted From**: `Foreplay` & `HookAds`.
* **The Logic**: 80% of video ad drop-off happens in the first 3 seconds; 80% of feed ad reading stops before the "...See more" fold. Marketers need to compare the first 3 lines (the "Hook") side-by-side across all competitor creatives.
* **Our Implementation**: Isolates the first 3 non-empty lines, character-counts the copy, and allows 1-click clipboard copying.

### 3. Bulk HD Media Packager (Videos, Images, Carousels)
* **Extracted From**: `Klipio` & `AdsLeadz`.
* **The Logic**: Creative strategists need to download dozens of creatives at once to send to video editors for iteration scripts.
* **Our Implementation**: 1-click generates a `.zip` archive containing `/Videos`, `/Images`, and numbered `/Carousels/[AdID]_Carousel/` cards, plus an executive `Creative_Audit_Manifest.txt`.

### 4. Non-Destructive In-Page Sniffing (MAIN World Hook)
* **Extracted From**: `FB Ad Library Insights`.
* **The Logic**: Fragile DOM scrapers break every time Meta pushes a code update.
* **Our Implementation**: Runs inside Chrome's `world: "MAIN"`, intercepting Meta's internal `/api/graphql/` queries to grab raw JSON directly from network memory.

---

## 🥊 What Other Extensions Lacked vs Our Superior Solution

```
┌─────────────────────────────────┬─────────────────────────────────┐
│ EXISTING MARKET EXTENSIONS      │ ADSORTED (OUR UPGRADE)          │
├─────────────────────────────────┼─────────────────────────────────┤
│ • Expensive subscription ($49+) │ • 100% Free & Local-First       │
│ • Requires cloud account login  │ • Zero signup, works locally    │
│ • Media files expire with links │ • Saves MP4s/JPGs directly      │
│ • Clunky, cluttered 2018 UI     │ • IG sorted minimalist styling  │
│ • Ugly, raw CSV data dumps      │ • Color-coded Excel + PDF Deck  │
│ • Slow single-card downloads    │ • 1-Click Bulk ZIP with names   │
│ • Isolated from user workflows  │ • Auto-Sync to Google Drive     │
└─────────────────────────────────┴─────────────────────────────────┘
```

---

## 🌟 Unique Innovations in AdSorted

1. **Semantic Creative File Naming**:
   Instead of downloading generic filenames like `1039485729.mp4`, AdSorted automatically names every file:
   `[Brand]_[ActiveDays]d_[Format]_[AdArchiveID].mp4`
   *(Example: `Nike_84d_Video_109283740192.mp4`)*.
2. **Tri-Directional Google Drive Sync**:
   Creates organized company folders (`Documents/`, `Sheets/`, `Media/`) with clickable links in spreadsheets that directly open the downloaded MP4 file.
3. **IG-Sorted Aesthetic**:
   Uses the same warm paper cream palette (`#eeece7`), Instrument Serif italic headings, Inter typography, and clean cards that made `IG sorted` famous.
4. **Built-in Demo Dataset**:
   Marketers can test the dashboard, sorting, and reporting immediately with 1-click sample data (*Nike, Gymshark, Ridge Wallet, Lululemon*).

---

## 🏗 Architecture & Technical Internal Workings

```mermaid
flowchart TD
    subgraph MetaAdLibrary ["facebook.com/ads/library/*"]
        A["Meta Ad Library Interface"] --> B["<script type='application/json'> (Initial 30 Ads)"]
        A --> C["Infinite Scroll Trigger"]
        C --> D["POST /api/graphql/"]
    end
    
    subgraph Sniffer ["AdSorted Sniffer (world: MAIN)"]
        E["inject.js"] -->|Monkey-patches| D
        E -->|Traverses JSON| B
        D -->|Raw JSON| F["Ad Normalizer"]
        B -->|Raw JSON| F
        F --> G["Dispatch 'ADSORTED_ADS_CAPTURED' Event"]
    end
    
    subgraph ContentScript ["Isolated Content Script"]
        H["content.js"] -->|Listens for Event| G
        H --> I["Floating In-Page Capsule Widget"]
        H --> J["Live DOM Card Longevity Badges (🔥 84d)"]
        H --> K["Human-Paced Auto-Scroll Controller"]
        H -->|Relays Batch| L["chrome.runtime.sendMessage"]
    end
    
    subgraph Storage ["Background & Database Engine"]
        L --> M["background/service-worker.js"]
        M --> N["IndexedDB (AdSortedDB via lib/db.js)"]
        M -->|Bypasses CORS| O["chrome.downloads API"]
    end
    
    subgraph Dashboard ["Analytics Dashboard (dashboard/index.html)"]
        N --> P["Metric Strip & Duration Buckets"]
        N --> Q["Search & Reactive Filter Engine"]
        N --> R["Interactive Ad Cards Grid"]
        R --> S["Slide-Over Inspector Drawer"]
        
        Q --> T["lib/exporters.js (Excel, CSV, PDF, ZIP)"]
        Q --> U["lib/gdrive-sync.js (Google Drive Folders)"]
    end
```

---

## 📊 Dashboard & Multi-Level Reporting Engine

The reporting engine operates across five distinct levels:

### Level A: Generic Ads Library Macro Overview
- Global creative format split: Video % vs Image % vs Carousel %.
- Creative longevity histogram:
  - **Testing**: 0–7 Days
  - **Validating**: 8–30 Days
  - **Winning**: 31–90 Days 🔥
  - **Evergreen**: 90+ Days 🚀

### Level B: Page-Wise & Competitor Deep Dive
- Filter by specific advertiser (e.g. *Nike*, *Gymshark*).
- Active vs Inactive ratio.
- Angle & Hook breakdown matrix.
- Destination landing pages & UTM campaign mapping.

### Level C: Date-Wise & Timeline Reports
- Start date filtering (filter ads launched in specific months or seasonal drops).
- Creative Fatigue Tracker (flags when an evergreen ad has finally stopped).

### Level D: Platform-Wise Creative Divergence
- Instagram-only vs Facebook-only vs Multi-platform creative analysis.

### Level E: Custom Filter & Report Builder
- Combine any filters: `Page = Nike AND Format = Video AND Duration > 60d`.
- 1-Click exports that exact dataset to Excel, PDF, or ZIP.

---

## ☁ Google Drive, Sheets & Media Tri-Directional Linking

AdSorted provides a 1-click **Google Apps Script Webhook** integration that organizes your competitive intelligence into your personal Google Drive:

```
[Google Drive Main Folder: 'Meta Ads Intelligence']
│
└── [Brand Name: e.g., 'Nike']/
    │
    ├── Documents/
    │   ├── Nike_Creative_Strategy_Audit.pdf
    │   └── Nike_Hook_Analysis.pdf
    │
    ├── Sheets/
    │   └── Nike_Ads_Master.xlsx (Live Google Sheet)
    │
    └── Media/
        ├── Videos/
        │   ├── Nike_84d_Video_109283740192.mp4
        │   └── Nike_84d_Video_109283740192_thumb.jpg
        ├── Images/
        │   └── Nike_12d_Image_109283740195.jpg
        └── Carousels/
            └── 109283740193_Carousel/
                ├── Card_01.jpg
                └── Card_02.jpg
```

### Tri-Directional Linking:
- **Sheet ➔ Media**: Every row in the Google Sheet has a direct link opening the MP4/JPG in the `Media/` folder.
- **Document ➔ Media**: Every ad card in the PDF audit has a `[▶ Watch HD Video]` link opening the raw file.
- **Document ➔ Sheet**: Audit documents link directly to the master spreadsheet data.

---

## 🚀 Local Installation & Testing Guide

### Step 1: Load in Chrome
1. Open Google Chrome and navigate to: `chrome://extensions/`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked** (top-left).
4. Select the folder: `D:\Karan\meta-ad-lens`.

### Step 2: Test with Demo Dataset
1. Click the **AdSorted** icon in your Chrome toolbar (or navigate to `dashboard/index.html`).
2. Click **"Demo Data"** to instantly load 4 live brand campaigns (*Nike, Gymshark, Ridge Wallet, Lululemon*).
3. Test filters, duration badges, and export buttons (**Export Excel**, **Visual Report**, **Media ZIP**).

### Step 3: Test on Live Meta Ad Library
1. Visit [facebook.com/ads/library](https://www.facebook.com/ads/library/).
2. Search for any brand (e.g., *Nike* or *Lego*).
3. Notice the **AdSorted Floating Capsule** at the bottom right.
4. Click **▶ Auto-Scroll** to start smooth, rate-limited automatic capture.
5. Notice live cards automatically tagged with **`🔥 84d Active`** badges!
6. Click **⚡ Open Dashboard** to analyze your collected swipefile.

---

## 📜 License
MIT License. Created by KARAN (plumberqt). Private repository.
