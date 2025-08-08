# Djalan Events — static site

This is a lightweight, static redesign of `djalan.events` with a modern look and improved UX. No build step required.

Quick start:

- Open `djalan-events-site/index.html` in your browser, or run a quick server:

```
python3 -m http.server --directory djalan-events-site 8080
```

Then visit `http://localhost:8080`.

Content management:

- Edit `djalan-events-site/data/events.json` to add or update events.
- Replace images under `djalan-events-site/assets/` with real photos (keep filenames, or update paths in JSON).

Deployment:

- You can upload the `djalan-events-site/` folder to any static host (Netlify, Vercel static, GitHub Pages, S3+CloudFront).

Structure:

- `index.html` — landing page
- `events.html` — full events list with simple filters
- `about.html`, `contact.html`
- `styles/main.css` — theme and layout
- `scripts/main.js` — data loading and interactions
- `data/events.json` — events data
- `assets/*` — images and favicon
