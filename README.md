# Smart Price Hunter — PWA starter

Mobile-first installable PWA prototype for the Uzum Market price-monitoring project.

## Current status
- Responsive Russian-language interface
- PWA manifest and service worker
- Add/remove search tasks locally in the current browser session
- Explicit demo labels: no live Uzum search, price collection, backend, or Telegram notifications are connected yet

## Run locally
Serve this folder over HTTPS or localhost. For example, with Python:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

## Next development steps
1. Investigate a permitted and stable way to retrieve public Uzum product listings and prices.
2. Build a backend API and persistent database.
3. Implement product matching, variant/size handling, and price history.
4. Add scheduled monitoring and Telegram notifications.
5. Deploy over HTTPS, then install the PWA from Chrome on Android.
