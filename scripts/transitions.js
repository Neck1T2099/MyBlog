const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let fadeOut;

window.addEventListener('pageshow', () => {
    fadeOut?.cancel();
    fadeOut = null;
    if (!reducedMotion.matches) {
        document.querySelector('main').animate([{ opacity: 0 }, { opacity: 1 }], 220);
    }
});

document.addEventListener('click', event => {
    const link = event.target.closest('a[href$=".html"]');
    if (!link || link.origin !== location.origin || link.target || event.defaultPrevented ||
        event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.altKey || reducedMotion.matches) return;

    event.preventDefault();
    if (fadeOut) return;
    fadeOut = document.querySelector('main').animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 150, fill: 'forwards' }
    );
    fadeOut.onfinish = () => location.assign(link.href);
});
