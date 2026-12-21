const { seg, lerp, eo, ei, eio, eob, clamp01, rng } = kit;
const C = window.CLIMB, B = 0.5, R = 54;                 // B: seconds per beat at 120 bpm
const top = (i) => -430 * i, side = (i) => i % 2, SX = (i) => (side(i) ? 420 : 60), BX = (i) => (side(i) ? 780 : 300);
const BASE = 900, SUMMIT = -8500, W0 = SUMMIT - 1560;      // W0: world y that is the top of the frame at the summit
const LAND = [4, 6, 8, 10, 12, 16, 20, 26, 30, 32, 36, 38].map((b) => b * B), HIT = 48 * B;
const LIT = LAND.map((t, i) => (i === 5 || i === 9 ? t + 1 : t));   // the two comebacks: behind first, then won
// [ledge, from, to, big line, small line]
const NOTES = [[4, 6.1, 7.6, '6 goals', '6 different scorers'], [5, 8.05, 8.95, '2–0 down', 'after 8 minutes'], [5, 9.05, 10.1, 'Four goals', 'in reply'], [9, 16.05, 16.95, '1–0 down', 'at half-time'], [9, 17.05, 18.3, 'Won it', 'in the 50th minute']];
const UP = LAND.map((t, i) => (i === 0 ? 1.45 : i === 1 ? 1.75 : i === 7 ? 12.1 : i === 8 ? 12.9 : LAND[i - 1] - 0.75));
const mix = (a, b, p) => 'color-mix(in srgb, var(--' + a + ') ' + p + '%, var(--' + b + '))';
const D = 'font-family:var(--display, var(--sans, system-ui, sans-serif));font-weight:800;text-transform:uppercase;line-height:.92;';

// the ball's whole journey: [beat, beat, x, y, x, y, extra height, how late it drifts across]
const at = (i) => [BX(i), top(i) - R];
const HOPS = [[-1, 1, 330, BASE - 800, 420, BASE - R, 0, 1], [1, 2, 420, BASE - R, 520, BASE - R, 190, 1], [2, 4, 520, BASE - R, ...at(0), 330, 1]];
const hop = (b, i) => HOPS.push([b - 2, b, ...at(i - 1), ...at(i), 285, 2]), rest = (b, i, h) => HOPS.push([b, b + 1, ...at(i), ...at(i), h, 1], [b + 1, b + 2, ...at(i), ...at(i), h * 0.45, 1]);
const slip = (b, i) => HOPS.push([b, b + 1.1, ...at(i), 392, top(i) + 34, 0, 1.8], [b + 1.1, b + 2, 392, top(i) + 34, ...at(i - 1), 40, 1]);
hop(6, 1); hop(8, 2); hop(10, 3); hop(12, 4); rest(12, 4, 95); hop(16, 5); rest(16, 5, 40); hop(20, 6);
HOPS.push([20, 21, ...at(6), ...at(6), 120, 1], [21, 21.7, ...at(6), ...at(6), 45, 1], [21.7, 24, ...at(6), ...at(6), 0, 1]);
hop(26, 7); slip(26, 7); HOPS.push([28, 30, ...at(6), ...at(8), 330, 1]); hop(32, 9); rest(32, 9, 40); hop(36, 10); hop(38, 11); slip(38, 11);
HOPS.push([40, 48, ...at(10), 540, SUMMIT - R, 800, 1], [48, 49, 540, SUMMIT - R, 540, SUMMIT - R, 170, 1], [49, 49.7, 540, SUMMIT - R, 540, SUMMIT - R, 60, 1]);
function ball(t) {
  const b = t / B;
  for (const [a, z, x0, y0, x1, y1, h, k] of HOPS) if (b >= a && b < z) {
    const u = (b - a) / (z - a), fall = a < 0 ? u * u : u;
    return [lerp(x0, x1, Math.pow(u, k)), lerp(y0, y1, fall) - 4 * h * u * (1 - u)];
  }
  return [540, SUMMIT - R];
}
// where the camera looks, softened so it glides rather than steps
const EYE = [[0, 570], [2, 570], [4, 0], [6, top(1)], [8, top(2)], [10, top(3)], [12, top(4)], [14, top(4)], [16, top(5)], [18, top(5)], [20, top(6)], [24, top(6)], [26, top(7)], [28, top(6) - 170], [30, top(8)], [32, top(9)], [34, top(9)], [36, top(10)], [38, top(11)], [40, top(10) - 200], [48, SUMMIT - 410]];
const eye0 = (b) => { for (let i = 1; i < EYE.length; i++) if (b < EYE[i][0]) return lerp(EYE[i - 1][1], EYE[i][1], clamp01((b - EYE[i - 1][0]) / (EYE[i][0] - EYE[i - 1][0]))); return SUMMIT - 410; };
const eye = (t) => { let s = 0; for (let i = -5; i <= 5; i++) s += eye0((t + i * 0.09) / B); return s / 11; };

