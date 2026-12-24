// Apply the saved palette before the browser paints the page.
(() => {
    const root = document.documentElement;
    function restore() {
        try {
            root.classList.toggle('day', localStorage.getItem('theme') === 'day');
        } catch { /* Keep the current mode when storage is disabled. */ }
    }
    restore();

    document.addEventListener('DOMContentLoaded', () => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'theme-toggle';
        button.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <g class="sun"><circle cx="12" cy="12" r="4"/>
                    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
                </g>
                <path class="moon" d="M20.8 14a9 9 0 0 1-10.9-11 9.1 9.1 0 1 0 10.9 11Z"/>
            </svg>`;
        function label() {
            const next = root.classList.contains('day') ? 'night' : 'day';
            button.title = 'Switch to ' + next + ' mode';
            button.setAttribute('aria-label', button.title);
        }
        label();
        document.querySelector('.header-actions').append(button);
        button.addEventListener('click', () => {
            const day = root.classList.toggle('day');
            label();
            try { localStorage.setItem('theme', day ? 'day' : 'night'); } catch {}
        });
        function sync() {
            restore();
            label();
        }
        window.addEventListener('pageshow', sync);
        window.addEventListener('storage', sync);
    });
})();
