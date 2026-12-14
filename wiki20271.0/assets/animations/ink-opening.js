(() => {
    const overlay = document.querySelector('#ink-opening');
    const canvas = overlay.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const W = canvas.width, H = canvas.height;
    const mask = document.createElement('canvas');
    mask.width = W;
    mask.height = H;
    const ink = mask.getContext('2d');
    const letters = document.createElement('canvas');
    letters.width = W;
    letters.height = H;
    const type = letters.getContext('2d');
    const sprite = new Image();
    sprite.src = 'assets/animations/ink-frames.png';
    const clamp = n => Math.max(0, Math.min(1, n));
    const ease = n => { const p = clamp(n); return p*p*(3-2*p); };
    const lettering = 'StarX';
    const font = 'italic 700 225px "Baskerville Old Face", "Bodoni MT", "Palatino Linotype", Georgia, serif';
    let start, frame;

    function water(t) {
        const g = ctx.createLinearGradient(80, 0, 1020, H);
        g.addColorStop(0, '#f8ffff');
        g.addColorStop(.32, '#b7f0eb');
        g.addColorStop(.66, '#4cabbc');
        g.addColorStop(1, '#193570');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        const light = ctx.createRadialGradient(423, 90, 15, 580, 200, 720);
        light.addColorStop(0, '#ffffffc0');
        light.addColorStop(1, '#ffffff00');
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, W, H);
        ctx.lineWidth = 2;
        for (let i = 0; i < 29; i++) {
            const x = i * 76 - 210;
            const wave = Math.sin(t * .8 + i * 1.6);
            ctx.strokeStyle = i % 3 ? '#ecffff23' : '#0599b12e';
            ctx.beginPath();
            ctx.moveTo(x, -30);
            ctx.bezierCurveTo(x + 230 + wave * 82, 155, x - 390, 465, x + 243, H + 10);
            ctx.stroke();
        }
    }

    function frameMask(target, progress, x, y, width, height) {
        const index = Math.min(24, Math.round(clamp(progress) * 24));
        target.drawImage(sprite, index * 640, 0, 640, 360, x, y, width, height);
    }

    function waterfall(t, alpha) {
        const drop = ease((t - .05) / .78);
        const spill = ease((t - .58) / .95);
        if (drop <= 0 || alpha <= 0) return;
        const impact = 105 + 233 * drop;
        const center = 582;

        ink.clearRect(0, 0, W, H);
        if (spill > 0) {
            const width = 155 + 620 * spill;
            ink.save();
            ink.beginPath();
            ink.ellipse(center + 48, 361, width * .47, 42 + 45 * spill, -.06, 0, 2 * Math.PI);
            ink.clip();
            frameMask(ink, spill * .67, center + 48 - width / 2, 256, width, 207);
            ink.restore();
            ink.globalCompositeOperation = 'source-in';
            const haze = ink.createRadialGradient(center + 48, 360, 5, center + 48, 360, width / 2);
            haze.addColorStop(0, '#15213160');
            haze.addColorStop(.48, '#19357036');
            haze.addColorStop(1, '#19357000');
            ink.fillStyle = haze;
            ink.fillRect(0, 0, W, H);
            ink.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = alpha;
            ctx.drawImage(mask, 0, 0);
        }

        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < 44; i++) {
            const phase = i * 2.39996;
            const offset = (i - 21.5) * 2.15;
            const sway = Math.sin(t * 5 + phase);
            const tip = impact + Math.sin(phase) * 18 * drop;
            const shift = offset * (1 + spill * 1.6);
            const g = ctx.createLinearGradient(0, 55, 0, tip + 8);
            g.addColorStop(0, '#111b28');
            g.addColorStop(.56, i % 5 ? '#050810' : '#2c4760');
            g.addColorStop(1, i % 3 ? '#101b31' : '#254067');
            ctx.strokeStyle = g;
            ctx.globalAlpha = alpha * (.18 + (i % 6) * .095);
            ctx.lineWidth = 2.6 + (i % 7) * 1.48;
            ctx.beginPath();
            ctx.moveTo(center + offset * .82, -22);
            ctx.bezierCurveTo(center + offset + sway * 13, 91,
                center - 32 + offset + sway * 10, tip - 54, center + shift + sway * 12, tip);
            ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
    }

    function wordmark(progress, red) {
        if (progress <= 0) return;
        type.clearRect(0, 0, W, H);
        type.save();
        type.translate(W / 2, 452);
        type.transform(1, -.082, -.13, 1, 0, 0);
        type.font = font;
        type.textAlign = 'center';
        const tone = type.createLinearGradient(0, -201, 0, 24);
        tone.addColorStop(0, red ? '#d32e3c' : '#0a111b');
        tone.addColorStop(.6, red ? '#a50f23' : '#09151e');
        tone.addColorStop(1, red ? '#bf1b28' : '#24304a');
        type.fillStyle = tone;
        type.fillText(lettering, 0, 0);
        type.restore();

        ink.clearRect(0, 0, W, H);
        for (let row = 172; row < 520; row += 2) {
            const width = W * (1.36 - .52 * clamp((row - 245) / 230));
            ink.drawImage(letters, 0, row, W, 2, (W - width) / 2, row, width, 2);
        }
        ink.globalCompositeOperation = 'destination-in';
        const edge = -100 + 1510 * ease(progress);
        const wipe = ink.createLinearGradient(edge - 140, 0, edge, 120);
        wipe.addColorStop(0, '#fff');
        wipe.addColorStop(.5, '#ffffffb0');
        wipe.addColorStop(1, '#fff0');
        ink.fillStyle = wipe;
        ink.fillRect(0, 0, W, H);
        ink.globalCompositeOperation = 'source-over';

        ctx.save();
        ctx.globalAlpha *= .64;
        ctx.filter = 'blur(10px)';
        ctx.drawImage(mask, 2, 2);
        ctx.restore();
        ctx.save();
        ctx.filter = 'blur(1.1px)';
        ctx.drawImage(mask, 0, 0);
        ctx.restore();
    }

    function render(t) {
        water(t);
        const rinse = ease((t - 2.68) / .48);
        waterfall(t, (1 - ease((t - 1.35) / 1.17)) * (1-rinse));
        ctx.globalAlpha = 1-rinse;
        wordmark(clamp((t - .85) / 1.46), false);
        ctx.globalAlpha = 1;
        if (t > 2.68) {
            ctx.globalAlpha = rinse;
            wordmark(clamp((t - 2.73) / 1.12), true);
            ctx.globalAlpha = 1;
        }
    }

    function stop() {
        cancelAnimationFrame(frame);
        overlay.hidden = true;
        document.removeEventListener('keydown', escape);
    }

    function escape(event) {
        if (event.key === 'Escape') stop();
    }

    function tick(now) {
        start ??= now;
        const t = Math.min((now - start) / 1000, 4.8);
        render(t);
        if (t >= 4.52) overlay.classList.add('ink-opening-fade');
        if (t < 4.8) frame = requestAnimationFrame(tick);
        else stop();
    }

    sprite.decode().then(() => {
        render(0);
        overlay.hidden = false;
        document.addEventListener('keydown', escape);
        frame = requestAnimationFrame(tick);
    }).catch(() => stop());
})();
