(() => {
    const hero = document.querySelector('.starx-hero');
    if (!hero) return;

    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    const artwork = hero.querySelector('.starx-hero-art');
    const light = hero.querySelector('.starx-hero-light');
    let frame = 0;
    let x = 0;
    let y = 0;

    function paint() {
        frame = 0;
        artwork.style.setProperty('--drift-x', `${x * 23}px`);
        artwork.style.setProperty('--drift-y', `${y * 16}px`);
        light.style.setProperty('--light-x', `${66 + x * 13}%`);
        light.style.setProperty('--light-y', `${44 + y * 12}%`);
    }

    function queue() {
        if (!frame) frame = requestAnimationFrame(paint);
    }

    hero.addEventListener('pointermove', event => {
        if (!motion.matches || !pointer.matches || event.pointerType !== 'mouse') return;
        const rect = hero.getBoundingClientRect();
        x = (event.clientX - rect.left) * 2 / rect.width - 1;
        y = (event.clientY - rect.top) * 2 / rect.height - 1;
        queue();
    });

    function center() {
        x = y = 0;
        queue();
    }

    hero.addEventListener('pointerleave', center);
    motion.addEventListener('change', center);
    pointer.addEventListener('change', center);

    if (!('IntersectionObserver' in window)) return;
    const sceneReveal = new IntersectionObserver(entries => {
        for (const { target, isIntersecting, intersectionRatio } of entries) {
            if (!isIntersecting) continue;
            const engineering = target.id === 'engineering-plan';
            if (engineering && intersectionRatio < .16) continue;
            if (!engineering) sceneReveal.unobserve(target);
            if (!motion.matches) continue;
            const content = engineering ? target.querySelector('.wrap') : target;
            content.animate([
                { opacity: .45, transform: 'translateY(25px)', clipPath: 'inset(6% 0 0)' },
                { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0)' }
            ], {duration: 760, easing: 'cubic-bezier(.22,.64,.24,1)'});
        }
    }, {threshold: .16});
    for (const scene of document.querySelectorAll('.home .spread:not(#why-compartmentalize, #programmable-scaffold, #engineering-plan) > .wrap')) sceneReveal.observe(scene);
    const engineering = document.querySelector('#engineering-plan');
    if (engineering) sceneReveal.observe(engineering);
})();

