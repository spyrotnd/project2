
- **Live site:** https://spyrotnd.github.io/project2/index.html
- **Figma:** https://www.figma.com/design/IKDvGsA75QwEWIhNuAZwii 

## Pages


 index.html | Hub: intro and stats, Bootstrap carousel, category filter, 8 workshop cards used from js/data.js 
  detail.html?id=N | Detail: title and lead, overview with Read more, image, FAQ accordion, key takeaways, sidebar with metadata list and a CSS Grid "By the numbers" block 
  contact.html  Registration form: first name, last name, email, topic (select), message with live counter, consent checkbox, Send, confirmation dialog 

## Setup: add Bootstrap 6

This project uses Bootstrap **6.0.0-alpha.2**. The fonts (Lora for headings, Inter for body text) load from Google Fonts so they match the Figma text styles. 

```bash
npm pack bootstrap@6.0.0-alpha.2
tar -xzf bootstrap-6.0.0-alpha.2.tgz
cp package/dist/css/bootstrap.min.css css/
cp package/dist/js/bootstrap.bundle.min.js js/
rm -rf package bootstrap-6.0.0-alpha.2.tgz
```


## Bootstrap 6 components used

1. Navbar with a responsive **drawer** (`md:navbar-expand`, `<dialog class="md:drawer drawer-end">`)
2. **Carousel** (hub page)
3. **Cards** (rendered by JavaScript)
4. **Dialog** (`<dialog class="dialog">` for "How registration works" and the form confirmation)
5. **Accordion** (`<details class="accordion-item">` FAQ)
6. **Form fields** (`form-control`, `form-select`, `form-check`)

Grid: `row`, `g-*`, `col-12`, `md:col-6`, `md:col-8`, `md:col-4`, `lg:col-4`, `lg:col-7`. Buttons: `btn-solid` / `btn-outline` / `btn-text` with `theme-primary` / `theme-secondary`.

## Custom CSS (`css/style.css`)

- **Design tokens** in `:root` for colours, text styles, spacing and radius. They match the Figma style guide, and `--bs-primary-base` overrides Bootstrap's primary theme colour. Dark values live under `[data-bs-theme="dark"]`.
- **Custom CSS Grid:** `.facts-grid` (detail sidebar) and `.stats-strip` (hub).
- **Custom Flexbox:** `.site-footer__inner` (footer) and `.card-meta` / `.card-actions` (card rows).

## JavaScript features (`js/main.js`)

1. **Dark mode toggle:** switches `data-bs-theme` on `<html>` and updates the button text and `aria-pressed`. The choice is remembered.
2. **Saved items counter:** each Save button toggles its text, style and `aria-pressed`, and updates the navbar badge. Saved items persist with `localStorage`.
3. **Live character counter** on the contact message (0 / 500).
4. **Read more / Show less** on the detail overview (`aria-expanded`).
5. **Open / Closed status** calculated with `Date`: Registration open, Happening now or Closed.
6. **Category filter** on the hub page.

All events use `addEventListener`, and every control is a native `<button>`, `<a>` or form field, so everything works with the keyboard.

## Accessibility

Alt text on every content image, a label on every control, a skip link, a visible `:focus-visible` ring, one `h1` per page with headings in order, unique ids, `aria-live` regions for the counter, results and saved count, and inline form errors linked with `aria-describedby`.

## File structure

```
index.html  detail.html  contact.html  README.md
css/bootstrap.min.css  css/style.css
js/bootstrap.bundle.min.js  js/data.js  js/main.js
images/      workshop photos (JPG) and carousel backgrounds (SVG)
design/      Figma PNG exports (desktop 1440, mobile 390, style guide)
```

## Credits

Workshop photos are stock images from Adobe Stock Images, couldnt find the owner unfortunately 

|---|---|
| `images/pottery.jpg` | |
| `images/web-basics.jpg` | |
| `images/bike-repair.jpg` | |
| `images/watercolour.jpg` | |
| `images/sourdough.jpg` | |
| `images/photo-walk.jpg` | |
| `images/balcony-garden.jpg` | |
| `images/money-basics.jpg` | |

## AI statement:

I used AI for the system design tokens, aswell as clarifying some functions for me as my knowledge in JS is not completely refined yet. AI helped me with the contact form and the first JS filler in data, but i got the hang of it after I explained most in my commits. I can explain every line of code if needed, just email me and we can arrange a call.

- Timothy Durmanov 12/8/2026
