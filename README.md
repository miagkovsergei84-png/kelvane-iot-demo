# Kelvane: corporate website demo (Industrial IoT)

A static, multi-page corporate website for **Kelvane**, a fictional industrial IoT company that sells wireless vibration sensors, edge gateways, a monitoring dashboard and predictive-maintenance software.

**Live demo:** https://miagkovsergei84-png.github.io/kelvane-iot-demo/

It was built as a portfolio sample: a responsive, accessible B2B site implemented from a defined structure and content. That is the same job as turning a client's strategy, sitemap and brand assets into a working site.

> **Kelvane is fictional.** The brand, logo, products, people, customers and figures are invented for this demo. No real company's name, logo or trademark is used, and there are no stock photos. Every illustration is hand-built SVG, CSS or canvas.

## Pages

| File | Page | Highlights |
| --- | --- | --- |
| `index.html` | Home | Pump-train schematic with ISA-style instrument tags, live (simulated) vibration trace on canvas, ISO 10816-3 severity gauge, 4-step process, product cards, case-study chart, pilot-kit bill of materials |
| `solutions.html` | Solutions / Products | Sensors, edge gateways, monitoring dashboard, predictive maintenance; dimensioned product drawings, datasheet tables, dashboard mock-up, remaining-useful-life forecast chart, deployment comparison; sticky sub-navigation with scroll-spy |
| `industries.html` | Industries | Six industries with assets and typical findings; failure-mode coverage matrix |
| `case-study.html` | Case study | Results summary, project sheet, rollout timeline, architecture diagram, before/after bar chart (drawn to scale), quote, event log |
| `about.html` | About | Story, key figures, milestones, principles, leadership, certifications |
| `contact.html` | Contact | Front-end-only form with validation, loading and success states; next steps, offices, FAQ |
| `404.html` | Not found | Works on GitHub Pages and Netlify without configuration |

## What is inside

- **Plain HTML, CSS and JavaScript.** No framework, no build step, no dependencies. One stylesheet (about 12 KB gzipped) and one script (about 5 KB gzipped).
- **Responsive** from 360 px phones to wide desktops, with a full-screen mobile menu. Fluid type uses `clamp()`. Wide tables and charts scroll inside their own containers, never the page.
- **Accessible.** Semantic landmarks, one `h1` per page, skip link, visible focus states, `aria-current` navigation, labeled form controls with inline errors (`aria-invalid`, `aria-describedby`) and an error summary, text alternatives for every chart and diagram, state shown by shape as well as color, and WCAG AA color contrast.
- **SEO basics.** Unique titles and meta descriptions, canonical URLs, Open Graph and Twitter card tags with a 1200×630 preview image, JSON-LD `Organization`, `sitemap.xml` and `robots.txt`.
- **Fast.** Inline SVG instead of images, a single 29 KB PNG for social previews, fonts with `display=swap` and `preconnect`, and the canvas animation pauses when it is off-screen or the tab is hidden.
- **Restrained motion.** A signal-flow animation and a scrolling vibration trace in the hero, small hover transitions, and the menu and form transitions. With `prefers-reduced-motion: reduce`, all of it stops and the trace is drawn once as a still frame.

## Structure

```
industrial-iot-site/
├── index.html
├── solutions.html
├── industries.html
├── case-study.html
├── about.html
├── contact.html
├── 404.html
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── css/styles.css      design tokens (:root) and all components
│   ├── js/main.js          menu, header state, canvas trace, live values,
│   │                       sub-nav scroll-spy, contact form validation
│   └── img/
│       ├── logo.svg
│       ├── favicon.svg
│       ├── apple-touch-icon.png
│       └── og-image.png    1200×630 social preview
└── screenshots/            desktop and mobile captures of the finished site
```

Design tokens (colors, fonts, type scale, spacing) are CSS custom properties at the top of `assets/css/styles.css`, so re-theming for a real brand starts there.

## Run it locally

Any static file server works. From this folder:

```bash
# Python 3
python -m http.server 8000
# then open http://localhost:8000
```

```bash
# Node.js (downloads the "serve" package on first run)
npx serve .
```

Opening `index.html` straight from disk also works for the main pages. `404.html` uses paths that start with `/kelvane-iot-demo/` for GitHub Pages, so locally it renders unstyled.

## Deploy

The site is plain static files, so any static host works. Two common options:

**GitHub Pages** (how the live demo is hosted)
1. Push this folder's contents to the root of a repository (or to a `/docs` folder). The empty `.nojekyll` file tells Pages to serve the files as they are.
2. In the repository, open *Settings → Pages* and choose *Deploy from a branch*, then the branch and folder.
3. The site appears at `https://<user>.github.io/<repo>/`. On a project URL like this, `404.html` needs `/<repo>/` at the start of its paths (here `/kelvane-iot-demo/`). On a custom domain, use plain `/`.

**Netlify**
1. Drag the folder onto *app.netlify.com/drop*, or connect the Git repository.
2. Leave the build command empty and set the publish directory to the folder root.
3. `404.html` is picked up automatically.

**Before going live**
- Replace the GitHub Pages address in canonical tags, Open Graph URLs, `sitemap.xml` and `robots.txt` with the real domain.
- Connect the contact form to a real endpoint. On Netlify, add `name="contact"`, `method="POST"` and `data-netlify="true"` to the form and let it submit. Alternatively, post it with `fetch()` to a form service or CRM in place of the simulated delay in `main.js`. Keep the client-side validation either way.

## Credits

- Fonts: [Barlow and Barlow Condensed](https://fonts.google.com/specimen/Barlow) by Jeremy Tribby, and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), all under the SIL Open Font License, served by Google Fonts.
- Everything else (logo, drawings, charts, copy) was made for this demo.
