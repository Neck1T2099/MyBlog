// The build feed is public. The site never contacts the private game repository.
(() => {
    const feed = document.getElementById('game-updates');
    const dates = new Intl.DateTimeFormat('en-GB', {
        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
    });

    function renderUpdate({ date, notes }) {
        const article = document.createElement('article');
        const time = document.createElement('time');
        time.dateTime = date;
        time.textContent = dates.format(new Date(date));
        article.append(time);
        for (const note of notes) {
            const text = document.createElement('p');
            text.textContent = note;
            article.append(text);
        }
        return article;
    }

    async function loadUpdates() {
        const response = await fetch('../data/curtu-devlog.json', { cache: 'no-cache' });
        if (!response.ok) return;
        const entries = await response.json();
        if (!entries.length) return;
        const posts = entries.map(renderUpdate);
        feed.replaceChildren(...posts.slice(0, 3));
        if (posts.length > 3) {
            const older = document.createElement('details');
            const summary = document.createElement('summary');
            summary.textContent = 'Earlier updates (' + (posts.length - 3) + ')';
            older.append(summary, ...posts.slice(3));
            feed.append(older);
        }
        feed.hidden = false;
    }

    loadUpdates().catch(() => {
        // The trailer and original alpha article are always available offline.
        feed.hidden = true;
    });
})();
