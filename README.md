# Citizen Services

A free, static website for CSC / VLE centres: **72 citizen services**, each with a documents checklist, fee total (govt. fee + service charge), WhatsApp message and print slip. Includes a **Service Register** (token, status, collection, CSV export) and a **Rate Card** for all services.

No server and no database. Everything is saved in the visitor's own browser (localStorage). Back up with the CSV and rates export buttons.

## Put it online (GitHub Pages)
1. Create a new repository named `citizen-services` on GitHub.
2. Upload everything in this folder to the repository root.
3. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. Open `https://csc-vle-tools-desk.github.io/citizen-services/`.
5. Open `build.py`, set `SITE_URL` to that address, run `python3 build.py`, and upload the changed files (this fixes the canonical links and sitemap).

## Edit the content
- Service names and document checklists: `assets/data/services.js` (the checklists are a DRAFT, one generic list per category).
- After editing the data, run `python3 build.py` to rebuild all pages.
- Colours: top of `assets/css/style.css`.

## Structure
```
index.html  register.html  rates.html  404.html
services/<service>.html   (72 pages)
assets/css/style.css  assets/js/app.js  assets/data/services.js
build.py  sitemap.xml  robots.txt
```
Fees and documents change often. Always confirm with the official portal.
