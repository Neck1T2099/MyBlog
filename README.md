# Nick’s Blog

**[Open the live site ↗](https://my-blog-zeta-two-43.vercel.app/)**

I’m Nick. This is where I share my projects, PC setup, and game that I’m building at my studio.

- [Projects](https://my-blog-zeta-two-43.vercel.app/pages/projects.html) — watch the [Curtu Simulator gameplay trailer](https://my-blog-zeta-two-43.vercel.app/pages/curtu.html)
- [About me](https://my-blog-zeta-two-43.vercel.app/pages/about.html) — my FACEIT stats, [hardware](https://my-blog-zeta-two-43.vercel.app/pages/about.html#pc), and setup video
- [Contacts](https://my-blog-zeta-two-43.vercel.app/pages/contacts.html) — where to find me online

## Run locally

Clone the repository and serve the root folder with a static HTTP server. For example, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). No build step is required.

## PC hardware

Select a component in [My PC](https://my-blog-zeta-two-43.vercel.app/pages/about.html#pc) to rotate and zoom in. The viewer loads [Three.js](scripts/vendor/three.LICENSE.txt) and the selected component’s [product photos](images/pc/SOURCES.md) on demand. Opening the HTML directly or using a browser without WebGL shows static previews.

## FACEIT dashboard

The About page opens with a dated snapshot. On Vercel, `/api/faceit` checks the [NeckI1T profile](https://www.faceit.com/ru/players/NeckI1T) and [public CS2 match history](https://faceitanalyser.com/matches/NeckI1T/cs2). The page requests updates on load and every 15 minutes while visible. Upstream updates can lag. If a source is unavailable, the page marks the data as saved.

The profile uses the FACEIT avatar and cover. Season 9 and the team membership are from the supplied profile snapshot. The current view uses the latest 30 games and labels the window when the season extends beyond it. Match history links directly to the FACEIT rooms.

Select the last 10, 20, or 30 games. Each W or L opens that match's details. K/D uses total kills divided by total deaths in the selected games. Placement games count toward the record but have gaps in the graph when Elo is hidden.

The profile uses [FACEIT level badges](https://support.faceit.com/hc/en-us/articles/10525200579740-FACEIT-CS2-Elo-and-skill-levels), the official [Steam](https://store.fastly.steamstatic.com/public/shared/images/header/logo_steam.svg) and [Counter-Strike 2](https://cdn.fastly.steamstatic.com/apps/csgo/images/csgo_react/global/logo_counterstrike2_white.svg) logos, and the supplied Rivium Esports emblem.

To check the data sources locally, run `node -e "const f=require('./lib/faceit.js'); Promise.all([f.profile(),f.history()]).then(console.log)"` with Node.js 22 or newer. If the history table changes, update `parseMatches` in `lib/faceit.js`.

## Where to make changes

| File or directory | Purpose |
| --- | --- |
| `index.html` | Homepage, greeting, and featured project |
| `pages/` | About me, Blog, Projects, and Contacts |
| `pages/curtu.html`, `styles/curtu.css`, `videos/curtu-trailer*` | Curtu Simulator development log, trailer, mobile version and English captions |
| `styles/style.css` | Layout, colors, and responsive styles |
| `styles/parts.css`, `scripts/parts.js`, `scripts/pc-models.js` | Component list, viewer controls, and 3D geometry |
| `styles/faceit.css`, `scripts/faceit.js` | Dashboard layout, rating chart, and match selector |
| `scripts/faceit-snapshot.js` | Offline fallback with original check times |
| `scripts/script.js` | Optional greeting saved in the browser |
| `scripts/landscape.js` | Animated pixel art sky, forest, and lake |
| `scripts/banners.js`, `styles/banners.css` | Page illustrations and responsive banner layouts |
| `scripts/theme.js` | Browser color scheme and per-tab theme switch |
| `scripts/transitions.js` | Page transitions that respect reduced motion preferences |
| `images/` | Avatar, social icons, and setup video |

When changing the featured game, update both `index.html` and `pages/projects.html`.

The game's release workflow updates `data/curtu-devlog.json` on `main`. Pull the latest commits before editing the site. Keep the introductory alpha article in `pages/curtu.html` and new updates in the feed. The page shows the three newest entries and keeps older entries under Earlier updates.

[MIT License](LICENSE)
