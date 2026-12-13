const { seg, eo, eob, lerp } = kit;
const SH = window.SHOTS;
// One full pitch: their half on top (our shots, their goal at the top), our half below (shots we faced, our goal at the bottom)
kit.scene('shots', {
  init(kit) {
    const D = 'font-family:var(--display, var(--sans, system-ui, sans-serif));';
    const X0 = 160, Y0 = 330, W = 760, H = 1110, S = W / 37, HH = H / 2;
    const line = 'fill:none;stroke:var(--second);stroke-opacity:.55;stroke-width:4';
    const box = (w, d, top) => '<rect x="' + (W / 2 - w * S) + '" y="' + (top ? 0 : H - d * S) + '" width="' + (2 * w * S) + '" height="' + (d * S) + '" style="' + line + '"/>';
    let p = '<svg class="sh-pitch" style="position:absolute;left:' + X0 + 'px;top:' + Y0 + 'px;width:' + W + 'px;height:' + H + 'px;overflow:visible;opacity:0" viewBox="0 0 ' + W + ' ' + H + '">' +
      '<rect x="0" y="0" width="' + W + '" height="' + HH + '" style="fill:color-mix(in srgb, var(--main) 13%, var(--ground))"/>' +
      '<rect x="0" y="' + HH + '" width="' + W + '" height="' + HH + '" style="fill:color-mix(in srgb, var(--second) 7%, var(--ground))"/>' +
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="8" style="' + line + '"/>' +
      '<line x1="0" y1="' + HH + '" x2="' + W + '" y2="' + HH + '" style="' + line + '"/>' +
      '<circle cx="' + W / 2 + '" cy="' + HH + '" r="' + (5 * S) + '" style="' + line + '"/>' +
      box(8.5, 9, true) + box(5, 4.5, true) + box(8.5, 9, false) + box(5, 4.5, false) +
      '<rect x="' + (W / 2 - 2.75 * S) + '" y="-14" width="' + (5.5 * S) + '" height="14" rx="3" style="fill:var(--second);fill-opacity:.85"/>' +
      '<rect x="' + (W / 2 - 2.75 * S) + '" y="' + H + '" width="' + (5.5 * S) + '" height="14" rx="3" style="fill:var(--second);fill-opacity:.85"/>' +
      '<text x="18" y="' + (HH - 18) + '" style="' + D + 'font-weight:700;font-size:28px;letter-spacing:.16em;fill:var(--main)">OUR SHOTS ↑</text>' +
      '<text x="18" y="' + (HH + 42) + '" style="' + D + 'font-weight:700;font-size:28px;letter-spacing:.16em;fill:color-mix(in srgb, var(--second) 70%, var(--ground))">SHOTS WE FACED ↓</text>';
    let i = 0;
    SH.us.forEach(([x, y, t]) => {
      const cx = (x * W).toFixed(1), cy = (y * HH).toFixed(1);
      p += '<g class="sh-m" data-k="u" data-g="' + (t === 'g' ? 1 : 0) + '" style="transform-box:fill-box;transform-origin:50% 50%">' + (t === 'g'
        ? '<circle cx="' + cx + '" cy="' + cy + '" r="21" style="fill:var(--main);stroke:var(--ground);stroke-width:4"/>'
        : t === 'off' ? '<circle cx="' + cx + '" cy="' + cy + '" r="12" style="fill:var(--ground);stroke:var(--second);stroke-width:5"/>'
        : '<circle cx="' + cx + '" cy="' + cy + '" r="13" style="fill:var(--second)"/>') + '</g>';
    });
    SH.them.forEach(([x, y, t]) => {
      const cx = x * W, cy = H - y * HH;
      p += '<g class="sh-m" data-k="t" data-g="' + (t === 'g' ? 1 : 0) + '" style="transform-box:fill-box;transform-origin:50% 50%">' + (t === 'g'
        ? '<rect x="' + (cx - 17).toFixed(1) + '" y="' + (cy - 17).toFixed(1) + '" width="34" height="34" rx="5" style="fill:var(--second);stroke:var(--ground);stroke-width:4"/>'
        : '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="13" style="fill:var(--ground);stroke:var(--main);stroke-width:6"/>') + '</g>';
    });
    p += '</svg>';
    const key = (sym, txt) => '<span style="display:inline-flex;align-items:center;gap:10px">' + sym + txt + '</span>';
    const dot = (st) => '<i style="display:inline-block;width:24px;height:24px;border-radius:50%;box-sizing:border-box;' + st + '"></i>';
    const legend = '<div class="sh-lg" style="position:absolute;left:0;width:1080px;top:' + (Y0 + H + 34) + 'px;display:flex;justify-content:center;gap:30px;' + D + 'font-weight:600;font-size:28px;color:color-mix(in srgb, var(--second) 75%, var(--ground));opacity:0">' +
      key(dot('background:var(--main)'), 'Goal') + key(dot('background:var(--second)'), 'On target') + key(dot('border:5px solid var(--second)'), 'Off target') +
      key(dot('border:6px solid var(--main)'), 'Save') + key('<i style="display:inline-block;width:22px;height:22px;border-radius:4px;background:var(--second)"></i>', 'Conceded') + '</div>';
    const stat = (cls, x, eyebrow, label, line2) => '<div class="sh-' + cls + '" style="position:absolute;left:' + x + 'px;top:1540px;width:440px;text-align:center;opacity:0">' +
      '<p class="eyebrow" style="margin:0">' + eyebrow + '</p>' +
      '<p style="margin:6px 0 0;' + D + 'font-weight:800;font-size:132px;line-height:1;color:var(--main);font-variant-numeric:tabular-nums"><span class="sh-' + cls + 'n">0</span></p>' +
      '<p style="margin:6px 0 0;' + D + 'font-weight:700;font-size:38px;letter-spacing:.12em;text-transform:uppercase">' + label + '</p>' +
      '<p class="sub" style="margin:10px 0 0;font-size:32px">' + line2 + '</p></div>';
    const faced = SH.sv + SH.ag;
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words center sh-head" style="top:140px;gap:12px"><p class="eyebrow">Shots &amp; saves</p><h2 class="line plate">Where it happened</h2></div>' +
      p + legend +
      stat('l', 80, 'Pumas', SH.n === 1 ? 'Shot' : 'Shots', SH.ot + ' on target' + (SH.xg ? ' · xG ' + SH.xg.toFixed(1) : '')) +
      stat('r', 560, SH.keeper, SH.sv === 1 ? 'Save' : 'Saves', faced + ' shots faced' + (SH.xgf ? ' · xG ' + SH.xgf.toFixed(1) : '')) +
      '<div style="position:absolute;left:538px;top:1560px;width:4px;height:220px;border-radius:2px;background:color-mix(in srgb, var(--second) 20%, var(--ground))"></div>' +
      '</div>'));
    const q = (c) => kit.stage.querySelector('.sh-' + c);
    this.head = q('head').style; this.pitch = q('pitch').style; this.lg = q('lg').style;
    this.l = q('l').style; this.r = q('r').style; this.ln = q('ln'); this.rn = q('rn');
    const ms = [...kit.stage.querySelectorAll('.sh-m')];
    const us = ms.filter((m) => m.dataset.k === 'u'), th = ms.filter((m) => m.dataset.k === 't');
    // ours pop in 0.85-2.15s, then the shots we faced 2.35-3.6s
    this.marks = us.map((m, j) => ({ el: m, t0: 0.85 + j * Math.min(0.16, 1.3 / Math.max(1, us.length)), g: m.dataset.g === '1' }))
      .concat(th.map((m, j) => ({ el: m, t0: 2.35 + j * Math.min(0.14, 1.25 / Math.max(1, th.length)), g: m.dataset.g === '1' })));
  },
  render(t) {
    const h = eo(seg(t, 0.1, 0.5));
    this.head.opacity = h; this.head.transform = 'translateY(' + lerp(-24, 0, h) + 'px)';
    const p = eo(seg(t, 0.3, 0.8));
    this.pitch.opacity = p; this.pitch.transform = 'scale(' + lerp(0.95, 1, p) + ')';
    this.marks.forEach((m) => {
      const k = eob(seg(t, m.t0, m.t0 + 0.28), m.g ? 2.6 : 1.6);
      m.el.style.opacity = eo(seg(t, m.t0, m.t0 + 0.08));
      m.el.style.transform = 'scale(' + (m.g ? lerp(0.2, 1, k) * (1 + 0.5 * Math.max(0, 1 - (t - m.t0) / 0.5) * (t > m.t0 ? 1 : 0)) : lerp(0.2, 1, k)) + ')';
    });
    this.lg.opacity = eo(seg(t, 1.0, 1.4));
    const l = eo(seg(t, 2.0, 2.35));
    this.l.opacity = l; this.l.transform = 'translateY(' + lerp(24, 0, l) + 'px)';
    this.ln.textContent = String(Math.round(SH.n * eo(seg(t, 2.0, 2.6))));
    const r = eo(seg(t, 3.55, 3.9));
    this.r.opacity = r; this.r.transform = 'translateY(' + lerp(24, 0, r) + 'px)';
    this.rn.textContent = String(Math.round(SH.sv * eo(seg(t, 3.55, 4.15))));
  },
});
