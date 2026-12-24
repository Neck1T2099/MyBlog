(() => {
    const get = id => document.getElementById(id);
    const dialog = get('part-viewer');
    const canvas = get('model');
    const preview = get('preview');
    const hint = get('part-hint');
    const controls = get('zoom-controls');
    const parts = Array.from(document.querySelectorAll('.part'));
    let index, viewer, loading, version = 0, drag, frame;
    let yaw = 0, pitch = 0, zoom = 1;

    function script(src) {
        return new Promise((resolve, reject) => {
            const tag = document.createElement('script');
            tag.onload = resolve;
            tag.onerror = reject;
            tag.src = src;
            document.head.append(tag);
        });
    }

    function draw() {
        if (canvas.hidden || !dialog.open) return;
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        viewer.draw(Math.round(canvas.clientWidth * ratio), Math.round(canvas.clientHeight * ratio), yaw, pitch, zoom);
    }
    function repaint() {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
    }
    function reset() {
        yaw = pitch = 0;
        zoom = 1;
        draw();
    }
    function scale(factor) {
        zoom = Math.min(2.5, Math.max(.65, zoom * factor));
        repaint();
    }

    async function show(i) {
        const token = ++version;
        index = (i + parts.length) % parts.length;
        const button = parts[index];
        const name = button.querySelector('.part-name').textContent;
        get('part-title').textContent = name;
        get('part-type').textContent = button.querySelector('strong').textContent;
        get('part-info').textContent = button.dataset.details;
        canvas.hidden = controls.hidden = true;
        preview.hidden = false;
        preview.src = button.querySelector('img').src;
        preview.alt = name;
        if (!dialog.open) dialog.showModal();
        hint.textContent = 'Loading 3D model…';
        try {
            // A local file cannot provide same-origin WebGL textures.
            if (location.protocol === 'file:') throw new Error('Offline preview');
            loading ??= Promise.all([script('../scripts/vendor/three.min.js'), script('../scripts/pc-models.js')]);
            await loading;
            if (token !== version) return;
            viewer ??= window.createPartsViewer(canvas, file => '../images/pc/textures/' + file);
            await viewer.load(button.dataset.part, () => token === version);
            if (token !== version) return;
            preview.hidden = true;
            canvas.hidden = controls.hidden = false;
            reset();
            hint.textContent = 'Drag to rotate · Approximate 3D model';
        } catch {
            if (token !== version) return;
            preview.hidden = false;
            canvas.hidden = controls.hidden = true;
            hint.textContent = 'Image preview · 3D unavailable';
        }
    }

    parts.forEach((button, i) => button.onclick = () => show(i));
    get('prev-part').onclick = () => show(index - 1);
    get('next-part').onclick = () => show(index + 1);
    get('close-part').onclick = () => dialog.close();
    get('reset-part').onclick = reset;
    get('zoom-in').onclick = () => scale(1.2);
    get('zoom-out').onclick = () => scale(1/1.2);
    dialog.onclose = () => {
        version++;
        viewer?.clear();
        drag = null;
    };
    dialog.addEventListener('click', event => {
        const box = dialog.getBoundingClientRect();
        if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
    });
    canvas.onpointerdown = event => {
        if (!event.isPrimary) return;
        canvas.setPointerCapture(event.pointerId);
        drag = { x:event.clientX, y:event.clientY, yaw, pitch };
    };
    canvas.onpointermove = event => {
        if (!drag || !canvas.hasPointerCapture(event.pointerId)) return;
        yaw = drag.yaw + (event.clientX - drag.x) * .012;
        pitch = drag.pitch + (event.clientY - drag.y) * .012;
        repaint();
    };
    canvas.onlostpointercapture = () => { drag = null; };
    canvas.onwheel = event => {
        if (event.ctrlKey) return;
        event.preventDefault();
        scale(event.deltaY < 0 ? 1.1 : 1/1.1);
    };
    canvas.onkeydown = event => {
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        yaw += (event.key === 'ArrowRight' ? .2 : event.key === 'ArrowLeft' ? -.2 : 0);
        pitch += (event.key === 'ArrowDown' ? .2 : event.key === 'ArrowUp' ? -.2 : 0);
        repaint();
    };
    new ResizeObserver(repaint).observe(canvas);
})();