(() => {
    const passage = document.querySelector('.ink-scroll');
    if (!passage) return;
    const stage = passage.querySelector('.ink-scroll-stage');
    const reveal = stage.querySelector('.ink-scroll-reveal');
    const cover = stage.querySelector('.starx-hero');
    const canvas = stage.querySelector('canvas');
    const layers = Array.from(document.querySelectorAll('#why-compartmentalize, #programmable-scaffold'),
        (section, index) => ({
            section,
            figure: section.querySelector('.home-illustration'),
            direction: index === 0 ? 1 : -1
        }));
    const ctx = canvas.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const tau = Math.PI * 2;
    const clamp = value => Math.min(1, Math.max(0, value));
    const smooth = (value, from, to) => {
        const n = clamp((value - from) / (to - from));
        return n * n * (3 - 2 * n);
    };
    const count = 256;
    const flecks = Array.from({length: 620}, (_, i) => ({
        index: (i * 47) % count,
        spread: ((i * 23) % 61) / 60,
        size: .6 + ((i * 11) % 19) / 11,
        warm: i % 3 !== 0
    }));
    let pending = 0;

    function light(points, x, y, radius, strength) {
        if (strength <= .001) return;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, '#fffef8');
        glow.addColorStop(.45, '#fffbe9');
        glow.addColorStop(.7, '#f4d9a891');
        glow.addColorStop(1, '#e8d2a400');
        ctx.globalAlpha = strength * .72;
        ctx.fillStyle = glow;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        ctx.globalAlpha = strength;
        ctx.fillStyle = '#fffdf1';
        ctx.shadowColor = '#f5dfa5';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        for (const [i, point] of points.entries()) {
            if (i) ctx.lineTo(point.x, point.y);
            else ctx.moveTo(point.x, point.y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }

    function rim(points, x, y, opacity, size) {
        if (opacity <= .001) return;
        const feather = Math.min(88, size * .42);
        ctx.lineCap = 'round';
        for (const dot of flecks) {
            const point = points[dot.index];
            const angle = dot.index * tau / count;
            const outward = dot.spread * feather - feather * .27;
            const px = point.x + Math.cos(angle) * outward;
            const py = point.y + Math.sin(angle) * outward;
            const length = (1 + dot.spread * dot.spread * feather) * (dot.size * .72);
            const cool = point.y < y && point.x > x - size * .35;
            ctx.globalAlpha = opacity * (.16 + .79 * (1 - dot.spread));
            ctx.strokeStyle = cool ? '#bbf2ff' : dot.warm ? '#fff3c8' : '#fffef8';
            ctx.lineWidth = dot.size * .74;
            ctx.beginPath();
            ctx.moveTo(px, py - length * .36);
            ctx.lineTo(px + Math.cos(angle) * length * .16, py + length * .64);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    function sparks(x, y, size, opacity) {
        if (opacity <= .001) return;
        ctx.fillStyle = '#fff7e5';
        ctx.strokeStyle = '#fffdf5';
        for (let i = 0; i < 110; i++) {
            const angle = i * 2.39996;
            const r = size * (.07 + .78 * ((i * 37) % 111) / 110);
            const px = x + r * Math.cos(angle);
            const py = y + r * Math.sin(angle) * .74;
            const dot = .42 + (i % 13) / 11;
            ctx.globalAlpha = opacity * (.23 + (i % 9) / 13);
            ctx.fillRect(px, py, dot, dot);
            if (i % 23 !== 0) continue;
            const ray = 3 + (i % 7);
            ctx.lineWidth = .7;
            ctx.beginPath();
            ctx.moveTo(px - ray, py);
            ctx.lineTo(px + ray, py);
            ctx.moveTo(px, py - ray * 1.6);
            ctx.lineTo(px, py + ray * 1.6);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    function draw() {
        pending = 0;
        if (!motion.matches || !ctx) return;
        const rect = passage.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        const w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        const p = clamp((stageRect.top - rect.top) / Math.max(1, rect.height - h));
        cover.inert = p >= .96;
        const exitDistance = Math.min(h, Math.max(0, innerHeight - h - stageRect.top));
        reveal.style.setProperty('--ink-exit-shift', (exitDistance * .42).toFixed(1) + 'px');
        reveal.style.setProperty('--ink-exit-fade', Math.max(
            smooth(p, .9, 1) * .32, smooth(exitDistance, 0, h * .42)));
        const revealed = smooth(p, .27, .94);
        const bloom = smooth(p, .01, .25);
        const size = Math.hypot(w, h) * (.028 + bloom * .064 + revealed * .54);
        const x = w * .52, y = h * .48;
        const pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
        const pixelWidth = Math.round(w * pixelRatio), pixelHeight = Math.round(h * pixelRatio);
        if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
            canvas.width = pixelWidth;
            canvas.height = pixelHeight;
        }
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const points = Array.from({length: count}, (_, i) => {
            const a = i * tau / count;
            const irregularity = .08 * Math.sin(a * 5 + p * 3) + .032 * Math.sin(a * 17) + .025 * Math.cos(a * 61);
            const radius = size * (1 + irregularity);
            return { x: x + Math.cos(a) * radius, y: y + Math.sin(a) * radius * .79 };
        });
        const fade = smooth(p, .23, .39);
        reveal.style.opacity = fade;
        reveal.style.clipPath = p >= .96 ? 'none' : 'polygon(' +
            points.map(point => point.x.toFixed(1) + 'px ' + point.y.toFixed(1) + 'px').join(',') + ')';
        light(points, x, y, Math.max(1, size * 1.65), bloom * (1 - smooth(p, .24, .48)));
        rim(points, x, y, smooth(p, .12, .37) * (1 - smooth(p, .69, .96)), size);
        sparks(x, y, size, fade * (1 - smooth(p, .77, 1)));

        for (const { section, figure, direction } of layers) {
            const bounds = section.getBoundingClientRect();
            if (direction === -1) {
                const flatten = smooth(innerHeight - bounds.top, innerHeight * .13, innerHeight * .63);
                section.style.setProperty('--scaffold-curve-scale', (1 - flatten).toFixed(3));
            }
            const progress = clamp((innerHeight - bounds.top) / (innerHeight + bounds.height));
            const offset = (progress - .5) * 160;
            section.style.setProperty('--compartment-back', (offset * .64).toFixed(1) + 'px');
            section.style.setProperty('--compartment-y', (-offset * .24).toFixed(1) + 'px');

            const figureTop = bounds.top + figure.offsetTop;
            const entry = smooth(innerHeight - figureTop, -55, Math.min(450, innerHeight * .55));
            const remaining = 1 - entry;
            const horizontal = Math.min(innerWidth * .18, 235) * remaining * direction;
            figure.style.setProperty('--illustration-x', horizontal.toFixed(1) + 'px');
            figure.style.setProperty('--illustration-y', (remaining * 136).toFixed(1) + 'px');
            figure.style.setProperty('--illustration-angle', (remaining * direction * 24).toFixed(1) + 'deg');
            figure.style.setProperty('--illustration-entry', (.38 + entry * .62).toFixed(3));
        }
    }

    function queue() {
        if (motion.matches && ctx && !pending) pending = requestAnimationFrame(draw);
    }

    function updatePreference() {
        passage.classList.toggle('is-animated', Boolean(ctx) && motion.matches);
        if (!motion.matches) {
            cover.inert = false;

        }
        queue();
    }

    window.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('resize', queue);
    motion.addEventListener('change', updatePreference);
    updatePreference();
})();
