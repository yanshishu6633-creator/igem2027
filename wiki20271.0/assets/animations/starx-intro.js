(() => {
    const player = document.querySelector('.starx-intro');
    const canvas = player.querySelector('canvas');
    const replay = player.querySelector('#starx-replay');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width, H = canvas.height;
    const duration = 9000;
    const TAU = Math.PI * 2;
    const clamp = x => Math.max(0, Math.min(1, x));
    const ease = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
    const mix = (a, b, t) => a + (b - a) * t;
    const palette = {
        cream: ['#fffdf1', '#d9d5a7', '#736d56'],
        silver: ['#fffdf4', '#ccc9c8', '#555771'],
        red: ['#ffb69e', '#bf1b28', '#520d28'],
        olive: ['#eceac1', '#899063', '#303a32']
    };
    const pairs = [];
    const backbones = [];
    const beads = [];
    for (let arm = 0; arm < 4; arm++) {
        const direction = arm * TAU / 4 - Math.PI / 4 + [-.1, -.05, .11, .03][arm];
        const axis = [Math.cos(direction), Math.sin(direction)];
        const stem = (s, side) => {
            const spin = s * .26;
            const offset = side * Math.cos(spin) * 10;
            const r = 20 + s * 5.05;
            return [axis[0] * r - axis[1] * offset, axis[1] * r + axis[0] * offset, side * Math.sin(spin) * 10 + (s / 28) ** 2 * [-18, 12, 16, -10][arm]];
        };
        for (const side of [-1, 1]) {
            for (let s = 0; s < 28; s++) backbones.push([stem(s, side), stem(s + 1, side), side === 1 ? 'cream' : 'silver']);
            for (let s = 0; s <= 28; s += 2) beads.push([stem(s, side), side === 1 ? 'cream' : 'silver']);
        }
        for (let s = 2; s < 28; s += 2) pairs.push([stem(s, -1), stem(s, 1), (s + arm) % 3 ? 'olive' : 'red']);
        const a = stem(28, -1), b = stem(28, 1);
        const loop = i => {
            const t = i / 18;
            return a.map((v, j) => mix(v, b[j], (1 - Math.cos(Math.PI * t)) / 2) + (j < 2 ? axis[j] * 12 * Math.sin(Math.PI * t) : 3 * Math.sin(TAU * t)));
        };
        for (let i = 0; i < 18; i++) {
            backbones.push([loop(i), loop(i + 1), 'cream']);
            if (i % 3 === 0) beads.push([loop(i), 'cream']);
        }
    }
    const core = Array.from({length: 24}, (_, i) => [20 * Math.cos(i * TAU / 24), 20 * Math.sin(i * TAU / 24), 8 * Math.sin(i * TAU / 12)]);
    core.forEach((a, i) => backbones.push([a, core[(i + 1) % core.length], 'cream']));
    const grains = Array.from({length: 1250}, (_, i) => [(i * 179.669) % W, (i * 71.433) % H, i % 7]);

    function orb(x, y, r, colors, alpha = 1) {
        ctx.globalAlpha = alpha;
        const g = ctx.createRadialGradient(x - r * .32, y - r * .42, 0, x, y, r);
        g.addColorStop(0, colors[0]); g.addColorStop(.43, colors[1]); g.addColorStop(1, colors[2]);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
    }

    function molecule(cx, cy, size, rx, ry, rz, alpha = 1) {
        const project = ([x, y, z]) => {
            const a = x * Math.cos(rz) - y * Math.sin(rz);
            const b = x * Math.sin(rz) + y * Math.cos(rz);
            const c = b * Math.cos(rx) - z * Math.sin(rx);
            const d = b * Math.sin(rx) + z * Math.cos(rx);
            const e = a * Math.cos(ry) + d * Math.sin(ry);
            const f = d * Math.cos(ry) - a * Math.sin(ry);
            const p = 590 / (590 - f) * size;
            return [cx + e * p, cy + c * p, f, p];
        };
        const primitives = [];
        for (const [list, width] of [[pairs, 2.8], [backbones, 5.1]]) {
            for (const [a, b, color] of list) {
                const p = project(a), q = project(b);
                primitives.push([(p[2] + q[2]) / 2, p, q, palette[color], width]);
            }
        }
        for (const [a, color] of beads) {
            const p = project(a);
            primitives.push([p[2], p, null, palette[color], 4.1]);
        }
        primitives.sort((a, b) => a[0] - b[0]);
        for (const [, p, q, colors, width] of primitives) {
            if (!q) {
                orb(p[0], p[1], width * p[3], colors, alpha);
                continue;
            }
            ctx.globalAlpha = alpha;
            ctx.lineCap = 'round';
            const diagonal = Math.hypot(q[1] - p[1], q[0] - p[0]) || 1;
            const nx = (q[1] - p[1]) / diagonal * width * p[3] * .55;
            const ny = (p[0] - q[0]) / diagonal * width * p[3] * .55;
            const g = ctx.createLinearGradient(p[0] + nx, p[1] + ny, p[0] - nx, p[1] - ny);
            g.addColorStop(0, colors[2]); g.addColorStop(.48, colors[0]); g.addColorStop(1, colors[1]);
            ctx.strokeStyle = g;
            ctx.lineWidth = width * (p[3] + q[3]) / 2;
            ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    function text(value, x, y, size, color, bold = false, align = 'center') {
        ctx.textAlign = align;
        ctx.fillStyle = color;
        ctx.font = (bold ? '700 ' : '500 ') + size + 'px Inter, system-ui, sans-serif';
        ctx.fillText(value, x, y);
    }

    function field() {
        const bg = ctx.createRadialGradient(W * .5, H * .46, 35, W * .5, H * .42, W * .68);
        bg.addColorStop(0, '#263e78'); bg.addColorStop(.52, '#18284d'); bg.addColorStop(1, '#111629');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
        for (const [x, y, c] of grains) {
            ctx.fillStyle = c > 2 ? 'rgba(217,213,167,.12)' : 'rgba(0,0,0,.22)';
            ctx.fillRect(x, y, c === 6 ? 2 : 1, 1);
        }
        ctx.strokeStyle = 'rgba(217,213,167,.19)';
        ctx.lineWidth = 1;
        ctx.strokeRect(42, 42, W - 84, H - 84);
        ctx.beginPath();
        ctx.roundRect(225, 114, 990, 633, [495, 495, 30, 30]);
        ctx.stroke();
        ctx.fillStyle = 'rgba(85,89,52,.24)';
        ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H-105); ctx.lineTo(306, H-157);
        ctx.lineTo(561, H-101); ctx.lineTo(960, H-152); ctx.lineTo(W, H-104);ctx.lineTo(W,H); ctx.fill();
        text('StarX', 79, 111, 46, '#faf9ef', true, 'left');
        text('RNA CONDENSATES', W - 79, 100, 22, '#d9d5a7', true, 'right');
    }

    function condensate(x, y, r, time, strength = 1) {
        const shine = ctx.createRadialGradient(x - r*.36, y - r*.52, r*.03, x, y, r);
        shine.addColorStop(0, 'rgba(204,201,200,.04)');
        shine.addColorStop(.7, 'rgba(37,50,89,.15)');
        shine.addColorStop(.92, 'rgba(125,157,216,.21)');
        shine.addColorStop(1, 'rgba(215,219,191,.66)');
        ctx.globalAlpha = strength;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
            const a = i * TAU / 80;
            const rad = r * (1 + .021 * Math.sin(a * 5 + time * 1.8) + .015 * Math.cos(a * 3 - time));
            const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad * .95;
            if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = shine; ctx.fill();
        ctx.strokeStyle = 'rgba(217,213,167,.6)'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.globalAlpha = 1;
    }

    function tracer(x, y, radius, i, time, alpha = 1) {
        const angle = i * TAU / 8 + .26 + .035 * Math.sin(time + i);
        orb(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * .79, 11 + i % 3, palette.red, alpha);
    }

    function render(ms) {
        const t = ms / 1000;
        const y = 431;
        field();
        if (t < 3.1) {
            const entry = ease(t / .8);
            molecule(720, y, 1.35 + .23 * entry, .26 - t * .13, -.56 + t * .24, -.28 + t * .22);
            text('Paired stem', 333, 439, 24, '#d9d5a7', true);
            text('Single-stranded loop', 1099, 354, 24, '#d9d5a7', true);
        } else if (t < 6.1) {
            const appear = ease((t - 3.1) / .6);
            for (let i = 0; i < 5; i++) {
                const angle = i * TAU / 5;
                const r = mix(341, 108, appear);
                molecule(720 + r*Math.cos(angle), y + r*Math.sin(angle)*.76, .43, .57, i*.72 + t*.24, angle+t*.21, appear*.76);
            }
            if (appear > 0) condensate(720, y, mix(167, 226, appear), t, appear);
            molecule(720, y, mix(1.58, .67, appear), .26, t*.25, t*.23);
            for (let i = 0; i < 8; i++) {
                tracer(720, y, mix(281 + i % 3 * 19, 89 + i % 3 * 18, ease((t - 3.8 - i * .1)/1.6)), i, t, appear);
            }
        } else {
            const spread = ease((t - 6.1)/.62);
            const left = mix(720, 418, spread), right = mix(720, 1022, spread);
            condensate(right, y, mix(226, 177, spread), t);
            for (let i = 0; i < 4; i++) {
                const a = i * TAU / 4 + t*.14;
                molecule(right + 77*Math.cos(a), y + 64*Math.sin(a), .42, .62, a, a*.5, .84);
            }
            for (let i = 0; i < 8; i++) {
                tracer(left, y, 97 + i%3 * 39, i, t, spread);
                tracer(right, y, 52 + i%3 * 27, i, t);
            }
            ctx.globalAlpha = spread;
            text('DISPERSED', 418, 658, 23, '#d9d5a7', true);
            text('RECRUITED', 1022, 658, 23, '#d9d5a7', true);
            ctx.globalAlpha = 1;
        }
        const [title, sub] = t < 3.1 ? ['An RNA nanostar', 'Paired stems branch from a central junction'] :
            t < 6.1 ? ['Selective recruitment', 'Aptamers bring target molecules into the condensate'] :
            ['Same count. Different location.', 'Conceptual comparison'];
        text(title, 720, 754, 51, '#faf9ef', true);
        text(sub, 720, 800, 25, '#d9d5a7');
    }

    let start, frame;
    function tick(now) {
        start ??= now;
        const elapsed = Math.min(now - start, duration);
        render(elapsed);
        if (elapsed < duration) frame = requestAnimationFrame(tick);
        else {
            replay.disabled = false;
            replay.textContent = 'Replay animation';
        }
    }

    function play() {
        if (replay.disabled) return;
        start = undefined;
        replay.disabled = true;
        replay.textContent = 'Playing…';
        frame = requestAnimationFrame(tick);
    }

    replay.addEventListener('click', play);
    render(0);
    if ('IntersectionObserver' in window) {
        const motion = matchMedia('(prefers-reduced-motion: no-preference)');
        let inPlaybackZone = false;
        const inView = new IntersectionObserver(([entry]) => {
            if (entry.intersectionRatio <= .06 && inPlaybackZone) {
                inPlaybackZone = false;
                cancelAnimationFrame(frame);
                replay.disabled = false;
                replay.textContent = 'Play animation';
            }
            if (entry.intersectionRatio >= .28 && !inPlaybackZone && motion.matches) {
                inPlaybackZone = true;
                play();
            }
        }, {threshold: [.06, .28]});
        inView.observe(canvas);
    }
})();
