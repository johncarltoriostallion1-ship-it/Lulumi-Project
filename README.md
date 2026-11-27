# Lulumi Website

Multi-page site for **Lulumi Strawberry Personal Care Gel (80 mL)**.
Plain HTML/CSS/JS, no build step, Montserrat font.

Pages: `index.html` (Home), `product.html` (Shop), `about.html` (Our Story), `faq.html` (FAQ & Contact).
Shared styles: `assets/site.css` · shared script: `assets/site.js`.

## Run locally
The 3D hero uses ES modules, so open it through a local server (not by double-clicking `index.html`):

- Windows: double-click `START-LOCALHOST.bat` and it opens http://localhost:5500 (uses PowerShell, no installs needed)
- Or any static server, e.g. `npx serve -l 5500 .` or `python -m http.server 5500`

## Structure
```
index.html / product.html / about.html / faq.html   Pages
assets/site.css         Shared styles
assets/site.js          Shared JS (CONFIG, order modal, waitlist, gallery, bundles)
assets/
  hero3d.js             Three.js 3D hero: 3 bottles spinning on a pedestal (drag to spin)
  label-wrap.png        Flat label artwork wrapped onto the 3D tube
  vendor/               three.js r160 + OrbitControls/RoomEnvironment (local, no CDN)
  hero-plain*.jpg       Hero background shown behind the 3D canvas
  hero-bg*.jpg          Fallback hero image if WebGL is unavailable
  studio-*.jpg / thumb-*.jpg   Product gallery (studio shots + thumbnails)
  model-hold*.jpg       Lifestyle photo (AI-generated, label text not exact)
  front/left/right/rear.png, label.jpg   Product cut-outs / label art
  logo.svg, logo-white.svg   Logo (text converted to paths)
  og-image.jpg          Social share preview (1200x630)
serve.ps1 / START-LOCALHOST.bat   Tiny local server for Windows
robots.txt
```

## Config (top of assets/site.js)
```js
const CONFIG = {
  price, oldPrice,        // fallback; live values come from Supabase lulumi_settings
  launchDate,             // fallback countdown date
  messenger, facebook,    // FB page links (order flow opens m.me with prefilled text)
  metaPixelId, gaId,      // leave "" to disable
  supabaseUrl, supabaseKey  // publishable key, safe for browser
};
```

## Supabase (project "Lulumi Proj")
| Table | Public access | Purpose |
|---|---|---|
| `lulumi_waitlist` | insert only (RLS) | waitlist emails (unique) |
| `lulumi_order_requests` | insert only (RLS) | logs "Send order on Messenger" clicks + quantity |
| `lulumi_settings` | select only (single row id=1) | `price`, `old_price`, `launch_date` editable without code |

The public cannot read the waitlist or order tables.

## Ordering
There is no cart or checkout. All Order buttons open a modal that builds a pre-filled Messenger message (`m.me/<page>?text=...`).

## Before launch (open items)
- Price, launch date, COD/shipping details from the client (set price in Supabase `lulumi_settings`)
- Meta Pixel / GA IDs
- Deploy (Vercel/Netlify) + domain; then make `og:image` an absolute URL
- Privacy Policy / Terms text is a draft and needs client approval
- FDA notification number not yet on the label, so the site makes no FDA claims

## Performance notes
- 3D pauses while scrolling, when off-screen, and when the tab is hidden; adaptive pixel ratio on weak devices
- No `backdrop-filter`; images below the hero are lazy-loaded
