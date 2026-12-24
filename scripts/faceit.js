(() => {
    const byId = id => document.getElementById(id);
    const dashboard = document.querySelector('.dashboard');
    const plot = byId('plot');
    const results = byId('results');
    const periods = document.querySelectorAll('.period button');
    const saved = window.faceitSnapshot;
    let { player, games } = saved;
    let count = 10, selected = 0, current = [];
    const date = (value, year = false) => new Date(value).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: year ? 'numeric' : undefined, timeZone: 'UTC'
    });
    const sign = n => n > 0 ? '+' + n : String(n);
    const format = n => n.toLocaleString('en-US');
    const result = m => m.us > m.them ? 'W' : m.us < m.them ? 'L' : 'D';
    const tone = n => n > 0 ? 'win' : n < 0 ? 'loss' : '';

    function drawGraph() {
        const ratings = current.map(m => m.elo).filter(Number.isFinite);
        const low = Math.floor(Math.min(...ratings) / 50) * 50;
        const high = Math.max(low + 50, Math.ceil(Math.max(...ratings) / 50) * 50);
        const x = i => i * 100 / (current.length - 1);
        const y = elo => 88 - (elo - low) / (high - low) * 76;
        byId('start-date').textContent = date(current[0].date);
        byId('end-date').textContent = date(current.at(-1).date);
        byId('missing').textContent = ratings.length === current.length ? '' : 'Gaps = hidden Elo';
        // Separate paths keep placement matches from looking like a rating change.
        let lines = '', dots = '', path = '', start;
        current.forEach(({ elo }, i) => {
            if (elo === null) return;
            if (!path) start = x(i);
            path += (path ? ' L' : 'M') + x(i) + ' ' + y(elo);
            if (current[i + 1]?.elo == null) {
                lines += `<path d="${path} L${x(i)} 100 H${start} Z" fill="url(#area)"/>
                    <path d="${path}" vector-effect="non-scaling-stroke" stroke="var(--accent)"
                        stroke-width="3" stroke-linejoin="round" fill="none"/>`;
                path = '';
            }
            dots += `<span class="point" data-index="${i}" style="top:${y(elo)}%;left:${x(i)}%"></span>`;
        });
        const ticks = [high, Math.round((low + high) / 2), low];
        plot.innerHTML = ratings.length ? `
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <defs><linearGradient id="area" x2="0" y2="1">
                    <stop stop-color="var(--accent)" stop-opacity=".36"/>
                    <stop offset="1" stop-color="var(--accent)" stop-opacity=".02"/>
                </linearGradient></defs>
                <path d="M0 12H100 M0 50H100 M0 88H100" fill="none" stroke="var(--muted)"
                    stroke-dasharray="3 5" stroke-opacity=".22" vector-effect="non-scaling-stroke"/>
                ${lines}
            </svg>${dots}` + ticks.map(n =>
                `<span class="tick" style="top:${y(n)}%">${format(n)}</span>`).join('')
            : 'No public Elo for these matches.';
    }

    function selectMatch(i) {
        selected = i;
        const m = current[i];
        Array.from(results.children).forEach((button, j) => button.setAttribute('aria-pressed', i === j));
        plot.querySelector('.selected')?.classList.remove('selected');
        plot.querySelector('[data-index="' + i + '"]')?.classList.add('selected');
        byId('map').textContent = m.map;
        byId('played').dateTime = m.date;
        byId('played').textContent = date(m.date, true);
        byId('score').textContent = m.us + ' : ' + m.them;
        byId('score').className = tone(m.us - m.them);
        byId('kda').textContent = [m.kills, m.deaths, m.assists].join(' / ');
        byId('change').textContent = m.delta == null ? '—' : sign(m.delta) + ' Elo';
        byId('change').className = tone(m.delta);
        byId('match-rating').textContent = m.elo == null ? 'Elo hidden' : format(m.elo) + ' Elo';
        byId('room').href = 'https://www.faceit.com/en/cs2/room/' + m.id;
    }

    function renderMatches(size, keepId) {
        count = size;
        current = games.matches.slice(0, count).reverse();
        periods.forEach(button => button.setAttribute('aria-pressed', Number(button.textContent) === count));
        const total = field => current.reduce((sum, match) => sum + match[field], 0);
        const wins = current.filter(m => result(m) === 'W').length;
        const losses = current.filter(m => result(m) === 'L').length;
        const draws = current.length - wins - losses;
        byId('record').innerHTML = `<span class="win">${wins}W</span> <span class="loss">${losses}L</span>` +
            (draws ? ' ' + draws + 'D' : '');
        byId('win-rate').textContent = +(wins * 100 / current.length).toFixed(1) + '%';
        byId('kd').textContent = total('deaths') ? (total('kills') / total('deaths')).toFixed(2) : '—';
        byId('avg-kills').textContent = (total('kills') / current.length).toFixed(1);
        let streak = 0, best = 0;
        results.replaceChildren();
        current.forEach((m, i) => {
            const letter = result(m);
            streak = letter === 'W' ? streak + 1 : 0;
            best = Math.max(streak, best);
            const button = document.createElement('button');
            button.className = tone(m.us - m.them);
            button.textContent = letter;
            const score = m.us + ':' + m.them;
            button.title = [date(m.date, true), m.map, letter + ' ' + score,
                m.elo == null ? 'Elo hidden' : format(m.elo) + ' Elo'].join(' · ');
            button.setAttribute('aria-label', button.title);
            button.onclick = () => selectMatch(i);
            results.append(button);
        });
        byId('streak').textContent = best + (best === 1 ? ' win' : ' wins');
        drawGraph();
        const index = current.findIndex(m => m.id === keepId);
        selectMatch(index < 0 ? current.length - 1 : index);
    }

    function renderPlayer() {
        byId('rating-label').textContent = player.calibrating ? 'Last Elo' : 'Elo';
        byId('rating').textContent = format(player.elo);
        byId('level').textContent = (player.calibrating ? 'Last level ' : 'Level ') + player.level;
        byId('placements').hidden = !player.calibrating;
    }

    function checked(savedOnly) {
        const oldest = Math.min(player.checked, games.checked);
        const stamp = new Date(oldest).toLocaleString('en-GB', {
            day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'
        });
        byId('freshness').textContent = (savedOnly ? 'Saved data · ' : 'Checked · ') + stamp;
    }

    async function refresh() {
        try {
            const response = await fetch('/api/faceit', { signal: AbortSignal.timeout(10500) });
            if (!response.ok) throw new Error('Stats unavailable');
            const data = await response.json();
            if (data.player && data.player.checked >= player.checked) {
                player = data.player;
                renderPlayer();
            }
            if (data.games && data.games.checked >= games.checked) {
                const changed = JSON.stringify(games.matches) !== JSON.stringify(data.games.matches);
                const id = selected === current.length - 1 ? null : current[selected].id;
                games = data.games;
                if (changed) renderMatches(count, id);
            }
            checked(!data.games || !data.player);
        } catch {
            checked(true);
        }
    }

    periods.forEach(button => button.onclick = () => renderMatches(Number(button.textContent)));
    function nearest(event) {
        const rect = plot.getBoundingClientRect();
        const position = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        return Math.round(position * (current.length - 1));
    }
    plot.addEventListener('click', event => selectMatch(nearest(event)));
    const tip = document.createElement('span');
    tip.className = 'plot-tip';
    plot.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        const i = nearest(event);
        const m = current[i];
        const delta = m.delta == null ? '' : ' (' + sign(m.delta) + ')';
        const rating = m.elo == null ? 'Elo hidden' : format(m.elo) + ' Elo' + delta;
        tip.textContent = date(m.date) + ' · ' + m.map + '\n' + rating;
        const point = plot.querySelector('[data-index="' + i + '"]');
        const x = i / (current.length - 1) * plot.clientWidth;
        plot.append(tip);
        tip.style.left = Math.max(0, Math.min(x - tip.offsetWidth / 2, plot.clientWidth - tip.offsetWidth)) + 'px';
        tip.style.top = point && point.offsetTop < plot.clientHeight / 2 ? '56%' : '0';
    });
    plot.addEventListener('pointerleave', () => tip.remove());
    renderPlayer();
    renderMatches(count);
    checked(true);
    dashboard.hidden = false;
    if (location.protocol !== 'file:') {
        refresh();
        setInterval(() => { if (!document.hidden) refresh(); }, 15 * 60 * 1000);
    }
})();
