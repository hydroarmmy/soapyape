# SoapyApe

Static pixel-art homepage for soapyape.com (Cloudflare Pages).

## Structure
- `index.html`, `css/style.css` — homepage
- `assets/ui/` — all pixel art pieces (27 pieces + generated `bar-top.png`)
- `css/page.css` — styles for text pages (/privacy, /apps/privacy, /games/privacy)
- `_headers` — Cloudflare Pages headers

## How the layout stretches
Art is drawn for an 836px-wide design. `--s` in `css/style.css` is the pixel scale
(1 below 900px, 1.5 from 900px, 2 from 1600px).

Hero, the plant edge and the footer are 3-part strips: `*-left` and `*-right` are fixed caps,
`*-center` repeats on the X axis, so the page stretches to any width.

## Deploy
Push to `main`. Cloudflare: Workers & Pages → Create → Pages → Connect to Git → `hydroarmmy/soapyape`.
Build command: empty · Output directory: `/` · add custom domain `soapyape.com`.

## Notes on edited art
- `hero-left/center/right.png`: replaced with the smoothed versions (left/right 456px wide caps, center 23px wide repeat strip)
- `logo-big.png`: new logo (273x80)
- `bar-top-left/center/right.png`: wood top bar, 3-part (caps 349px, center 137px repeat-x), drawn as layered CSS backgrounds on `.topbar`

## TODO
- Real Google Play URL in the "Top Game Mobile" card (`index.html`, search for TODO)
- Social links (Discord / YouTube / itch.io)
- Card thumbnails (`.thumb`, e.g. `assets/thumbs/cozy-farm.png`)
- Pages: /games, /assets, /play, /apps  (/privacy, /apps/privacy, /games/privacy done)

