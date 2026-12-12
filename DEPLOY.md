# Killswitch Interactive website: deploy notes

This folder is a plain static site. Upload everything in it (keep the folders) to any static host.
No build step, no server code.

```
index.html                     Home: featured Redline Rush + coming soon boxes
privacy.html                   Privacy policy (website + Android app)
terms.html                     Terms of Service (Play Console URL)
delete-data.html               Data deletion page (paste this URL into Play Console → Data safety)
games/redline-rush/index.html  Game page (game in a 9:16 frame, controls, full screen)
games/redline-rush/play/       The game itself (v2.10.4, three.js 0.160.0 bundled)
css/ img/                      Styles, fonts, images
404.html robots.txt sitemap.xml CNAME
```

## Option A: Cloudflare Pages or Netlify (easiest)
1. Create a new project and choose "upload / drag and drop".
2. Drop this whole folder.
3. In the project's Custom domains, add `killswitchinteractive.com` and `www.killswitchinteractive.com`,
   then follow the DNS records the host shows you. HTTPS is issued automatically.

## Option B: GitHub Pages
1. Push this folder to a repository (the `CNAME` file already says `killswitchinteractive.com`).
2. Settings → Pages → Deploy from branch → `main` / root.
3. At your domain registrar, point the apex domain at GitHub Pages (A records listed in
   https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site) and add a
   `CNAME` record for `www` → `<your-github-username>.github.io`. Then tick "Enforce HTTPS".

## Test locally
The game uses JavaScript modules, so double-clicking `index.html` won't load it. Run a local server in
this folder instead, for example `npx http-server` or `python3 -m http.server`, then open http://localhost:8080 (or :8000).

## Updating the game
Replace the files in `games/redline-rush/play/` with the new `app/src/main/assets/` contents, keep
`vendor/three/build/three.module.js`, and keep the line in `play/index.html`:
`const PRIVACY_URL = '../../../privacy.html';`

## Adding a real game later
Replace one of the "Coming soon" `<article class="card soon">` blocks in `index.html` with an
`<a class="card">` block like the Redline Rush one.

## Notes
- In the browser the store's coin packs and rewarded ads are the game's built-in demos (they add coins
  for free, no payment). The privacy policy says so.
- The first visit downloads about 12 MB (mostly the rider models). Hosts above serve them gzip/brotli compressed and cached.
