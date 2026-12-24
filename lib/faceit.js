// Only return the public CS2 fields used by the dashboard.
const playerId = '96db0152-c73b-4b9d-8bdd-d161ab79e1f1';
const profileURL = 'https://api.faceit.com/users/v1/nicknames/NeckI1T';
const cdnImage = url => /^https:\/\/distribution\.faceit-cdn\.net\/images\/[\w.-]+$/.test(url) ? url : null;
const matchesURL = 'https://faceitanalyser.com/matches/NeckI1T/cs2';

async function request(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response;
}

async function profile() {
    const { payload } = await (await request(profileURL)).json();
    const game = payload?.games?.cs2;
    if (payload?.id !== playerId || !Number.isInteger(game?.faceit_elo) ||
        !Number.isInteger(game.skill_level) || typeof game.is_calibrating !== 'boolean') {
        throw new Error('Unrecognized CS2 profile');
    }
    return {
        avatar: cdnImage(payload.avatar), cover: cdnImage(payload.cover_image_url),
        nickname: payload.nickname, country: payload.country,
        joined: payload.activated_at.slice(0, 10), region: game.region,
        elo: game.faceit_elo, level: game.skill_level,
        calibrating: game.is_calibrating, checked: Date.now()
    };
}

function cells(row) {
    return Array.from(row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi), cell =>
        cell[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function parseMatches(html) {
    if (!html.includes(playerId)) throw new Error('Wrong player');
    const table = html.match(/<table\b[^>]*maps_table--history[^>]*>([\s\S]*?)<\/table>/i)?.[1];
    if (!table) throw new Error('Missing match history');
    const rows = Array.from(table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi), row => row[1]);
    const headers = cells(rows.shift());
    const matches = [];
    for (const row of rows) {
        const id = row.match(/\/cs2\/room\/(1-[a-f0-9-]{36})"/i)?.[1];
        if (!id) continue;
        const values = cells(row);
        const field = key => values[headers.indexOf(key)];
        const score = field('Score')?.match(/^(\d+) \/ (\d+)$/);
        const date = field('Date');
        const map = row.match(/class="map-name">([^<]+)</)?.[1] || field('Map');
        const numbers = ['K', 'A', 'D'].map(key => field(key));
        if (!score || !/^\d{4}-\d\d-\d\d$/.test(date) || !map ||
            !numbers.every(value => /^\d+$/.test(value))) {
            throw new Error('Unrecognized match row');
        }
        // Placement games have scores but no public rating. Never interpolate them.
        const rating = field('Elo')?.match(/^(\d+)(?: \(([+-]?\d+)\))?$/);
        const placement = field('Elo')?.match(/^S(\d+) · P(\d+)$/);
        const [kills, assists, deaths] = numbers.map(Number);
        matches.push({
            id, date, map, us: Number(score[1]), them: Number(score[2]),
            kills, assists, deaths, elo: rating ? Number(rating[1]) : null,
            delta: rating?.[2] ? Number(rating[2]) : null,
            ...(placement && { season: Number(placement[1]), placement: Number(placement[2]) })
        });
        if (matches.length === 30) break;
    }
    if (matches.length < 10 || matches.some((m, i) => i && matches[i-1].date < m.date)) {
        throw new Error('Incomplete or unordered match history');
    }
    return matches;
}

async function history() {
    const matches = parseMatches(await (await request(matchesURL)).text());
    return { matches, checked: Date.now() };
}

module.exports = { profile, history, parseMatches };
