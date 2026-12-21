const { seg, lerp, eo, ei, eio, eob, clamp01, rng } = kit;
// The whole match in one move. The ball runs from kick-off to full time, the score unfolds goal by goal, the view pulls
// back over the ninety-odd seconds of play it left behind, then full time. All of it is timed by window.PLAN.
const R = window.RES, M = window.MATCH, P = window.PLAN, B = P.beat, R0 = 50;
const E1 = M.len1, G = 3, E2 = M.len2, END = E1 + G + E2, MID = E1 + G / 2, H = M.half;
const mix = (a, b, p) => 'color-mix(in srgb, var(--' + a + ') ' + p + '%, var(--' + b + '))';
const D = 'font-family:var(--display, var(--sans, system-ui, sans-serif));font-weight:800;text-transform:uppercase;line-height:.92;';
const F = P.whistle * B, S = P.slam * B, WIN = R.us > R.them;
const mark = (g) => (g.t ? g.t.min + (g.t.add ? '+' + g.t.add : '') + '′' : '');

// time (seconds) to match minutes and back: straight runs between the plan's keys
const KEY = P.keys;                                            // [beat, u]
const uAt = (t) => { const b = t / B; for (let i = 1; i < KEY.length; i++) if (b < KEY[i][0]) return lerp(KEY[i - 1][1], KEY[i][1], clamp01((b - KEY[i - 1][0]) / (KEY[i][0] - KEY[i - 1][0]))); return END; };
const camU = (t) => { let s = 0; for (let i = -4; i <= 4; i++) s += uAt(t + i * 0.07); return s / 9; };
// how far across the ball is: real territory when it was recorded, otherwise it only leans toward the goal that comes next
const N = 220, XS = Array.from({ length: N + 1 }, (_, i) => {
  const u = END * i / N, two = u > MID, m = two ? u - E1 - G : u, T = M.terr;
  if (T) { let a = 0, d = 0; for (const [s, e, z] of two ? T.s2 : T.s1) { const o = Math.max(0, Math.min(e, m + 1.4) - Math.max(s, m - 1.4)); if (z === 'a') a += o; else d += o; } return a + d ? (2 * a / (a + d) - 1) * 330 : 0; }
  let x = 60 * Math.sin(u * 0.55); P.goals.forEach((g) => { x += (g.us ? 250 : -250) * Math.exp(-Math.pow((u - g.u) / 2.1, 2)); }); return Math.max(-330, Math.min(330, x));
});
for (let k = 0; k < 3; k++) { const c = XS.slice(); for (let i = 1; i < N; i++) XS[i] = (c[i - 1] + 2 * c[i] + c[i + 1]) / 4; }
XS[0] = 0; for (let i = 1; i < 4; i++) XS[i] *= i / 4;
const xAt = (u) => { const f = clamp01(u / END) * N, i = Math.min(N - 1, Math.floor(f)); return lerp(XS[i], XS[i + 1], f - i); };