## Play Online games
- `/play/cozy-cat-combo/` — single-file HTML game
- `/play/number-garden/` — Godot 4.5 web export (portrait). `index.html` is the page (game centred 9:16 in an iframe), `game/` is the export.
  - The export is named `ng` (`game/ng.html`, `ng.js`, `ng.pck` ...). Cloudflare Pages allows files up to 25 MiB, but `ng.wasm` is 38 MB, so it is stored as `game/ng.wasm.gz` and `game/wasm-gz.js` (loaded from the export's head include) unpacks it in the browser. `game/leaderboard.js` is the in-game leaderboard.
  - `_headers` sets `Cache-Control: no-cache` on `game/*` so players always get the newest build (files are revalidated, unchanged ones come back as 304).
  - To update: export "Web" from the Godot project (preset writes `build/web/ng.html`), gzip `ng.wasm` (`gzip -9 -n`), delete the raw `.wasm`, update `GZ_SIZE` in `wasm-gz.js`, copy `web/wasm-gz.js` and `web/leaderboard.js` from the Godot project plus the export into `game/`. If the `.wasm.gz` is unchanged (same Godot version), keep the old file.

- `/play/shabu-sort/` — ชาบู Sort (Shabu Sort), single-file HTML sort puzzle. Listed on the homepage, /play/ and in search. `game/index.html` is the game (also the claude.ai artifact), `game/img/` art, `game/music/` songs.
  - Leaderboard `GET/POST /api/scores?game=shabu-sort` (table `scores_ss`): level = levels cleared, tie-break = total stars, avatar = chef index 0–7. Players join from the in-game "ตารางอันดับ" button (nickname or Facebook). The game sends at most once every 45 s.
  - On soapyape.com the game loads AdSense H5 Games Ads (test mode, same as Cozy Cat Nap) and shows SoapyApe promos when no ad is ready; the prototype banner and "ลบโฆษณา" toggle are hidden there.

- `/play/shabu-feast/` — Shabu Feast ชาบูจัดเต็ม, Godot 4.5.1 web export (portrait). Listed on the homepage, /play/ and in search. `index.html` is the page (game centred 9:16 in an iframe, Leader Board on the side), `game/` is the export, named `sf` (`sf.html`, `sf.js`, `sf.pck` ...).
  - Same engine build as Number Garden, so `game/sf.wasm.gz` and `sf.js` are Number Garden's `ng.wasm.gz` / `ng.js` (Godot 4.5.1 official, single-threaded); `game/wasm-gz.js` unpacks the gzip in the browser. Only `sf.pck` (the game itself) changes between updates: rebuild it with `--export-pack "Web"` and update `"sf.pck":<bytes>` in `sf.html`'s `GODOT_CONFIG`.
  - Leaderboard `GET/POST /api/scores?game=shabu-feast` (table `scores_sf`): level = levels cleared (max 40), tie-break = total stars. `game/leaderboard.js` (loaded from `sf.html`) defines `window.SFLB`; the game calls it from `scripts/web_lb.gd`: nickname prompt once before the first game, a "อันดับผู้เล่น" button on the title screen, progress sent after each level won. Facebook login works too (name + photo).
  - On the web the game has no ads at all (ad provider `none`: no "watch ad" buttons, no interstitials) and uses its bundled font (Noto Sans Thai) because the browser cannot see system fonts.

- `/play/puifai-town/` — Puifai Town: Animal Claw Shop, 3D claw machine shop game (plain JS + three.js, also the claude.ai artifact). Full screen in both orientations. **Beta: `noindex`, not linked from the homepage, /play/, /games/, search or sitemap yet.**
  - `game/` is a straight copy of the game's working folder; there is no build step. `three.lib.js` is the bundled three.js, `music/` the shop songs.
  - Ranking: `functions/api/town.js` (`GET/POST /api/town`, table `scores_pt`), in game `rank.js`. Weekly (Monday 00:00 Bangkok), three leagues by shop size, score = average hearts (happy customers) per in-game day over the last 3-7 days; extra boards for beauty and Legendary prizes. Nothing is sent until the player presses "เข้าร่วมการแข่ง"; "ออกจากตาราง" deletes the player's rows. The board only switches on at soapyape.com and localhost.
  - To remove a shop: D1 console → `DELETE FROM scores_pt WHERE shop = '...';`

## Privacy pages
- `/privacy/` — website (keeps the old per-app section for apps already submitted with this URL)
- `/apps/privacy/` — all mobile apps; one section per app with an anchor (`#hellomonday`, `#hello2days`, `#sawasdee-tamwan`, `#sonavelle`; English: `-en` suffix)
- `/games/privacy/` — all games
- Never rename or delete a URL that a Play Store listing points to.

## app-ads.txt
- `/app-ads.txt` — AdMob authorized sellers, one AdMob account (pub-1191923210487951) for all apps and games. Served as text/plain via `_headers`. Never delete it.

## Terms of Service
- `/terms/` — one page for the website, all apps and games (Thai + English). Linked from Play Console → App content for each app. Never rename this URL.

## Leaderboards (Cloudflare D1): Cozy Cat Combo + Number Garden
`functions/api/scores.js` serves `GET/POST /api/scores?game=<game>` (`cozy-cat-combo` = default, table `scores`, tie-break stars; `number-garden` = table `scores_ng`, tie-break best single-level score). Number Garden's in-game forms are `play/number-garden/game/leaderboard.js` (called from Godot through JavaScriptBridge). One-time setup in Cloudflare:
1. Workers & Pages → D1 SQL database → Create database (e.g. `soapyape-scores`).
2. Pages project `soapyape` → Settings → Bindings (Functions) → Add → D1 database → variable name `DB` → choose the database. Apply to Production (and Preview if wanted), then redeploy.
Tables are created automatically on first request. Until `DB` is bound the game shows "ระบบอันดับยังไม่เปิดใช้งาน".
To remove a name: D1 console → `DELETE FROM scores WHERE name = '...';` (Number Garden: `scores_ng`)
