// The scene shares its daylight value with the page's CSS transition.
(() => {
    const canvas = document.querySelector('.hero canvas, .banner canvas');
    const scene = canvas.dataset.scene;
    const city = scene === 'rotterdam' || scene === 'curtu';
    const ctx = canvas.getContext('2d', { alpha: false });
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const height = 220, shore = 174;
    const moonY = scene === 'projects' ? 57 : scene === 'rotterdam' ? 66 : 79;
    let width, center, night, day, stars, clouds;

    function randomSequence(seed) {
        return () => (seed = seed * 16807 % 2147483647) / 2147483647;
    }

    function layer() {
        const surface = document.createElement('canvas');
        surface.width = width;
        surface.height = height;
        return surface.getContext('2d');
    }

    // Cache both palettes with identical silhouettes. Only the sky objects,
    // reflected light and the wind displacement need updating between frames.
    function scenery(light) {
        const random = randomSequence(49);
        const sky = layer(), hills = layer(), water = layer(), trees = layer();
        const gradient = sky.createLinearGradient(0, 0, 0, height);
        const colors = light
            ? ['#517f94', '#8baaaa', '#e3b985', '#dd9566', '#ac6c60']
            : ['#100f26', '#292052', '#68419c', '#e387bd', '#39245f'];
        colors.forEach((color, i) => gradient.addColorStop(i / 4, color));
        sky.fillStyle = gradient;
        sky.fillRect(0, 0, width, height);

        function pine(target, x, y, size) {
            target.fillRect(x, y - size, 1, size);
            for (let j = 2; j < size * .92; j++) {
                const r = Math.floor((j % 6 + j * .4) * (.22 + random() * .32));
                target.fillRect(x - r, y - size + j, 2 * r + 1, 1);
            }
        }

        const ridges = light
            ? ['#c78e6a', '#bd8680', '#70898d', '#406f72']
            : ['#8650a0', '#533580', '#342363', '#201845'];
        if (!city) ridges.forEach((color, i) => {
            hills.fillStyle = color;
            let noise = 0;
            for (let x = 0; x < width; x++) {
                noise = noise * .93 + random() * 3 - 1.5;
                const d = Math.min(1, Math.abs(x - center) / 120);
                const slope = 32 + 14 * Math.sin(x / 17 + i * 4) + 9 * Math.sin(x / 8 + i);
                const y = Math.floor(shore - 29 + i * 9 - d * slope + noise);
                hills.fillRect(x, y, 1, shore - y);
                if (i >= 2 && random() < .45) pine(hills, x, y, Math.ceil(random() * i * 3));
            }
        });

        water.fillStyle = light ? '#578e90' : '#493579';
        water.fillRect(0, shore, width, height - shore);
        for (let y = shore; y < height; y++) {
            water.fillStyle = light ? '#31647255' : '#21194377';
            for (let j = 0; j < 40; j++) {
                water.fillRect(Math.floor(random() * width), y, Math.ceil(random() * 30), 1);
            }
            const spread = 28 + (y - shore) * 2;
            for (let j = 0; j < 6; j++) {
                water.fillStyle = light ? (j ? '#ffdb9388' : '#ffd290') : (j ? '#f18cca66' : '#ffcdba');
                water.fillRect(Math.floor(center + (random() - .5) * spread - 6), y, Math.ceil(random() * 16), 1);
            }
        }

        trees.fillStyle = light ? '#22454a' : '#0d0c19';
        for (let x = 0; x < width; x++) {
            const d = Math.abs(x - center);
            const y = Math.floor(229 - Math.min(69, d * .34) + 5 * Math.sin(x / 20));
            trees.fillRect(x, y, 1, 80);
            if (d > 56 && random() < .25) {
                pine(trees, x, y, Math.round(Math.min(86, (d - 50) * .68) * (.25 + .75 * random())));
            }
        }
        const layers = { sky: sky.canvas, hills: hills.canvas, water: water.canvas, trees: trees.canvas };
        if (scene) {
            const detail = layer();
            window.drawBanner(scene, {detail, water, width, center, light, random:randomSequence(921)});
            layers.detail = detail.canvas;
        }
        return layers;
    }

    function drawStars(t, opacity) {
        ctx.fillStyle = '#fff2ef';
        for (const star of stars) {
            const { x, y, phase, bright } = star;
            ctx.globalAlpha = opacity * (.64 + .3 * Math.sin(phase + t * (.7 + phase * .15)));
            ctx.fillRect(x, y, 1, 1);
            if (bright) {
                ctx.globalAlpha *= .7;
                ctx.fillRect(x - 1, y, 3, 1);
                ctx.fillRect(x, y - 2, 1, 5);
            }
        }
        // One short trail every few seconds, with a different starting point.
        const pass = Math.floor(t / 8);
        const progress = (t % 8) / 1.65;
        if (progress < 1 && !motion.matches) {
            const start = center + [-42, Math.min(105, width - center - 4), 30, -94][pass % 4];
            for (let j = 0; j < 30; j++) {
                const x = Math.round(start - progress * 84 + j);
                const y = Math.round(14 + (pass % 3) * 7 + (start - x) * .47);
                ctx.globalAlpha = opacity * Math.sin(progress * Math.PI) * (1 - j / 30) ** 2;
                ctx.fillRect(x, y, 2, 1);
            }
        }
        ctx.globalAlpha = 1;
    }

    function drawCelestialBody(t, y, light) {
        const radius = Math.round(26 + light * 4);
        // Slide the cutout out of the disc as dawn approaches. Leaving the
        // pixels untouched lets the sky and its glow show through the crescent.
        const dx = 11 + 46 * light, dy = -8 - 12 * light;
        for (let row = -radius; row <= radius; row++) {
            const r = Math.round(Math.sqrt(radius ** 2 - row ** 2 + 14));
            const inset = 25 ** 2 - (row - dy) ** 2;
            const cut = Math.sqrt(Math.max(0, inset));
            const left = Math.round(dx - cut), right = Math.round(dx + cut);
            const shade = (1 - light) * (row + radius) / (2 * radius) + (row > 6 ? light : 0);
            ctx.fillStyle = `rgb(255,${234 - 18 * shade - light * 23},${213 - 19 * shade - light * 83})`;
            if (inset <= 0 || left > r) {
                ctx.fillRect(center - r, y + row, 2 * r + 1, 1);
            } else {
                if (left > -r) ctx.fillRect(center - r, y + row, left + r, 1);
                if (right < r) ctx.fillRect(center + right + 1, y + row, r - right, 1);
            }
        }

        const sparkle = Math.max(0, 1 - light * 3);
        if (!sparkle) return;
        ctx.fillStyle = '#fff2de';
        for (const [x, offset, size] of [[10,-9,4], [22,-20,2]]) {
            ctx.globalAlpha = sparkle * (.8 + .17 * Math.sin(t * 1.4 + x));
            const sx = center + x, sy = y + offset;
            ctx.fillRect(sx, sy - size, 1, 2 * size + 1);
            ctx.fillRect(sx - size + 1, sy, 2 * size - 1, 1);
            if (size > 2) ctx.fillRect(sx - 1, sy - 1, 3, 3);
        }
        ctx.globalAlpha = 1;
    }

    function drawSky(t, light) {
        if (light < 1) drawStars(t, 1 - light);
        const y = Math.round(moonY - light * (scene ? 11 : 20) + 10 * Math.sin(light * Math.PI));
        const glow = ctx.createRadialGradient(center, y, 18, center, y, 112);
        glow.addColorStop(0, `rgba(255,${167 + light * 22},${207 - light * 112},.56)`);
        glow.addColorStop(1, 'rgba(255,153,140,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(center - 112, 0, 224, height);
        drawCelestialBody(t, y, light);

        for (const cloud of clouds) {
            const { x, y, speed, parts, high } = cloud;
            if (high && light === 0) continue;
            const left = (x + t * speed) % (width + 120) - 100 - (high ? (1 - light) * 65 : 0);
            ctx.globalAlpha = high ? .82 * light : .13 + .36 * light;
            ctx.fillStyle = high ? '#ebd6b7' : `rgb(255,${185 + light * 53},${207 - light * 10})`;
            for (const [dx, dy, w, h] of parts) ctx.fillRect(left + dx, y + dy, w, h);
        }
        ctx.globalAlpha = 1;
    }

    function draw(t) {
        const light = Number(getComputedStyle(document.documentElement).getPropertyValue('--day'));
        function paint(key, drawLayer) {
            if (light < 1) drawLayer(night[key]);
            if (light > 0) {
                ctx.globalAlpha = light;
                drawLayer(day[key]);
                ctx.globalAlpha = 1;
            }
        }
        const full = image => ctx.drawImage(image, 0, 0);
        paint('sky', full);
        drawSky(t, light);
        paint('hills', full);
        paint('water', image => {
            for (let y = shore; y < height; y++) {
                const ripple = (2.2 * Math.sin(t * 1.3 - y * .74) + 1.5 * Math.sin(t * .81 + y * 1.2)) * .8;
                ctx.drawImage(image, 0, y, width, 1, ripple - 3, y, width + 6, 1);
            }
        });
        if (!city) paint('trees', image => {
            // Shift the tops by about one pixel, keeping the roots fixed.
            const wind = 1.1 * Math.sin(t * .85) + .42 * Math.sin(t * 1.7);
            for (let y = 60; y < 160; y += 4) {
                const dx = wind * ((160 - y) / 90) ** 2;
                ctx.drawImage(image, 0, y, width, 4, dx - 2, y, width + 4, 4);
            }
            ctx.drawImage(image, 0, 160, width, 60, -2, 160, width + 4, 60);
        });
        if (scene) {
            paint('detail', full);
            window.drawBannerHighlights(scene, ctx, center, t);
        }
    }

    function resize() {
        canvas.height = height;
        width = canvas.width = Math.round(height * canvas.clientWidth / canvas.clientHeight);
        center = Math.floor(width * .746);
        if (scene) {
            // Reserve room beside the moon for the page's main illustration.
            const anchor = width * (canvas.clientWidth <= 850 ? .51 : .69);
            center = Math.round(anchor - Math.min(68, width * .14));
        }
        night = scenery(false);
        day = scenery(true);
        const random = randomSequence(23);
        stars = Array.from({ length: width * .54 }, (_, i) => ({
            x: Math.floor(random() * width), y: Math.floor(random() * 122),
            phase: random() * 6.28, bright: i % 19 === 0
        })).filter(star => Math.hypot(star.x - center, star.y - moonY) > 33);
        clouds = Array.from({ length: Math.ceil(width / 17) }, (_, i) => {
            const high = i % 4 === 0;
            const parts = high
                ? [[0,0,66,3],[8,-4,45,5],[16,-8,24,5],[22,-11,11,4],[46,-6,9,7],[59,-2,16,3],[78,1,7,1]]
                : Array.from({ length: 7 }, () => [Math.floor(random()*40), Math.floor(random()*6), Math.ceil(random()*36), 2]);
            return {
                x: high ? (i / 4 + .4) * (width + 120) / Math.ceil(width / 68) : random() * (width + 120),
                y: Math.floor(high ? 21 + (i / 4 * 39) % 70 : 93 + random() * 46),
                speed: .65 + random() * 1.2, parts, high
            };
        });
        draw(time);
    }

    let time = 0, last = 0, frame;
    let visible = false;
    function tick(now) {
        if (now - last >= 1000 / 24) {
            time += Math.min(.1, (now - last) / 1000);
            last = now;
            draw(time);
        }
        frame = requestAnimationFrame(tick);
    }
    function resume() {
        cancelAnimationFrame(frame);
        if (!visible || document.hidden || !night) return;
        last = performance.now();
        draw(time);
        if (!motion.matches) frame = requestAnimationFrame(tick);
    }
    new ResizeObserver(() => { resize(); resume(); }).observe(canvas);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); }).observe(canvas);
    new MutationObserver(resume).observe(document.documentElement, { attributes:true, attributeFilter:['class'] });
    motion.addEventListener('change', resume);
    document.addEventListener('visibilitychange', resume);
})();
