# SIBSMAS WINTER GAMES

A Christmas game-show experience for a family white elephant gift exchange.
The host runs it from a laptop (mirror to a TV if you like); competitors play
verbally. Six illustrated buildings in a Winter Wonderland village, each a
different mini-game. Whoever is being stolen from picks the challenge, with a
Hall of Fame awards screen at the end of the night.

## Quick start (play tonight, no install)

Open **`sibsmas-winter-games.html`** (the single-file build) in any modern
browser. Everything — code, styles, artwork — is inside that one file.
Results save in that browser's local storage.

> Note: the display fonts load from Google Fonts when online; offline it
> falls back to elegant serif/sans system fonts and everything still works.

## Run from source

```bash
npm install
npm run dev        # local dev server (prints a localhost URL)
npm run build      # production build into dist/
npm run preview    # preview the production build
npm run build:single   # one self-contained HTML file in dist-single/
npm test           # unit tests (stats / scoring / export)
```

Stack: React + TypeScript + Vite, plain CSS, lucide-react icons.
No backend, no accounts, no database. Session data persists in
`localStorage` (duel log + settings survive refresh).

## Put it on GitHub + GitHub Pages

1. Create an empty repository on GitHub (e.g. `sibsmas-winter-games`).
2. Push this folder:
   ```bash
   git init && git add . && git commit -m "Sibsmas Winter Games V1"
   git branch -M main
   git remote add origin https://github.com/<your-username>/sibsmas-winter-games.git
   git push -u origin main
   ```
3. Deploy options:
   - **GitHub Pages (simplest):** run `npm run build`, then publish the
     `dist/` folder. Easiest path: install the `gh-pages` package
     (`npm i -D gh-pages`), add `"deploy": "gh-pages -d dist"` to
     package.json scripts, run `npm run build && npm run deploy`, then in
     the repo go to Settings → Pages and select the `gh-pages` branch.
     Vite is already configured with `base: './'`, so asset paths work
     under a project subpath.
   - **Vercel / Netlify:** import the repo; build command `npm run build`,
     output directory `dist`. No other config needed.

## Make it yours

### Player roster & avatars — `src/config/players.ts`
Replace the placeholder names (Player One, Player Two, …) with your family.
Add/remove entries freely. Each person gets a built-in illustrated avatar
styled by their `color` / `skin` / `hair` / `accessory` fields.

**Custom caricatures:** drop a square image into `public/avatars/`
(e.g. `public/avatars/kimaya.png`) and set `avatar: 'avatars/kimaya.png'`
on that player. It replaces the illustrated avatar everywhere — selection,
snow globe, games, winner screen, Hall of Fame.

### Game content — `src/data/`
| File | Contents |
|---|---|
| `logo.ts` | Zoomed-in logos and taglines |
| `spelling.ts` | Spelling words by difficulty, with definitions |
| `prices.ts` | Guess-the-Price products — **prices are labeled samples; verify/edit before the event** (the host can also edit the price in-game before revealing) |
| `survey.ts` | Survey Says questions/answers — points are curated game points, not real survey data |
| `trivia.ts` | General + Christmas trivia, four choices each |

All content is plain typed arrays with comments — edit, add, or remove
entries without touching UI code.

### Settings (in-app gear icon)
Mute, reduced motion, and the minimum-games threshold for the
Highest Win Rate award. Persisted in localStorage.

## How a duel flows

1. On the village street, tap the **thief**, then the **gift owner**.
2. The gift owner picks a shop, or taps **Surprise us** and lets the snow
   globe choose. Shops they already defended with tonight are **snowed in**
   (the host can dig one out). Once all six are used, they all thaw.
3. The pair race into the shop and play. The host controls scoring, timers
   and reveals.
4. If the thief wins, the gift is stolen. If the owner wins, **or it's a
   tie**, it stays. The host can correct this, then **Save & back to the
   village**. Discarded duels don't count and don't snow in the shop.

## Host panel

The clipboard button (top right) lists every question, answer and rule, game by
game. It shows all the answers, so keep it off the TV: open the site with
`#host` on the end of the address on your phone instead.

## End of night

**The Sibsmas Hall of Fame** (trophy button / village signpost) computes
awards and a leaderboard from the duel log: champion, most games played,
win rate, most challenged, most successful challenger, most popular game,
total duels — ties shown in full. Duel history can be reviewed, edited
(winner / score / gift transfer), deleted, and exported as JSON or CSV.

## Resetting event data

Hall of Fame → **Reset Event** (asks for confirmation) clears the duel log.
Settings and roster are untouched. To wipe everything, clear the site's
local storage in your browser.

## Known limitations (V1)

- Placeholder roster names and illustrated avatars until you edit
  `src/config/players.ts` (see above).
- Guess-the-Price prices are sample values to verify before the event.
- Logo artwork in `src/assets/logos` comes from Simple Icons (CC0) and Wikimedia
  Commons (public domain), except Amul, DreamWorks, Fevicol and Haldiram’s, which
  Wikipedia lists as fair use, and the Parle-G picture, which the host supplied. The logos are still trademarks of their owners.
- Sound is generated with WebAudio (bells/chime/buzzer/fanfare) — no audio
  files needed; mute persists.
- Data lives in one browser's localStorage — use the same laptop/browser
  all night, and export JSON/CSV if you want a keepsake copy.
- Designed for 16:9 laptop/TV; basic responsive layout on smaller screens.

Live at https://rkimaya.github.io/sibsmas-winter-games-26/
