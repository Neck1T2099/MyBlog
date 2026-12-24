const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let fadeOut;

window.addEventListener('pageshow', () => {
    fadeOut?.cancel();
    fadeOut = null;
});

document.addEventListener('click', event => {
    const link = event.target.closest('a[href$=".html"]');
    if (!link || link.origin !== location.origin || link.target || event.defaultPrevented ||
        event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.altKey || reducedMotion.matches) return;

    event.preventDefault();
    if (fadeOut || link.href === location.href || link.matches('nav [aria-current="page"]')) return;
    const main = document.querySelector('main');
    fadeOut = main.animate(
        [{ opacity: getComputedStyle(main).opacity }, { opacity: 0 }],
        { duration: 150, fill: 'forwards' }
    );
    fadeOut.onfinish = () => location.assign(link.href);
});
