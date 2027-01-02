# Killswitch Interactive website: deploy notes

This folder is a plain static site. Upload everything in it (keep the folders) to any static host.
No build step, no server code.

```
index.html                     Home: featured Redline Rush + coming soon boxes
privacy.html                   Privacy policy (website + Android app)
terms.html                     Terms of Service (Play Console URL)
delete-data.html               Data deletion page (paste this URL into Play Console → Data safety)
games/redline-rush/index.html  Game page (game in a 9:16 frame, controls, full screen)
games/redline-rush/play/       The game itself (v3.13.0, three.js 0.160.0 bundled)
games/chennai-taxi/index.html  Chennai Taxi page (game in a 16:9 frame, keys, pictures)
games/chennai-taxi/play/       The game itself (Godot web build, Zstandard pieces; made by tools/mksite.sh in the game project)
press/index.html               Press kit (facts, pictures, contact)
get/index.html                 Link for the Instagram bio: jumps to Google Play (kept out of search)
css/ img/                      Styles, fonts, images
app-ads.txt                    Tells ad networks which AdMob account may sell ads for the app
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
Replace the files in `games/redline-rush/play/` with the new `app/src/main/assets/` contents. Then make these changes
in `play/index.html`, because the browser has no real ads or payments:
- no full-screen ad between rides (`interHas` is false without the Android ad bridge)
- tapping a coin pack says that packs are sold in the Android app, and adds no coins
- keep `<link rel="canonical" href="https://killswitchinteractive.com/games/redline-rush/">` under the `<title>`, so search engines rank the game page and not this bare copy
- the "watch an ad" screen is only a short wait, and says that there are no ads

## Adding a real game later
Replace one of the "Coming soon" `<article class="card soon">` blocks in `index.html` with an
`<a class="card">` block like the Redline Rush one.

## Notes
- Inside the browser games there are no payments and no ads. The pages around them carry the Google AdSense code (`ca-pub-3793326634624559`, in the `<head>` of the home, game, press and legal pages; not in the bare `play/` pages, `get/` or 404). `ads.txt` names the same account.
- The first visit downloads about 25 MB (mostly 3D models and textures). Hosts above serve them gzip/brotli compressed and cached.
