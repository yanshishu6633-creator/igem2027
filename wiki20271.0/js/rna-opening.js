(() => {
    const opening = document.querySelector('#rna-opening');
    const video = opening.querySelector('video');
    const skip = opening.querySelector('button');
    const canvas = opening.querySelector('canvas');
    const context = canvas.getContext('2d');
    const letter = document.querySelector('#starx-title-x');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || location.hash || window.scrollY > 30) return;

    const film = {width: 960, height: 540, center: [480, 270]};
    const modelWidth = 345;
    const modelHeight = 350;
    const matte = new Image();
    matte.src = 'assets/animations/starx-rna-landing.png';
    const clamp = n => Math.max(0, Math.min(1, n));
    const ease = n => { const x = clamp(n); return x * x * (3 - 2 * x); };
    const mix = (a, b, p) => a + (b - a) * p;
    let dismissed = false;
    let matching = false;
    let frame = 0;

    function artworkPoint(asset, box, scale, px, py) {
        return [
            box.left + (box.width - asset.width * scale) * px + asset.center[0] * scale,
            box.top + (box.height - asset.height * scale) * py + asset.center[1] * scale
        ];
    }

    function dismiss() {
        if (dismissed) return;
        dismissed = true;
        cancelAnimationFrame(frame);
        video.pause();
        letter?.style.removeProperty('opacity');
        if (opening.hidden) return;
        opening.classList.add('is-fading');
        window.setTimeout(() => { opening.hidden = true; }, 360);
    }

    function land() {
        if (dismissed || matching) return;
        if (!context || !letter || !matte.naturalWidth || motion.matches || window.scrollY > 30) {
            dismiss();
            return;
        }
        matching = true;
        const filmBox = video.getBoundingClientRect();
        const letterBox = letter.getBoundingClientRect();
        const startScale = Math.min(filmBox.width / film.width, filmBox.height / film.height);
        const endScale = Math.min(letterBox.width / modelWidth, letterBox.height / modelHeight);
        const from = artworkPoint(film, filmBox, startScale, .5, .5);
        const to = [letterBox.left + letterBox.width * .5, letterBox.top + letterBox.height * .51];
        letter.style.opacity = 0;
        const width = opening.clientWidth, height = opening.clientHeight;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        opening.classList.add('is-matching');
        let started;

        function tick(now) {
            started ??= now;
            const t = clamp((now - started) / 740);
            const lift = ease(t / .36);
            const travel = clamp((t - .16) / .76);
            const move = travel ** 3 * (10 - 15 * travel + 6 * travel ** 2);
            const settle = ease((t - .79) / .21);
            const scale = startScale * (endScale / startScale) ** move;
            const x = mix(from[0], to[0], move);
            const y = mix(from[1], to[1], move) - Math.sin(move * Math.PI) * 10;
            const videoOpacity = 1 - lift;

            const tone = ease(t / .78);
            const rgb = [mix(36, 15, tone), mix(45, 24, tone), mix(62, 43, tone)].map(Math.round);
            const wash = 1 - ease((t - .05) / .9);
            opening.style.backgroundColor = `rgba(${rgb.join(',')},${wash})`;
            video.style.opacity = videoOpacity;
            context.clearRect(0, 0, width, height);
            letter.style.opacity = settle;
            context.globalAlpha = lift * (1 - settle);
            context.drawImage(matte, x - film.center[0] * scale, y - film.center[1] * scale,
                film.width * scale, film.height * scale);
            context.globalAlpha = 1;
            if (t < 1) frame = requestAnimationFrame(tick);
            else {
                dismissed = true;
                letter.style.removeProperty('opacity');
                opening.hidden = true;
            }
        }

        frame = requestAnimationFrame(tick);
    }

    skip.addEventListener('click', dismiss);
    video.addEventListener('timeupdate', () => {
        if (video.currentTime >= 4.8 && video.playbackRate < 6) video.playbackRate = 6;
    });
    video.addEventListener('ended', land, {once: true});
    video.addEventListener('error', dismiss, {once: true});
    motion.addEventListener('change', () => { if (motion.matches) dismiss(); });
    window.addEventListener('resize', () => { if (matching) dismiss(); });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !opening.hidden) dismiss();
    });
    video.src = video.dataset.src;
    video.muted = true;
    video.playbackRate = 2.25;
    video.play().then(() => {
        if (!dismissed && window.scrollY <= 30) opening.hidden = false;
        else dismiss();
    }).catch(dismiss);
})();