kit.scene('match', {
  init(kit) {
    const r = rng(5), shot = (n) => kit.assets.url('cut_' + n.toLowerCase() + '.webp');
    let bands = '', ticks = ''; this.bandU = []; this.tickU = [];
    [[0, E1, 0], [E1 + G, E2, H]].forEach(([u0, len, m0]) => { for (let m = 0; m < len; m += 5) { this.bandU.push([u0 + m, u0 + Math.min(len, m + 5)]); bands += '<rect class="mt-band" x="60" width="960" style="fill:' + mix('second', 'ground', (m / 5) % 2 ? 9 : 5) + '"/>'; if (m > 0 && m < H) { this.tickU.push(u0 + m); ticks += '<text class="mt-tick" x="' + (84) + '" style="' + D + 'font-size:46px;fill:' + mix('second', 'ground', 38) + '">' + (m0 + m) + '′</text>'; } } });
    const lamp = (x) => { let s = '<rect x="' + (x - 105) + '" y="60" width="210" height="120" rx="10" style="fill:' + mix('second', 'ground', 26) + '"/>'; for (let i = 0; i < 8; i++) s += '<circle class="mt-bulb" cx="' + (x - 78 + (i % 4) * 52) + '" cy="' + (92 + (i >> 2) * 56) + '" r="19" style="fill:var(--second)"/>'; return s; };
    const beam = (x, to) => '<polygon class="mt-beam" points="' + (x - 90) + ',120 ' + (x + 90) + ',120 ' + (to + 620) + ',1920 ' + (to - 520) + ',1920" style="fill:url(#match-beam)"/>';
    const pent = (cx, cy, q, a) => Array.from({ length: 5 }, (_, i) => (cx + q * Math.sin(a + i * 1.2566)).toFixed(1) + ',' + (cy - q * Math.cos(a + i * 1.2566)).toFixed(1)).join(' ');
    let patch = '<polygon points="' + pent(0, 0, 18, 0) + '"/>', seams = '';
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; patch += '<polygon points="' + pent(43 * Math.sin(a), -43 * Math.cos(a), 17, a + 3.1416) + '"/>'; seams += 'M' + (18 * Math.sin(a)).toFixed(1) + ' ' + (-18 * Math.cos(a)).toFixed(1) + ' L' + (30 * Math.sin(a)).toFixed(1) + ' ' + (-30 * Math.cos(a)).toFixed(1); }
    const cards = P.goals.map((g) => {
      const right = xAt(g.u) < 0, tight = (g.who + mark(g)).length > 8, at = 'position:absolute;top:0;' + (right ? 'right:40px' : 'left:40px') + ';width:470px;';
      if (!g.us) return '<div class="mt-card" style="' + at + 'height:170px;border-radius:22px;border:6px solid var(--second);background:var(--ground);box-sizing:border-box;padding:0 30px;display:flex;align-items:center;justify-content:space-between;gap:18px"><span style="' + D + 'font-size:52px">' + R.opp + '</span><span style="' + D + 'font-size:92px">' + mark(g) + '</span></div>';
      return '<div class="mt-card" style="' + at + 'height:560px"><div style="position:absolute;left:0;right:0;top:90px;bottom:0;border-radius:26px;background:' + mix('main', 'ground', 55) + '"></div>' +
        '<img src="' + shot(g.who) + '" style="position:absolute;left:25px;top:0;width:420px;height:448px">' +
        '<div style="position:absolute;left:0;right:0;bottom:0;height:132px;border-radius:0 0 26px 26px;background:var(--main);color:var(--ground);display:flex;align-items:center;justify-content:space-between;padding:0 26px;box-sizing:border-box"><span style="' + D + 'font-size:' + (tight ? 78 : 92) + 'px">' + g.who + '</span><span style="' + D + 'font-size:' + (tight ? 62 : 76) + 'px">' + mark(g) + '</span></div>' +
        (g.tag ? '<div style="position:absolute;left:0;right:0;bottom:148px;text-align:center"><span style="display:inline-block;padding:10px 24px 6px;border-radius:12px;background:var(--second);color:var(--ground);white-space:nowrap;' + D + 'font-size:54px">' + g.tag + '</span></div>' : '') + '</div>';
    }).join('');
    const dots = P.goals.map((g) => '<g class="mt-dot">' + (g.us ? '<circle r="21" style="fill:var(--main);stroke:var(--ground);stroke-width:5"/>' : '<rect x="-18" y="-18" width="36" height="36" rx="6" style="fill:var(--second);stroke:var(--ground);stroke-width:5"/>') + '</g>').join('');
    const names = P.goals.map((g) => '<g class="mt-name"><path style="fill:none;stroke:' + (g.us ? 'var(--main)' : 'var(--second)') + ';stroke-opacity:.6;stroke-width:3"/><text text-anchor="' + (g.us ? 'start' : 'end') + '" style="' + D + 'font-size:46px;fill:' + (g.us ? 'var(--main)' : 'var(--second)') + '">' + (g.us ? g.who + ' ' : '') + mark(g) + '</text></g>').join('');
    let conf = ''; this.bits = [];
    if (WIN) for (let i = 0; i < 90; i++) { this.bits.push({ x: r() * 1080, d: r() * 1.6, v: 380 + r() * 300, s: r() * 6.28, w: 30 + r() * 60 }); conf += '<i class="mt-bit" style="position:absolute;left:0;top:0;width:' + (13 + r() * 11).toFixed(0) + 'px;height:' + (22 + r() * 16).toFixed(0) + 'px;border-radius:3px;background:var(--' + ['main', 'second', 'accent'][i % 3] + ')"></i>'; }
    const team = (n, side) => '<span style="flex:1;text-align:' + side + ';' + D + 'font-size:54px">' + n + '</span>';
    const form = R.form.slice(-6), sz = 104, stamps = P.stamps;
    const big = M.terr ? M.terr.pct + '%' : 'The match', bigL = M.terr ? 'of the match in their half' : 'Kick-off to full time';
    kit.stage.append(kit.h('<div class="ground" style="overflow:hidden"><div class="mt-glow" style="position:absolute;inset:0;background:radial-gradient(95% 60% at 50% 40%, ' + mix('main', 'ground', 40) + ', var(--ground))"></div>' +
      '<svg class="art mt-pitch" viewBox="0 0 1080 1920"><defs><clipPath id="match-r"><rect x="540" y="-200" width="700" height="2400"/></clipPath><clipPath id="match-l"><rect x="-200" y="-200" width="740" height="2400"/></clipPath></defs>' +
        bands + '<path class="mt-lines" style="fill:none;stroke:' + mix('second', 'ground', 55) + ';stroke-width:6"/><circle class="mt-spot" style="fill:none;stroke:' + mix('second', 'ground', 55) + ';stroke-width:6"/>' + ticks +
        '<g clip-path="url(#match-r)"><path class="mt-area" style="fill:var(--main)"/></g><g clip-path="url(#match-l)"><path class="mt-area" style="fill:var(--second)"/></g>' +
        '<path class="mt-mid" style="stroke:var(--second);stroke-width:4;stroke-dasharray:14 12"/>' +
        '<path class="mt-trail" style="fill:none;stroke:var(--main);stroke-linejoin:round;stroke-linecap:round"/>' +
        '<text class="mt-ht" x="540" text-anchor="middle" style="' + D + 'font-size:112px;fill:var(--second);stroke:var(--ground);stroke-width:26;stroke-linejoin:round;paint-order:stroke">Half-time ' + P.ht[0] + '–' + P.ht[1] + '</text>' +
        names + dots +
        '<circle class="mt-ring" style="fill:none;stroke:var(--second);stroke-width:9"/>' +
        '<g class="mt-ball"><clipPath id="match-ball"><circle r="' + R0 + '"/></clipPath><circle r="' + R0 + '" style="fill:var(--second);stroke:var(--ground);stroke-width:7"/><g class="mt-spin"><g clip-path="url(#match-ball)" style="fill:var(--ground)">' + patch + '<path d="' + seams + '" style="fill:none;stroke:var(--ground);stroke-width:4"/></g></g></g></svg>' +
      cards +
      '<div class="mt-hud" style="position:absolute;left:0;top:0;width:1080px;height:400px;background:linear-gradient(var(--ground) 72%, transparent)"><div style="position:absolute;left:50px;right:50px;top:60px;height:150px;display:flex;align-items:center;gap:30px">' + team('Pumas', 'right') + '<span class="mt-score" style="' + D + 'font-size:190px;color:var(--main);white-space:nowrap;font-variant-numeric:tabular-nums"></span>' + team(R.opp, 'left') + '</div>' +
        '<div style="position:absolute;left:0;right:0;top:232px;text-align:center"><span class="mt-clock" style="display:inline-block;min-width:150px;padding:10px 20px 5px;border-radius:12px;background:' + mix('second', 'ground', 18) + ';' + D + 'font-size:52px;font-variant-numeric:tabular-nums"></span></div></div>' +
      '<div class="words center mt-title" style="top:210px;gap:18px"><p class="eyebrow" style="font-size:40px">' + R.date.replace(/ \d{4}$/, '') + ' · ' + R.venue + '</p><p style="' + D + 'font-size:230px;color:var(--main)">Pumas</p><p style="' + D + 'font-size:70px">v</p><p style="' + D + 'font-size:' + (R.opp.length > 16 ? 124 : Math.min(170, Math.round(1900 / R.opp.length))) + 'px;max-width:980px">' + R.opp + '</p></div>' +
      '<div class="words center mt-sum" style="top:90px;gap:6px"><p style="' + D + 'font-size:' + (M.terr ? 250 : 200) + 'px;color:var(--main)">' + big + '</p><p style="' + D + 'font-size:78px">' + bigL + '</p></div>' +
      (M.terr ? '<div class="mt-half" style="position:absolute;left:60px;right:60px;top:462px;display:flex;justify-content:space-between;' + D + 'font-size:40px"><span>← Our half</span><span style="color:var(--main)">Their half →</span></div>' : '') +
      '<div class="mt-end" style="position:absolute;inset:0"><svg class="art" viewBox="0 0 1080 1920"><defs><linearGradient id="match-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--second);stop-opacity:.34"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></linearGradient></defs>' + lamp(130) + lamp(950) + beam(130, 420) + beam(950, 640) + '</svg><div style="position:absolute;inset:0">' + conf + '</div>' +
        '<div class="mt-ft" style="position:absolute;left:0;right:0;top:290px;text-align:center"><span style="display:inline-block;padding:20px 40px 12px;border-radius:22px;background:var(--main);color:var(--ground);white-space:nowrap;' + D + 'font-size:190px">Full time</span></div>' +
        '<div class="mt-big" style="position:absolute;left:0;right:0;top:640px;text-align:center;' + D + 'font-size:560px;line-height:.86;font-variant-numeric:tabular-nums"><span style="color:' + (WIN || R.us === R.them ? 'var(--main)' : 'var(--second)') + '">' + R.us + '</span><span style="font-size:300px;vertical-align:.28em;padding:0 20px">–</span><span>' + R.them + '</span></div>' +
        '<div class="mt-vs" style="position:absolute;left:60px;right:60px;top:1140px;display:flex;gap:40px">' + ['Pumas', R.opp].map((n) => '<div style="flex:1;text-align:center;' + D + 'font-size:72px">' + n + '</div>').join('') + '</div>' +
        '<div style="position:absolute;left:0;right:0;top:1350px;display:flex;justify-content:center;gap:24px;flex-wrap:wrap">' + stamps.map((s) => '<span class="mt-stamp" style="display:inline-block;padding:14px 28px 8px;border-radius:14px;border:6px solid var(--main);color:var(--main);white-space:nowrap;' + D + 'font-size:66px">' + s + '</span>').join('') + '</div>' +
        '<div style="position:absolute;left:0;right:0;top:1530px"><p class="eyebrow mt-fl" style="margin:0 0 26px;text-align:center;font-size:36px">Form · latest on the right</p><div style="display:flex;justify-content:center;gap:16px">' + form.map((f) => '<div class="mt-form" style="width:' + sz + 'px;height:' + sz + 'px;border-radius:18px;display:flex;align-items:center;justify-content:center;background:' + (f === 'W' ? 'var(--main)' : f === 'D' ? mix('second', 'ground', 40) : 'var(--second)') + ';color:var(--ground);' + D + 'font-size:70px;padding-top:6px;box-sizing:border-box">' + f + '</div>').join('') + '</div></div></div></div>'));
    const all = (c) => [...kit.stage.querySelectorAll('.mt-' + c)];
    for (const k of ['glow', 'pitch', 'lines', 'spot', 'mid', 'ht', 'trail', 'ring', 'ball', 'spin', 'hud', 'score', 'clock', 'title', 'sum', 'half', 'end', 'ft', 'big', 'vs', 'fl']) this[k] = kit.stage.querySelector('.mt-' + k);
    for (const [k, c] of [['bands', 'band'], ['ticks', 'tick'], ['areas', 'area'], ['cards', 'card'], ['dots', 'dot'], ['names', 'name'], ['bulbs', 'bulb'], ['beams', 'beam'], ['bitEls', 'bit'], ['stamps', 'stamp'], ['form', 'form']]) this[k] = all(c);
    // where the names sit once the view pulls back: beside their goal, never on top of one another
    this.nameU = P.goals.map((g) => g.u); [true, false].forEach((us) => { let last = -99; P.goals.forEach((g, i) => { if (g.us !== us) return; this.nameU[i] = last = Math.max(g.u, last + 2.3); }); let next = END + 1; for (let i = P.goals.length - 1; i >= 0; i--) if (P.goals[i].us === us) { this.nameU[i] = next = Math.min(this.nameU[i], next - 2.3); } });
  },
  render(t) {
    const show = (e, v) => { e.style.opacity = v.toFixed(3); e.style.visibility = v > 0.001 ? 'visible' : 'hidden'; };
    const zo = eio(seg(t, F + 0.1, F + 1.15)), last = eo(seg(t, S - 0.12, S)), live = 1 - last, u = uAt(t);
    show(this.pitch, live); show(this.end, seg(t, S - 0.02, S)); this.glow.style.opacity = lerp(0.35, 1, last).toFixed(3);
    if (live > 0) {
      const k = lerp(92, 1300 / END, zo), zx = lerp(1, 0.62, zo), cu = lerp(camU(t), END / 2, zo), jolt = P.goals.reduce((a, g) => { const d = t - g.beat * B; return d > 0 && d < 0.35 ? a + Math.sin(d * 60) * (g.us ? 13 : 7) * Math.pow(1 - d / 0.35, 2) : a; }, 0), ay = lerp(1240, 1185, zo) + jolt;
      const Y = (v) => ay - (v - cu) * k, X = (v) => 540 + xAt(v) * zx, bx = X(u), by = Y(u), w = lerp(480, 400, zo);
      this.bands.forEach((e, i) => { const [a, b] = this.bandU[i], y1 = Y(b), y0 = Y(a), on = y0 > -10 && y1 < 1930; e.style.display = on ? '' : 'none'; if (on) { e.setAttribute('x', 540 - w); e.setAttribute('width', 2 * w); e.setAttribute('y', y1.toFixed(1)); e.setAttribute('height', (y0 - y1).toFixed(1)); } });
      this.ticks.forEach((e, i) => { const y = Y(this.tickU[i]); e.style.display = y > -10 && y < 1980 ? '' : 'none'; e.setAttribute('x', 540 - w + 22); e.setAttribute('y', (y - 12).toFixed(1)); e.style.opacity = (1 - zo).toFixed(2); });
      const box = (a, b) => 'M' + (540 - w) + ' ' + Y(a).toFixed(1) + 'H' + (540 + w) + 'V' + Y(b).toFixed(1) + 'H' + (540 - w) + 'Z';
      this.lines.setAttribute('d', box(0, E1) + box(E1 + G, END)); this.spot.setAttribute('cx', 540); this.spot.setAttribute('cy', Y(0).toFixed(1)); this.spot.setAttribute('r', (150 * (1 - zo) + 0.01).toFixed(1)); this.spot.style.opacity = 1 - zo;
      let d = ''; const n = Math.floor(clamp01(u / END) * N); for (let i = 0; i <= n; i++) { const v = END * i / N; d += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(v).toFixed(1); } d += 'L' + bx.toFixed(1) + ' ' + by.toFixed(1);
      this.trail.setAttribute('d', d); this.trail.style.strokeWidth = lerp(16, M.terr ? 6 : 11, zo).toFixed(1); this.trail.style.strokeOpacity = lerp(0.75, 1, zo);
      this.areas.forEach((e, i) => { e.style.opacity = (M.terr ? (i ? 0.5 : 0.75) * zo : 0).toFixed(3); if (zo > 0) e.setAttribute('d', d + 'L540 ' + by.toFixed(1) + 'L540 ' + Y(0).toFixed(1) + 'Z'); });
      this.mid.setAttribute('d', 'M540 ' + Y(0).toFixed(1) + 'V' + Y(END).toFixed(1)); this.mid.style.opacity = M.terr ? (0.7 * zo).toFixed(3) : 0;
      this.ht.setAttribute('y', (Y(MID) + 38).toFixed(1)); this.ht.style.opacity = (1 - zo).toFixed(3);
      this.dots.forEach((e, i) => { const g = P.goals[i], a = eob(seg(t, g.beat * B, g.beat * B + 0.25), 2.4); e.style.display = a > 0 ? '' : 'none'; e.setAttribute('transform', 'translate(' + X(g.u).toFixed(1) + ' ' + Y(g.u).toFixed(1) + ') scale(' + (a * lerp(1.3, 1, zo)).toFixed(3) + ')'); });
      const nm = seg(t, F + 0.9, F + 1.3); this.names.forEach((e, i) => { const g = P.goals[i]; e.style.opacity = nm.toFixed(3); e.style.display = nm > 0 ? '' : 'none'; if (!nm) return; const y = Y(this.nameU[i]), x = g.us ? 776 : 290, s = g.us ? -1 : 1; e.firstChild.setAttribute('d', 'M' + (X(g.u) - s * 26).toFixed(1) + ' ' + Y(g.u).toFixed(1) + 'L' + (x + s * 14) + ' ' + y.toFixed(1)); e.lastChild.setAttribute('x', x); e.lastChild.setAttribute('y', (y + 17).toFixed(1)); });
      const hit = P.goals.filter((g) => t >= g.beat * B).pop(), rk = hit ? seg(t, hit.beat * B, hit.beat * B + 0.55) : 1;
      this.ring.style.display = rk < 1 ? '' : 'none'; if (rk < 1) { this.ring.setAttribute('cx', X(hit.u)); this.ring.setAttribute('cy', Y(hit.u)); this.ring.setAttribute('r', (40 + (hit.us ? 330 : 150) * eo(rk)).toFixed(1)); this.ring.style.strokeOpacity = (0.9 * (1 - rk)).toFixed(3); }
      const drop = t < 0.9 ? -330 * Math.pow(1 - seg(t, 0, 0.45), 2) * (t < 0.45 ? 1 : 0) - (t >= 0.45 ? 110 * Math.sin(seg(t, 0.45, 0.9) * Math.PI) : 0) : 0;
      this.ball.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + (by + drop).toFixed(1) + ') scale(' + lerp(1, 0.55, zo).toFixed(3) + ')'); this.spin.setAttribute('transform', 'rotate(' + ((u * 95) % 360).toFixed(1) + ')');
      // each goal's card, gone when the next arrives
      this.cards.forEach((e, i) => { const g = P.goals[i], T = g.beat * B, nx = P.goals[i + 1], Z = Math.min(nx ? nx.beat * B : 1e9, F, T + 2.6), k1 = eob(seg(t, T, T + 0.3), 1.7), h = g.us ? 560 : 170; show(e, seg(t, T, T + 0.06) * (1 - seg(t, Z - 0.12, Z))); e.style.transform = 'translateY(' + (Y(g.u) - h / 2 - (g.us ? 60 : 0)).toFixed(1) + 'px) scale(' + lerp(0.55, 1, k1).toFixed(3) + ')'; });
    } else this.cards.forEach((e) => show(e, 0));

    const ti = ei(seg(t, 3.3 * B, 4.2 * B)); show(this.title, 1 - ti); this.title.style.transform = 'translateY(' + (-70 * ti).toFixed(1) + 'px) scale(' + lerp(1.04, 1, eo(seg(t, 0, 1.4))).toFixed(3) + ')';
    show(this.hud, eo(seg(t, 4.1 * B, 4.9 * B)) * (1 - eo(seg(t, F + 0.05, F + 0.4))));
    let a = 0, c = 0, when = -9; P.goals.forEach((g) => { if (t >= g.beat * B) { if (g.us) a++; else c++; when = g.beat * B; } });
    this.score.textContent = a + '–' + c; this.score.style.transform = 'scale(' + (1 + 0.28 * Math.exp(-Math.max(0, t - when) * 8) * (when > 0 ? 1 : 0)).toFixed(3) + ')';
    const two = u > E1 + 0.01, m = Math.floor(two ? Math.max(0, u - E1 - G) : u) + 1; this.clock.textContent = u >= END ? 'Full time' : two && u < E1 + G ? 'HT' : u >= E1 && !two ? 'HT' : m > H ? (two ? 2 * H : H) + '+' + (m - H) + '′' : (two ? H : 0) + m + '′';
    const su = seg(t, F + 0.75, F + 1.15); show(this.sum, su * live); this.sum.style.transform = 'scale(' + lerp(0.75, 1, eob(su, 1.6)).toFixed(3) + ')'; if (this.half) show(this.half, seg(t, F + 1.1, F + 1.4) * live);

    // full time
    if (t > S - 0.1) {
      const slam = (e, T, from, rot) => { const q = eob(seg(t, T, T + 0.32), 1.8); show(e, seg(t, T, T + 0.05)); e.style.transform = 'rotate(' + (rot || 0) + 'deg) scale(' + lerp(from, 1, q).toFixed(3) + ')'; };
      this.bulbs.forEach((e) => { e.style.fillOpacity = lerp(0.14, 1, seg(t, S, S + 0.2)); }); this.beams.forEach((e, i) => { e.style.opacity = eo(seg(t, S + i * 0.1, S + 0.4 + i * 0.1)); });
      slam(this.ft, S, 1.9, -3.5); slam(this.big, S + B, 1.6); const v = eo(seg(t, S + B, S + 1.5 * B)); show(this.vs, v);
      this.stamps.forEach((e, i) => slam(e, S + (2 + i * 0.5) * B, 1.7, -2)); show(this.fl, eo(seg(t, S + 2.6 * B, S + 3 * B)));
      this.form.forEach((e, i) => slam(e, S + (3 + i * 0.25 + (i === this.form.length - 1 ? 0.5 : 0)) * B, i === this.form.length - 1 ? 2 : 1.3));
      this.bits.forEach((q, i) => { const w = t - S - q.d; this.bitEls[i].style.transform = 'translate(' + (q.x + Math.sin(w * 2.4 + q.s) * q.w).toFixed(1) + 'px,' + (w < 0 ? -80 : -70 + w * q.v).toFixed(1) + 'px) rotate(' + ((w * 190 + q.s * 57) % 360).toFixed(1) + 'deg) scaleX(' + Math.cos(w * 4 + q.s).toFixed(2) + ')'; });
    }
  },
});
