#!/usr/bin/env python3
"""Rebuilds every page from assets/data/services.js. Run: python3 build.py
Set SITE_URL to your GitHub Pages address (used for canonical links and sitemap)."""
import re, json, html, os
SITE_URL = "https://csc-vle-tools-desk.github.io/citizen-services"   # <-- change this
BRAND = "Citizen Services"
E = lambda s: html.escape(s, quote=True)
src = open('assets/data/services.js', encoding='utf-8').read()
S = json.loads(re.search(r'window\.SERVICES=(\[.*?\]);', src, re.S).group(1))
os.makedirs('services', exist_ok=True)

def page(file, root, key, title, desc, h1, sub, sid=None, hero=False):
    nav = ''.join('<a href="%s%s"%s>%s</a>' % (root, h, ' aria-current="page"' if k == key else '', t)
                  for h, k, t in [('index.html', 'home', 'Services'), ('register.html', 'register', 'Register'), ('rates.html', 'rates', 'Rate card')])
    url = SITE_URL + '/' + file
    head = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<title>%s</title>\n<meta name="description" content="%s">\n<link rel="canonical" href="%s">\n<meta name="theme-color" content="#0d6e63">\n'
            '<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:type" content="website">\n'
            '<link rel="stylesheet" href="%sassets/css/style.css?v=3">\n</head>\n') % (E(title), E(desc), url, E(title), E(desc), root)
    top = ('<body data-page="%s" data-root="%s"%s>\n<header class="hdr"><div class="in"><a class="logo" href="%sindex.html">Citizen <span>Services</span></a><nav class="nav" aria-label="Main">%s</nav></div></header>\n'
           % (key, root, (' data-service="%s"' % sid) if sid else '', root, nav))
    if hero:
        main = '<section class="hero"><h1>%s</h1><p>%s</p><span class="hi">आपकी हर जरूरी सेवा, एक ही जगह</span></section>\n<main class="wrap">\n<noscript><p class="err">Please turn on JavaScript to use this page.</p></noscript>\n<div id="app"></div>\n</main>\n' % (E(h1), E(sub))
    else:
        main = ('<main class="wrap">\n<div class="crumb"><a href="%sindex.html">Home</a> / %s</div>\n<h1 class="t">%s</h1><p class="sub">%s</p>\n'
                '<noscript><p class="err">Please turn on JavaScript to use this page.</p></noscript>\n<div id="app"></div>\n</main>\n') % (root, E(h1), E(h1), E(sub))
    foot = ('<footer>Fees and documents change. Always confirm with the official portal. Data on this site is saved only in your browser.</footer>\n'
            '<script src="%sassets/data/services.js?v=2"></script>\n<script src="%sassets/data/portals.js?v=4"></script>\n' + ('<script src="%sassets/data/forms.js?v=2"></script>\n' % root if key == 'service' else '') + '<script src="%sassets/js/app.js?v=4"></script>\n</body>\n</html>\n') % (root, root, root)
    open(file, 'w', encoding='utf-8').write(head + top + main + foot)

page('index.html', '', 'home', BRAND + ' | 72 citizen services for CSC and VLE centres',
     'Document checklist, fee total, WhatsApp message and print slip for 72 citizen services such as Aadhaar, PAN link, passport, licence and certificates.',
     BRAND, '72 services with document checklist, fee calculator, WhatsApp message and print slip.', hero=True)
page('register.html', '', 'register', 'Service Register | ' + BRAND, 'Register of customers and services with token, status, collection and CSV export.',
     'Service Register', 'Token, status and today\'s collection. Export to CSV.')
page('rates.html', '', 'rates', 'Rate Card | ' + BRAND, 'Set govt. fee and service charge once for all 72 services.',
     'Rate Card', 'Set the govt. fee and your service charge for every service in one table.')
for x in S:
    page('services/%s.html' % x['id'], '../', 'service', '%s | %s' % (x['name'], BRAND),
         'Application form, document upload, customer photo, signature and print for %s.' % x['name'], x['name'],
         '%s. Fill the application, add documents and photo, print and save.' % x['cat'], sid=x['id'])
page_404 = open('index.html', encoding='utf-8').read()
open('404.html', 'w', encoding='utf-8').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found</title><body style="font-family:sans-serif;text-align:center;padding:60px 16px"><h1>Page not found</h1><p><a href="' + SITE_URL + '/">Go to home</a></p></body>')
urls = ['index.html', 'register.html', 'rates.html'] + ['services/%s.html' % x['id'] for x in S]
open('sitemap.xml', 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join('  <url><loc>%s/%s</loc></url>\n' % (SITE_URL, u) for u in urls) + '</urlset>\n')
open('robots.txt', 'w').write('User-agent: *\nAllow: /\nSitemap: %s/sitemap.xml\n' % SITE_URL)
open('.nojekyll', 'w').write('')
print('built', len(urls), 'pages')
