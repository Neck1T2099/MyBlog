# Nick’s Blog

**[Open the live site ↗](https://my-blog-zeta-two-43.vercel.app/)**

I’m Nick. This is where I share my projects, PC setup, and game that I’m building at my studio.

- [Projects](https://my-blog-zeta-two-43.vercel.app/pages/projects.html) — Curtu Simulator, currently in development
- [About me](https://my-blog-zeta-two-43.vercel.app/pages/about.html) — my FACEIT stats, [hardware](https://my-blog-zeta-two-43.vercel.app/pages/pc.html), peripherals, and setup video
- [Contacts](https://my-blog-zeta-two-43.vercel.app/pages/contacts.html) — where to find me online

## Run locally

Clone the repository and open `index.html` in a browser. The site uses plain HTML, CSS, and JavaScript. No build step or dependencies are required.

## FACEIT dashboard

The About page opens with a dated snapshot. On Vercel, `/api/faceit` checks the [NeckI1T profile](https://www.faceit.com/ru/players/NeckI1T) and [public CS2 match history](https://faceitanalyser.com/matches/NeckI1T/cs2). The page requests updates on load and every 15 minutes while visible. Upstream updates can lag. If a source is unavailable, the page marks the data as saved.

The profile uses the FACEIT avatar and cover. Season 9 and the team membership are from the supplied profile snapshot. The current view uses the latest 30 games and labels the window when the season extends beyond it. Match history links directly to the FACEIT rooms.

Select the last 10, 20, or 30 games. Each W or L opens that match's details. K/D uses total kills divided by total deaths in the selected games. Placement games count toward the record but have gaps in the graph when Elo is hidden.

To check the data sources locally, run `node -e "const f=require('./lib/faceit.js'); Promise.all([f.profile(),f.history()]).then(console.log)"` with Node.js 22 or newer. If the history table changes, update `parseMatches` in `lib/faceit.js`.

## Where to make changes

| File or directory | Purpose |
| --- | --- |
| `index.html` | Homepage, greeting, and featured project |
| `pages/` | About me, Blog, Projects, and Contacts |
| `styles/style.css` | Layout, colors, and responsive styles |
| `styles/faceit.css`, `scripts/faceit.js` | Dashboard layout, rating chart, and match selector |
| `scripts/faceit-snapshot.js` | Offline fallback with original check times |
| `scripts/script.js` | Optional greeting saved in the browser |
| `scripts/landscape.js` | Animated pixel art sky, forest, and lake |
| `scripts/theme.js` | Browser color scheme and per-tab theme switch |
| `scripts/transitions.js` | Page transitions that respect reduced motion preferences |
| `images/` | Avatar, social icons, and setup video |

When changing the featured game, update both `index.html` and `pages/projects.html`.

[MIT License](LICENSE)
