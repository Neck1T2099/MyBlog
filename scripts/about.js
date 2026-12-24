(() => {
    const header = document.querySelector('#top');
    const stats = document.querySelector('#faceit');
    const copy = document.querySelector('.intro-copy');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const guide = document.querySelector('.section-guide');
    const links = guide?.querySelectorAll('a');
    let active;

    function updateGuide() {
        if (!guide) return;
        const index = stats.getBoundingClientRect().top <= innerHeight / 2 ? 1 : 0;
        if (index === active) return;
        active = index;
        links[1 - index].removeAttribute('aria-current');
        links[index].setAttribute('aria-current', 'location');
        guide.classList.toggle('at-stats', index === 1);
        guide.querySelector('.scroll-hint').textContent = index ? 'Scroll up' : 'Scroll down';
    }

    function fitIntro() {
        document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
    }
    fitIntro();
    new ResizeObserver(fitIntro).observe(header);
    updateGuide();
    window.addEventListener('scroll', updateGuide, { passive:true });
    window.addEventListener('resize', updateGuide);

    // Only snap across the introduction. Long pages and match lists scroll normally.
    function destination(delta, target) {
        if (target.closest('.match-list') || !delta) return null;
        const distance = stats.offsetTop - scrollY;
        if (delta > 0 && distance > 1 && distance <= innerHeight + 1) return stats;
        if (delta < 0 && distance >= -1 && scrollY > 1) return header;
        return null;
    }

    let moving = false;
    let timer;
    function finished() {
        moving = false;
        clearTimeout(timer);
    }
    document.addEventListener('scrollend', finished);
    function jump(section) {
        moving = !motion.matches;
        clearTimeout(timer);
        timer = setTimeout(finished, 950);
        section.scrollIntoView({ block:'start' });
    }

    window.addEventListener('wheel', event => {
        if (event.ctrlKey || event.shiftKey || !event.cancelable ||
            Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
        const section = destination(event.deltaY, event.target);
        if (!section && !moving) return;
        event.preventDefault();
        if (!moving) jump(section);
    }, { passive:false });

    let start, swiping;
    window.addEventListener('touchstart', event => {
        start = event.touches.length === 1 ? event.touches[0] : null;
        swiping = false;
    }, { passive:true });
    window.addEventListener('touchmove', event => {
        if (!start || event.touches.length !== 1 || !event.cancelable) return;
        const finger = event.touches[0];
        const delta = start.clientY - finger.clientY;
        const section = destination(delta, event.target);
        if (!swiping && (!section || Math.abs(delta) <= Math.abs(start.clientX - finger.clientX))) {
            start = null;
            return;
        }
        event.preventDefault();
        if (!swiping && Math.abs(delta) >= 12) {
            swiping = true;
            jump(section);
        }
    }, { passive:false });

    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.intersectionRatio < .01 || motion.matches) continue;
            entry.target.animate([
                { opacity:0, transform:entry.target === copy ? 'translateY(12px)' : 'none' },
                { opacity:1, transform:'none' }
            ], { duration:460, easing:'ease-out' });
        }
    }, { threshold:.01 });
    reveal.observe(copy);
    reveal.observe(stats);
})();