kit.scene('climb', {
  init(kit) {
    const r = rng(11), dist = (x, y) => Math.abs(x - 540) / 900;
    // the cliff: faceted like the club puma, in slices so only what is in view is drawn
    const cols = [-1000, -640, -330, -40, 230, 540, 850, 1120, 1410, 1720, 2080], ROW = 380, rows = [];
    for (let j = 0; SUMMIT + j * ROW <= BASE + 500; j++) rows.push(cols.map((x, i) => {
      const wide = lerp(0.6, 1, Math.min(1, j / 14)), edge = i === 0 || i === cols.length - 1;
      return [540 + (x - 540) * wide + (edge ? (r() - 0.5) * 260 : (r() - 0.5) * 130), SUMMIT + j * ROW + (j === 0 ? 0 : (r() - 0.5) * 190)];
    }));
    let cliff = '';
    for (let j = 0; j < rows.length - 1; j++) {
      let g = '';
      for (let i = 0; i < cols.length - 1; i++) {
        const a = rows[j][i], b = rows[j][i + 1], c = rows[j + 1][i], d = rows[j + 1][i + 1], f = (i + j) % 2;
        for (const q of f ? [[a, b, c], [b, d, c]] : [[a, b, d], [a, d, c]]) {
          const lit = 5 + r() * 9 * (1 - 0.4 * dist(q[0][0])), warm = r() < lerp(0.75, 0.08, Math.min(1, j / 20));
          g += '<polygon points="' + q.map((p) => p[0].toFixed(0) + ',' + (p[1] - SUMMIT - j * ROW).toFixed(0)).join(' ') + '" style="fill:' + mix(warm ? 'main' : 'second', 'ground', (warm ? lit * 1.7 : lit).toFixed(1)) + ';stroke:' + mix('second', 'ground', 17) + ';stroke-width:2;stroke-linejoin:round"/>';
        }
      }
      cliff += '<svg class="cl-rock" data-y="' + (SUMMIT + j * ROW) + '" style="position:absolute;left:0;top:' + (SUMMIT + j * ROW) + 'px;width:10px;height:10px;overflow:visible" viewBox="0 0 10 10">' + g + '</svg>';
    }
    // the sky behind it: two far ridges and stars, each moving slower than the cliff
    let stars = '';
    for (let i = 0; i < 90; i++) stars += '<circle cx="' + (r() * 1080).toFixed(0) + '" cy="' + (r() * 2300).toFixed(0) + '" r="' + (1.2 + r() * 2.4).toFixed(1) + '" style="fill:var(--second);fill-opacity:' + (0.25 + r() * 0.5).toFixed(2) + '"/>';
    const ridge = (y, h, p, n) => { let d = 'M-60 2600 L-60 ' + y; for (let i = 0; i <= n; i++) d += ' L' + (-60 + i * 1200 / n + (r() - 0.5) * 50).toFixed(0) + ' ' + (y - (i % 2 ? h * (0.6 + r() * 0.5) : r() * h * 0.2)).toFixed(0); return '<path d="' + d + ' L1140 2600 Z" style="fill:' + mix('main', 'ground', p) + '"/>'; };
    // the twelve games
    const ledges = C.games.map(([opp, us, them], i) => {
      const win = us > them;
      return '<div class="cl-ledge" style="position:absolute;left:' + SX(i) + 'px;top:' + top(i) + 'px;width:600px;height:196px;transform-origin:' + (win ? '50% 0' : '88% 10%') + '">' +
        '<div style="position:absolute;inset:0;border-radius:18px;box-sizing:border-box;border:5px solid ' + mix('second', 'ground', 45) + ';background:var(--ground)"></div>' +
        '<div class="cl-lit" style="position:absolute;inset:0;border-radius:18px;background:' + (win ? 'var(--main)' : mix('second', 'ground', 22)) + '"></div>' +
        '<div class="cl-word" style="position:absolute;left:34px;top:0;width:285px;height:196px;display:flex;align-items:center;' + D + 'font-size:55px">' + opp + '</div>' +
        '<div class="cl-score" style="position:absolute;right:30px;top:0;height:196px;display:flex;align-items:center;' + D + 'font-size:142px;font-variant-numeric:tabular-nums">' + us + '–' + them + '</div></div>';
    }).join('');
    // the summit
    const who = (n) => '<div class="cl-kid" style="position:absolute;bottom:0;width:300px;height:320px"><img src="' + kit.assets.url('cut_' + n.toLowerCase() + '.webp') + '" style="width:300px;height:320px;display:block"></div>';
    const bank = (names, y, z) => '<div class="cl-bank" style="position:absolute;left:0;top:' + y + 'px;width:1080px;height:' + z + 'px">' +
      '<div style="position:absolute;left:0;bottom:' + z + 'px;width:1080px;height:420px;overflow:hidden">' + names.map((n, i) => who(n).replace('bottom:0', 'left:' + (i * 204 - 18) + 'px;bottom:0')).join('') + '</div>' +
      '<div style="position:absolute;left:20px;width:1040px;top:0;height:' + z + 'px;background:' + mix('second', 'ground', 14) + ';border-top:8px solid var(--main);box-sizing:border-box"></div>' +
      '<div style="position:absolute;left:30px;width:1020px;top:8px;height:72px;display:flex">' + names.map((n) => '<div style="flex:1;display:flex;align-items:center;justify-content:center;' + D + 'font-size:50px">' + n + '</div>').join('') + '</div></div>';
    const lamp = (x) => { let s = '<rect x="' + (x - 9) + '" y="150" width="18" height="1410" style="fill:' + mix('second', 'ground', 22) + '"/><rect x="' + (x - 105) + '" y="70" width="210" height="120" rx="10" style="fill:' + mix('second', 'ground', 26) + '"/>'; for (let i = 0; i < 8; i++) s += '<circle class="cl-bulb" cx="' + (x - 78 + (i % 4) * 52) + '" cy="' + (102 + (i >> 2) * 56) + '" r="19" style="fill:var(--second)"/>'; return s; };
    const beam = (x, to) => '<polygon class="cl-beam" points="' + (x - 90) + ',130 ' + (x + 90) + ',130 ' + (to + 520) + ',1560 ' + (to - 420) + ',1560" style="fill:url(#climb-beam)"/>';
    let grass = ''; for (let i = 0; i < 9; i++) grass += '<rect x="' + (-1000 + i * 340) + '" y="0" width="170" height="800" style="fill:' + mix('second', 'ground', 13) + '"/>';
    let conf = ''; const cc = ['main', 'second', 'accent'];
    this.bits = []; for (let i = 0; i < 90; i++) { this.bits.push({ x: r() * 1080, d: r() * 1.6, v: 330 + r() * 260, s: r() * 6.28, w: 30 + r() * 60 }); conf += '<i class="cl-bit" style="position:absolute;left:0;top:0;width:' + (13 + r() * 11).toFixed(0) + 'px;height:' + (22 + r() * 16).toFixed(0) + 'px;border-radius:3px;background:var(--' + cc[i % 3] + ')"></i>'; }
    const pent = (cx, cy, q, a) => Array.from({ length: 5 }, (_, i) => (cx + q * Math.sin(a + i * 1.2566)).toFixed(1) + ',' + (cy - q * Math.cos(a + i * 1.2566)).toFixed(1)).join(' ');
    let patch = '<polygon points="' + pent(0, 0, 20, 0) + '"/>', seams = '';
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; patch += '<polygon points="' + pent(47 * Math.sin(a), -47 * Math.cos(a), 19, a + 3.1416) + '"/>'; seams += 'M' + (20 * Math.sin(a)).toFixed(1) + ' ' + (-20 * Math.cos(a)).toFixed(1) + ' L' + (33 * Math.sin(a)).toFixed(1) + ' ' + (-33 * Math.cos(a)).toFixed(1); }
    kit.stage.append(kit.h('<div class="ground" style="overflow:hidden">' +
      '<div class="cl-glow" style="position:absolute;inset:0;background:radial-gradient(90% 55% at 50% 35%, ' + mix('main', 'ground', 42) + ', var(--ground))"></div>' +
      '<svg class="art cl-stars" viewBox="0 0 1080 1920">' + stars + '</svg><svg class="art cl-far" viewBox="0 0 1080 1920">' + ridge(900, 420, 11, 7) + '</svg><svg class="art cl-near" viewBox="0 0 1080 1920">' + ridge(1150, 480, 17, 6) + '</svg>' +
      '<div class="cl-world" style="position:absolute;left:0;top:0;width:0;height:0">' + cliff +
        '<svg style="position:absolute;left:0;top:' + BASE + 'px;width:10px;height:10px;overflow:visible" viewBox="0 0 10 10"><rect x="-1000" y="0" width="3080" height="800" style="fill:' + mix('second', 'ground', 9) + '"/>' + grass + '<path d="M-1000 0H2080" style="stroke:var(--second);stroke-width:8"/></svg>' +
        ledges + NOTES.map(([i, , , a, b]) => '<div class="cl-note" style="position:absolute;left:60px;width:960px;top:' + (top(i) + 222) + 'px;text-align:' + (side(i) ? 'right' : 'left') + '"><p style="margin:0;' + D + 'font-size:104px;color:var(--main)">' + a + '</p><p style="margin:2px 0 0;' + D + 'font-size:70px">' + b + '</p></div>').join('') +
        '<div class="cl-top" style="position:absolute;left:0;top:' + W0 + 'px;width:1080px;height:1920px"><svg class="art" viewBox="0 0 1080 1920"><defs><linearGradient id="climb-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--second);stop-opacity:.34"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></linearGradient></defs>' + lamp(130) + lamp(950) + beam(130, 420) + beam(950, 560) + '</svg>' +
          '<div class="cl-conf" style="position:absolute;left:0;top:-200px;width:1080px;height:1752px;overflow:hidden">' + conf + '</div>' + '<div style="position:absolute;left:0;top:0;width:1080px;height:1556px;overflow:hidden">' + bank(C.back, 930, 640) + bank(C.front, 1325, 240) + '</div>' +
          '<div style="position:absolute;left:-1000px;width:3080px;top:1552px;height:16px;background:var(--second)"></div></div>' +
        '<svg class="cl-ring" style="position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible" viewBox="0 0 10 10"><ellipse rx="1" ry=".28" style="fill:none;stroke:var(--second);vector-effect:non-scaling-stroke;stroke-width:9"/></svg>' +
        '<svg style="position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible" viewBox="0 0 10 10">' + Array.from({ length: 11 }, () => '<circle class="cl-tail" style="fill:var(--accent)"/>').join('') +
          '<g class="cl-ball"><clipPath id="climb-ball"><circle r="' + R + '"/></clipPath><circle r="' + R + '" style="fill:var(--second);stroke:var(--ground);stroke-width:7"/><g clip-path="url(#climb-ball)" style="fill:var(--ground)">' + patch + '<path d="' + seams + '" style="fill:none;stroke:var(--ground);stroke-width:4"/></g></g></svg>' +
      '</div>' +
      '<div class="words center cl-title" style="top:170px;gap:16px"><p class="eyebrow" style="font-size:42px">Rayleigh FC Pumas U10</p><p style="' + D + 'font-size:182px">Twelve games</p><p style="' + D + 'font-size:182px;color:var(--main)">One climb</p></div>' +
      '<div class="cl-hud" style="position:absolute;left:0;top:0;width:1080px;height:330px;background:linear-gradient(var(--ground) 62%, transparent)"><div style="position:absolute;left:60px;right:60px;top:70px;display:flex;justify-content:space-between">' +
        ['Wins', 'Goals'].map((w) => '<div style="display:flex;align-items:center;gap:24px"><span class="cl-n" style="' + D + 'display:inline-block;font-size:170px;color:var(--main);font-variant-numeric:tabular-nums">0</span><span style="' + D + 'font-size:62px">' + w + '</span></div>').join('') + '</div></div>' +
      '<div class="words center cl-seven" style="top:110px;gap:0"><p style="' + D + 'font-size:300px;color:var(--main)">7</p><p style="' + D + 'font-size:112px">wins in a row</p></div>' +
      '<div class="words center cl-wins" style="top:1130px;gap:10px"><p style="' + D + 'font-size:330px;color:var(--main)">566</p><p style="' + D + 'font-size:120px">ball wins</p><p style="font-size:42px;margin-top:14px">in the last 8 games alone</p></div>' +
      '<div class="words center cl-every" style="top:1130px;gap:10px"><p style="' + D + 'font-size:120px">Scored in</p><p style="' + D + 'font-size:300px;color:var(--main)">all 12</p><p style="' + D + 'font-size:120px">games</p></div>' +
      '<div class="cl-stamp" style="position:absolute;left:0;width:1080px;top:236px;text-align:center"><span style="display:inline-block;padding:22px 34px 14px;border-radius:22px;background:var(--main);color:var(--ground);white-space:nowrap;' + D + 'font-size:228px">Promoted!</span></div>' +
      '<div class="words center cl-end" style="top:1640px;gap:20px"><p style="' + D + 'font-size:78px">12 games · 10 wins · 44 goals</p><p class="eyebrow" style="font-size:40px">Rayleigh FC Pumas U10 · 2026–27</p></div>' +
      '</div>'));
    const q = (c) => kit.stage.querySelector('.cl-' + c), all = (c) => [...kit.stage.querySelectorAll('.cl-' + c)];
    for (const k of ['glow', 'stars', 'far', 'near', 'world', 'top', 'ring', 'ball', 'title', 'hud', 'seven', 'wins', 'every', 'stamp', 'end', 'conf']) this[k] = q(k);
    this.rocks = all('rock').map((e) => [e, +e.dataset.y]); this.tail = all('tail'); this.notes = all('note'); this.n = all('n'); this.bulbs = all('bulb'); this.beams = all('beam'); this.kids = all('kid'); this.banks = all('bank'); this.bitEls = all('bit');
    this.ledges = all('ledge').map((e) => ({ e, lit: e.querySelector('.cl-lit'), word: e.querySelector('.cl-word'), score: e.querySelector('.cl-score') }));
  },
  render(t) {
    const zo = eio(seg(t, 10.2, 11.05)) * (1 - eio(seg(t, 12.0, 12.8)));
    const kick = t > HIT && t < HIT + 0.45 ? Math.sin((t - HIT) * 55) * 16 * Math.pow(1 - (t - HIT) / 0.45, 2) : 0;
    const z = Math.pow(0.44, zo) * (1 + 0.025 * eio(seg(t, HIT + 1, 31))), cy = lerp(eye(t), -1287, zo), up = clamp01((570 - cy) / (980 - SUMMIT));
    const ay = 1150 + kick, y0 = cy + (0 - ay) / z, y1 = cy + (1920 - ay) / z;
    this.world.style.transform = 'translate(' + (540 - 540 * z).toFixed(2) + 'px,' + (ay - cy * z).toFixed(2) + 'px) scale(' + z.toFixed(4) + ')';
    this.world.style.transformOrigin = '0 0';
    for (const [e, y] of this.rocks) e.style.display = y + 700 > y0 && y - 200 < y1 ? '' : 'none';
    this.top.style.display = y0 < W0 + 1920 ? '' : 'none';
    this.glow.style.opacity = (0.25 + 0.5 * up + 0.25 * eo(seg(t, HIT, HIT + 0.5))).toFixed(3);
    this.stars.style.transform = 'translateY(' + (-350 + 340 * up).toFixed(1) + 'px)'; this.far.style.transform = 'translateY(' + (760 * up).toFixed(1) + 'px)'; this.near.style.transform = 'translateY(' + (1250 * up).toFixed(1) + 'px)';

    // games light up as the ball lands; the two defeats give way
    this.ledges.forEach((L, i) => {
      const [, us, them] = C.games[i], win = us > them, T = LAND[i], G = LIT[i], a = eo(seg(t, UP[i], UP[i] + 0.35)), l = eo(seg(t, G, G + 0.12)), y = top(i);
      const seen = a > 0 && y + 320 > y0 && y - 120 < y1; L.e.style.display = seen ? '' : 'none'; if (!seen) return;
      const D0 = t > G ? G : T, dip = t > T ? 18 * Math.exp(-(t - D0) * 7) * Math.sin((t - D0) * 20 + 0.4) : 0, sway = G > T && t > T && t < G + 0.2 ? 5 * Math.sin((t - T) * 9) * (1 - seg(t, G, G + 0.2)) * eo(seg(t, T, T + 0.15)) : 0, slip = win ? 0 : eob(seg(t, T + 0.08, T + 0.55), 1.6);
      L.e.style.opacity = a * (1 - eo(seg(t, 20, 20.3))); L.e.style.transform = 'translate(' + (lerp(side(i) ? 90 : -90, 0, a)).toFixed(1) + 'px,' + (dip + slip * 14).toFixed(1) + 'px) rotate(' + (-7 * slip + sway).toFixed(2) + 'deg)';
      L.lit.style.opacity = l; L.word.style.color = win && l > 0.45 ? 'var(--ground)' : 'var(--second)'; L.score.style.color = win && l > 0.45 ? 'var(--ground)' : 'var(--second)';
      const p = eob(seg(t, G, G + 0.26), 2.2); L.score.style.opacity = l; L.score.style.transform = 'scale(' + lerp(1.25, 1, p).toFixed(3) + ')'; L.score.style.transformOrigin = '100% 50%';
    });

    // the ball, its tail and the ring where it lands on top
    const [bx, by] = ball(t), [px, py] = ball(t - 0.02), sp = Math.min(1, Math.hypot(bx - px, by - py) / 40), still = t > 49.7 * B || (t > 21.7 * B && t < 24 * B);
    const spin = still ? (t > 15 ? 0 : 20) : ((bx * 0.9 - by * 0.32) % 360), st = 1 + 0.1 * sp, ang = Math.atan2(by - py, bx - px) * 57.3;
    this.ball.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(' + st.toFixed(3) + ' ' + (1 / st).toFixed(3) + ') rotate(' + (spin - ang).toFixed(1) + ')');
    this.tail.forEach((c, i) => { const k = (i + 1) * 0.028, [x, y] = ball(t - k), f = 1 - i / 11; c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', (R * 0.8 * f).toFixed(1)); c.style.fillOpacity = (0.34 * f * sp).toFixed(3); });
    const hit = t >= HIT ? [HIT, 540, SUMMIT, 760] : (() => { let h = null; LIT.forEach((T, i) => { if (t >= T) h = [T, BX(i), top(i), 190]; }); return h; })();
    if (hit) { const k = seg(t, hit[0], hit[0] + 0.5); this.ring.style.display = k < 1 ? '' : 'none'; const e = this.ring.firstChild; e.setAttribute('transform', 'translate(' + hit[1] + ' ' + hit[2] + ') scale(' + (40 + hit[3] * eo(k)).toFixed(1) + ')'); e.style.strokeOpacity = (0.9 * (1 - k)).toFixed(3); } else this.ring.style.display = 'none';

    // words and running totals
    const show = (e, v) => { e.style.opacity = v.toFixed(3); e.style.display = v > 0 ? '' : 'none'; };
    const off = ei(seg(t, 1.45, 1.8)); show(this.title, 1 - off); this.title.style.transform = 'translateY(' + (-60 * off).toFixed(1) + 'px) scale(' + lerp(1.03, 1, eo(seg(t, 0, 1.2))).toFixed(3) + ')';
    show(this.hud, eo(seg(t, 1.8, 2.1)) * (1 - eo(seg(t, 10.15, 10.4)) + eo(seg(t, 12.3, 12.7))) * (1 - eo(seg(t, 22.6, 23))));
    let w = 0, g = 0, lw = -9, lg = -9; C.games.forEach(([, us, them], i) => { if (t >= LIT[i]) { g += us; lg = LIT[i]; if (us > them) { w++; lw = LIT[i]; } } });
    [[w, lw], [g, lg]].forEach(([v, T], i) => { this.n[i].textContent = v; this.n[i].style.transform = 'scale(' + (1 + 0.2 * Math.exp(-Math.max(0, t - T) * 9) * (T > 0 ? 1 : 0)).toFixed(3) + ')'; });
    const s7 = eob(seg(t, 10.45, 10.85), 1.6); show(this.seven, eo(seg(t, 10.45, 10.6)) * (1 - eo(seg(t, 12.0, 12.25)))); this.seven.style.transform = 'scale(' + lerp(0.7, 1, s7).toFixed(3) + ')';
[[this.wins, 20.3, 21.75], [this.every, 21.95, 23.5]].forEach(([e, T, Z]) => { show(e, eo(seg(t, T, T + 0.15)) * (1 - eo(seg(t, Z, Z + 0.2)))); e.style.transform = 'scale(' + lerp(0.7, 1, eob(seg(t, T, T + 0.4), 1.5)).toFixed(3) + ')'; });
    this.notes.forEach((e, i) => { const [, T, Z] = NOTES[i], k = eob(seg(t, T, T + 0.3), 1.5); show(e, eo(seg(t, T, T + 0.12)) * (1 - eo(seg(t, Z, Z + 0.15)))); e.style.transform = 'translateY(' + lerp(26, 0, k).toFixed(1) + 'px)'; });

    // the summit: lights, the word, then the ten of them, two at a time
    this.bulbs.forEach((e, i) => { e.style.fillOpacity = lerp(0.14, 1, seg(t, HIT + (i > 7 ? 0.1 : 0), HIT + 0.15 + (i > 7 ? 0.1 : 0))); });
    this.beams.forEach((e, i) => { e.style.opacity = eo(seg(t, HIT + i * 0.1, HIT + 0.4 + i * 0.1)); });
    const st0 = eob(seg(t, HIT, HIT + 0.34), 1.9); show(this.stamp, seg(t, HIT, HIT + 0.05)); this.stamp.style.transform = 'rotate(' + lerp(-13, -3.5, st0).toFixed(2) + 'deg) scale(' + lerp(2.1, 1, st0).toFixed(3) + ')';
    this.banks.forEach((e, i) => { const k = eo(seg(t, HIT + 0.45 + i * 0.12, HIT + 0.95 + i * 0.12)); e.style.transform = 'translateY(' + lerp(700, 0, k).toFixed(1) + 'px)'; e.style.opacity = seg(t, HIT + 0.4, HIT + 0.5); });
    this.kids.forEach((e, i) => { const T = HIT + 1 + [2, 1, 0, 1, 2][i % 5] * 0.25 + (i > 4 ? 0.75 : 0), k = eob(seg(t, T, T + 0.36), 1.7), hop = t > 27 ? 16 * Math.abs(Math.sin((t - 27) * 3.1416 + (i % 2) * 1.5708)) * Math.min(1, t - 27) * (1 - seg(t, 30, 30.5)) : 0; e.style.transform = 'translateY(' + (lerp(420, 0, k) + 14 - hop * 0.6).toFixed(1) + 'px)'; });
    const en = eo(seg(t, HIT + 2.5, HIT + 2.9)); show(this.end, en); this.end.style.transform = 'translateY(' + lerp(30, 0, en).toFixed(1) + 'px)';
    this.conf.style.display = t > HIT ? '' : 'none';
    if (t > HIT) this.bits.forEach((c, i) => { const u = t - HIT - c.d; this.bitEls[i].style.transform = 'translate(' + (c.x + Math.sin(u * 2.4 + c.s) * c.w).toFixed(1) + 'px,' + (u < 0 ? -80 : -70 + ((u * c.v) % 1900)).toFixed(1) + 'px) rotate(' + ((u * 190 + c.s * 57) % 360).toFixed(1) + 'deg) scaleX(' + Math.cos(u * 4 + c.s).toFixed(2) + ')'; });
  },
});
