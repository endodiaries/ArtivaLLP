# ARTIVA website

Static site for Artiva Collective (ARTIVA: The Law Behind Entertainment). Hand-written HTML, CSS and vanilla JavaScript. There's no framework and no build step.

## Run locally

```
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765.

## Deploy

Upload the folder to any static host. Netlify is the simplest choice, because:
- the enquiry form works there with no changes (Netlify Forms, with a honeypot spam trap);
- `404.html` is served automatically.

To use Formspree instead, edit the form on `index.html` and `contact/index.html`:
1. Set `action="https://formspree.io/f/<form-id>"`.
2. Remove `data-netlify` and `netlify-honeypot`.

## Speed and caching

- `_headers` sets caching on Netlify: pages are always re-checked, the stylesheet, script and fonts are kept for a year, and images for 30 days.
- The stylesheet and script are linked as `main.css?v=N` and `main.js?v=N`. When you change either file, raise `N` on every page so visitors get the new version.
- To replace a photo straight away, give the new file a new name.

## Structure

- `index.html`: the homepage
- `practice-areas/`: the hub and seven area pages
- `clientele/`: the client list (copy one `<li>` per client)
- `about/`: the about page
  - `team/`: the team page
- `insights/`: the article index
  - each article has its own folder; to add one, copy an existing article folder, change the text, and add it to `insights/index.html`, the homepage Insights list and `sitemap.xml`
- `contact/`: the contact page
  - `thanks/`: the page shown after an enquiry is sent without JavaScript
- `privacy/`, `terms/`, `cookies/`, `404.html`: legal pages and the error page
- `assets/css/main.css`: all styles; the colour and type tokens sit at the top
- `assets/js/main.js`: small enhancements; the site works without it
- `assets/fonts/`: self-hosted Cormorant Garamond and Jost
- `assets/images/logo/`: the Soundline logo files, taken from the Figma file "Assets"

The header and footer are repeated on every page. If you change one, change it on all of them.

## Placeholders

Anything unfinished is in square brackets, for example `[Founder's name]`, or in an HTML comment starting `PLACEHOLDER`. To list them all, run:

```
grep -rn "\[\|PLACEHOLDER" --include=*.html .
```

The three legal pages are drafts and show a "Draft for review" note at the top.
