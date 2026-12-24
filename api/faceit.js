const { profile, history } = require('../lib/faceit');

// Coalesce requests within a warm instance as well as caching at the edge.
let pending, expires = 0;
module.exports = async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).end();
    if (Date.now() >= expires) {
        expires = Date.now() + 300000;
        pending = Promise.allSettled([profile(), history()]);
    }
    const [player, games] = await pending;
    const complete = player.value && games.value;
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=' + (complete ? 900 : 300));
    return res.status(200).json({ player: player.value ?? null, games: games.value ?? null });
};
