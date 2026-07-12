# Study Abroad Advisory — Website

A premium, original site for **Study Abroad Advisory**: a landing page plus a
multi-step MCQ career/study-path assessment. Built with Bootstrap 5.3,
vanilla JS, jQuery, AOS, Animate.css, Remix Icons and CountUp.js — no build
step required.

## Quick start

Open `index.html` or `assessment.html` directly in a browser, or serve the
folder with any static server, e.g.:

```bash
npx serve .
# or
python3 -m http.server 8080
```

All third-party libraries load from CDNs, so an internet connection is
required the first time each library is fetched.

## Folder structure

```
project/
├── index.html                # landing page
├── assessment.html           # multi-step MCQ career/study assessment
├── assets/
│   ├── css/
│   │   ├── style.css         # design tokens + all landing-page styles
│   │   ├── responsive.css    # landing-page breakpoint overrides
│   │   └── assessment.css    # page-specific styles for assessment.html
│   ├── js/
│   │   ├── main.js           # shared behavior: header, footer, forms, ripple…
│   │   └── assessment.js     # assessment engine: data, scoring, navigation
│   ├── img/                  # logo.png and other images live here
│   └── vendor/                # optional: download CDN libs here for offline use
└── README.md
```

`style.css` and `responsive.css` are shared by both pages and were not
modified when `assessment.html` was added — all assessment-only styling
lives in `assets/css/assessment.css`.

## Design system

- **Colors** — defined as CSS custom properties at the top of `style.css`
  (`--color-primary`, `--color-secondary`, `--color-accent`, `--color-dark`,
  `--color-light`, etc.), matched to the Study Abroad Advisory logo (gold +
  dark brown). Change a value once and it updates everywhere, including on
  `assessment.html`, which reuses the same tokens.
- **Type** — Poppins for headings/display, Inter for body text, loaded from
  Google Fonts.
- **Spacing** — `--section-pad-y` controls vertical section rhythm.
- **Logo** — `assets/img/logo.png`, used in the nav (shrinks on scroll), the
  mobile offcanvas menu, and the footer (on a light chip for contrast
  against the dark footer background).

## Replacing images

Every image has an HTML comment directly above it noting the expected file,
for example:

```html
<!-- Replace with your own product screenshot at assets/img/dashboard-main.jpg -->
<img src="..." class="img-fluid mockup-image" alt="..." loading="lazy">
```

Swap the `src` for a local path under `assets/img/` — no CSS changes are
needed; all images are responsive (`img-fluid`, `object-fit`, fluid
containers).

## Customizing content

- **Nav / footer links** — edit the `<ul>` lists in the header and footer
  (present in both `index.html` and `assessment.html`).
- **FAQ / Features / Showcase** — each is a repeated markup block in
  `index.html`; copy a block and edit the text to add more.
- **Assessment questions** — edit the `assessmentData` array at the top of
  `assets/js/assessment.js`. Each category is `{ id, name, icon, questions }`
  and each question is `{ type, text, options: [{ text, score }] }`. The
  structure is intentionally flat and JSON-like so it can be swapped for an
  API response later without touching the rendering or scoring code.

## The assessment page (assessment.html + assessment.js)

A two-column, single-page experience: a sticky category sidebar on the left
(a Bootstrap responsive offcanvas — a slide-in panel below the `lg`
breakpoint, a static sidebar above it) and one question at a time on the
right, inside a premium answer-card layout.

- **Progress** — a sticky strip below the header shows category/question/
  overall step counters and the overall progress bar; the sidebar shows a
  circular progress ring plus a per-category answered count; each category
  gets a green check animation once every question in it has been visited.
- **Navigation** — Previous / Skip / Next (Finish on the last question).
  Next stays disabled until an option is selected; Skip always works.
  Completed categories stay unlocked in the sidebar so answers can be
  reviewed or changed before finishing; future categories are locked.
- **Scoring** — every option carries a `score`; `assets/js/assessment.js`
  exposes small reusable functions (`getQuestionMaxScore`,
  `calculateCategoryScore`, `calculateOverallScore`, `getPerformanceLevel`)
  rather than doing math inline in click handlers, so the scoring rules can
  change in one place.
- **Finish** — a Bootstrap modal (with an Animate.css entrance) shows the
  score, percentage, questions answered, categories completed and time
  taken, with buttons to view the full results panel, retake the
  assessment, or return home.
- **Results panel** — a circular score gauge, performance level, a
  progress-bar breakdown per category, and auto-generated "strongest areas"
  / "room to grow" lists (top two and bottom two categories by score).

## Accessibility

Semantic landmarks (`header`, `main`, `footer`, `section`), a logical
heading hierarchy, visible focus states, `aria-label`s on icon-only
controls, alt text on every image, `prefers-reduced-motion` support, and on
the assessment page: a proper `radiogroup`/native `<input type="radio">`
per question (keyboard-navigable, screen-reader friendly), `aria-current`
on the active sidebar category, and `aria-disabled` on locked ones.

## Notes

- Placeholder photography on the landing page is from Unsplash for preview
  purposes only — replace before production use with licensed or your own
  imagery.
- No frameworks beyond what was requested: Bootstrap 5.3, jQuery, AOS,
  Animate.css, Remix Icons, and CountUp.js.
