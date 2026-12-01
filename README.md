# Citizen Services

A free, static website for CSC / VLE centres: **72 citizen services**. Each service opens a 4-step **customer file**: (1) application form with service-specific fields, (2) document upload or camera scan with automatic size reduction (50 / 100 / 200 / 500 KB), (3) passport-size customer photo from the camera plus signature pad, (4) fees, status, printable application form, fee slip, WhatsApp message and a ZIP download of the whole file. Includes a **Service Register** (token, status, collection, CSV, reopen any file) and a **Rate Card** with your centre details.

This tool prepares the file at your centre. It does not submit anything to government portals: submit on the official portal yourself.

No server and no database. Data is saved only in the browser on that computer (localStorage for the register, IndexedDB for documents and photos). Back up with the CSV, rates export and ZIP buttons. Customer data is sensitive: use a private computer, mask Aadhaar numbers (prints show only the last 4 digits) and delete files you no longer need.

## Put it online (GitHub Pages)
1. Create a new repository named `citizen-services` on GitHub.
2. Upload everything in this folder to the repository root.
3. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. Open `https://csc-vle-tools-desk.github.io/citizen-services/`.
5. Open `build.py`, set `SITE_URL` to that address, run `python3 build.py`, and upload the changed files (this fixes the canonical links and sitemap).

## Edit the content
- Service names and document checklists: `assets/data/services.js` (the checklists are a DRAFT, one generic list per category).
- Form fields for every service: `assets/data/forms.js` (`common`, per category `cats`, per service `svc`).
- After editing the data, run `python3 build.py` to rebuild all pages.
- Colours: top of `assets/css/style.css`.

## Structure
```
index.html  register.html  rates.html  404.html
services/<service>.html   (72 pages)
assets/css/style.css  assets/js/app.js  assets/js/jszip.min.js
assets/data/services.js  assets/data/forms.js
build.py  sitemap.xml  robots.txt
```
Fees and documents change often. Always confirm with the official portal.
