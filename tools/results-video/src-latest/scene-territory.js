const { seg, eo, eio, eob, lerp } = kit;
const TR = window.TERR;
kit.scene('territory', {
  init(kit) {
    const D = 'font-family:var(--display, var(--sans, system-ui, sans-serif));';
    const opp = TR.opp.split(' ')[0];
    // pitch, attacking left to right
    const PX = 90, PY = 470, PW = 900, PH = 520;
    const chalk = 'fill:none;stroke:var(--second);stroke-opacity:.85;stroke-width:5', faint = 'fill:none;stroke:var(--second);stroke-opacity:.3;stroke-width:4';
    let pitch = '<svg style="position:absolute;left:' + PX + 'px;top:' + PY + 'px;width:' + PW + 'px;height:' + PH + 'px;overflow:visible" viewBox="0 0 ' + PW + ' ' + PH + '">' +
      '<rect class="terr-fd" x="0" y="0" width="' + PW / 2 + '" height="' + PH + '" style="fill:color-mix(in srgb, var(--second) 16%, var(--ground))"/>' +
      '<rect class="terr-fa" x="' + PW / 2 + '" y="0" width="' + PW / 2 + '" height="' + PH + '" style="fill:var(--main)"/>' +
      '<rect x="0" y="0" width="' + PW + '" height="' + PH + '" rx="10" style="' + chalk + '"/>' +
      '<line x1="' + PW / 2 + '" y1="0" x2="' + PW / 2 + '" y2="' + PH + '" style="' + chalk + '"/>' +
      '<circle cx="' + PW / 2 + '" cy="' + PH / 2 + '" r="70" style="' + faint + '"/>' +
      '<rect x="0" y="' + (PH / 2 - 130) + '" width="110" height="260" style="' + faint + '"/>' +
      '<rect x="' + (PW - 110) + '" y="' + (PH / 2 - 130) + '" width="110" height="260" style="' + faint + '"/></svg>';
    const big = (cls, x, col, label) => '<div class="terr-' + cls + '" style="position:absolute;left:' + x + 'px;top:' + (PY + 150) + 'px;width:' + (PW / 2) + 'px;text-align:center;opacity:0">' +
      '<p style="margin:0;' + D + 'font-weight:800;font-size:150px;line-height:1;color:' + col + ';font-variant-numeric:tabular-nums"><span class="terr-' + cls + 'n">0</span>%</p>' +
      '<p style="margin:14px 0 0;' + D + 'font-weight:700;font-size:34px;letter-spacing:.14em;text-transform:uppercase;color:' + col + '">' + label + '</p></div>';
    const bar = (cls, y, label, pct) => '<div class="terr-' + cls + '" style="position:absolute;left:120px;top:' + y + 'px;width:840px;height:60px;opacity:0">' +
      '<p style="position:absolute;left:0;top:6px;margin:0;' + D + 'font-weight:700;font-size:36px;text-transform:uppercase;letter-spacing:.06em">' + label + '</p>' +
      '<div style="position:absolute;left:230px;top:14px;width:470px;height:30px;border-radius:15px;background:color-mix(in srgb, var(--second) 18%, var(--ground));overflow:hidden"><div class="terr-' + cls + 'f" style="width:100%;height:100%;background:var(--main);border-radius:15px;transform-origin:0 50%;transform:scaleX(0)"></div></div>' +
      '<p style="position:absolute;right:0;top:0;margin:0;' + D + 'font-weight:800;font-size:46px;color:var(--main)">' + pct + '%</p></div>';
    // momentum-style columns: each 3-minute spell (the last of each half runs on through added time), orange = share of time in their half
    const RX = 120, RW = 840, GAP = 30, RY = 1600, RH = 230;
    const spells = (S, L) => [0, 3, 6, 9, 12, 15, 18, 21, 24].map((a, i) => { const b = i === 8 ? L : a + 3; let at = 0; S.forEach(([s, e, z]) => { if (z === 'a') at += Math.max(0, Math.min(e, b) - Math.max(s, a)); }); return Math.round(100 * at / Math.max(0.01, b - a)); });
    const BL = spells(TR.s1, TR.len1).concat(spells(TR.s2, TR.len2));
    const NB = BL.length / 2, cw = (RW - GAP) / BL.length, w1 = cw * NB;
    let rib = '<svg class="terr-rib" style="position:absolute;left:' + RX + 'px;top:' + (RY - RH - 50) + 'px;width:' + RW + 'px;height:' + (RH + 50) + 'px;opacity:0;overflow:visible" viewBox="0 0 ' + RW + ' ' + (RH + 50) + '">';
    BL.forEach((v, i) => {
      const x = i * cw + (i >= NB ? GAP : 0) + 4, w = cw - 8, ha = RH * v / 100;
      rib += '<rect x="' + x.toFixed(1) + '" y="50" width="' + w.toFixed(1) + '" height="' + RH + '" rx="5" style="fill:color-mix(in srgb, var(--second) 22%, var(--ground))"/>' +
        '<rect class="terr-col" x="' + x.toFixed(1) + '" y="' + (50 + RH - ha).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + ha.toFixed(1) + '" rx="5" style="fill:var(--main)"/>' +
        '<text x="' + (x + w / 2).toFixed(1) + '" y="38" text-anchor="middle" style="' + D + 'font-weight:800;font-size:' + (v >= 100 ? 19 : 23) + 'px;fill:' + (v >= 50 ? 'var(--main)' : 'color-mix(in srgb, var(--second) 70%, var(--ground))') + '">' + v + '</text>';
    });
    rib += '<line x1="0" y1="' + (50 + RH / 2) + '" x2="' + RW + '" y2="' + (50 + RH / 2) + '" style="stroke:var(--second);stroke-opacity:.5;stroke-width:3;stroke-dasharray:10 10"/></svg>';
    const tick = (x, l) => '<p style="position:absolute;margin:0;left:' + (RX + x - 60) + 'px;top:' + (RY + 14) + 'px;width:120px;text-align:center;' + D + 'font-weight:600;font-size:28px;letter-spacing:.14em;color:color-mix(in srgb, var(--second) 55%, var(--ground))">' + l + '</p>';
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words center terr-head" style="top:230px;gap:14px"><p class="eyebrow">Territory</p><h2 class="line plate">Where we played</h2></div>' +
      '<div class="terr-pitch" style="position:absolute;inset:0;opacity:0">' + pitch + '</div>' +
      big('d', PX, 'var(--second)', 'Our half') + big('a', PX + PW / 2, 'var(--ground)', opp + '’s half') +
      bar('b1', 1080, '1st half', TR.h1) + bar('b2', 1170, '2nd half', TR.h2) +
      '<div class="words center terr-rl" style="top:1270px;opacity:0"><p class="eyebrow" style="font-size:28px">% in their half, every 3 minutes</p></div>' +
      '<div class="terr-ribw" style="position:absolute;inset:0;clip-path:inset(0 100% 0 0)">' + rib +
        tick(0, 'KO') + tick(w1 + GAP / 2, 'HT') + tick(RW, 'FT') + '</div>' +
      '<div class="words center terr-bw" style="top:1720px;opacity:0"><p class="sub" style="font-size:40px">Ball wins: <b style="color:var(--main)">' + TR.wa + '</b> in their half · <b style="color:var(--second)">' + TR.wd + '</b> in ours</p></div>' +
      '</div>'));
    const q = (c) => kit.stage.querySelector('.terr-' + c);
    this.head = q('head').style; this.pitch = q('pitch').style;
    this.fa = q('fa').style; this.fd = q('fd').style;
    this.a = q('a').style; this.d = q('d').style; this.an = q('an'); this.dn = q('dn');
    this.b1 = q('b1').style; this.b2 = q('b2').style; this.b1f = q('b1f').style; this.b2f = q('b2f').style;
    this.rl = q('rl').style; this.ribw = q('ribw').style; this.rib = q('rib').style; this.bw = q('bw').style;
    this.cols = [...kit.stage.querySelectorAll('.terr-col')];
  },
  render(t) {
    const h = eo(seg(t, 0.1, 0.5));
    this.head.opacity = h; this.head.transform = 'translateY(' + lerp(-24, 0, h) + 'px)';
    const p = eo(seg(t, 0.3, 0.7));
    this.pitch.opacity = p; this.pitch.transform = 'scale(' + lerp(0.94, 1, p) + ')';
    const f = eio(seg(t, 0.6, 1.5));
    this.fa.opacity = lerp(0, 1, f); this.fd.opacity = lerp(0, 1, f);
    const n = eo(seg(t, 0.8, 1.6));
    this.a.opacity = eo(seg(t, 0.8, 1.0)); this.d.opacity = eo(seg(t, 0.8, 1.0));
    this.an.textContent = String(Math.round(TR.pct * n)); this.dn.textContent = String(Math.round((100 - TR.pct) * n));
    const pop = eob(seg(t, 1.55, 1.9), 2);
    this.a.transform = 'scale(' + lerp(1.15, 1, pop) + ')';
    [[this.b1, this.b1f, TR.h1, 1.8], [this.b2, this.b2f, TR.h2, 2.0]].forEach(([b, bf, v, t0]) => {
      const k = eo(seg(t, t0, t0 + 0.3));
      b.opacity = k; b.transform = 'translateX(' + lerp(-30, 0, k) + 'px)';
      bf.transform = 'scaleX(' + v / 100 * eio(seg(t, t0 + 0.1, t0 + 0.8)) + ')';
    });
    this.rl.opacity = eo(seg(t, 2.3, 2.6));
    this.rib.opacity = eo(seg(t, 2.3, 2.5));
    this.ribw.clipPath = 'none';
    this.cols.forEach((c, i) => { const k = eob(seg(t, 2.4 + i * 0.07, 2.8 + i * 0.07), 1.4); c.style.transformBox = 'fill-box'; c.style.transformOrigin = '50% 100%'; c.style.transform = 'scaleY(' + k + ')'; });
    const w = eo(seg(t, 3.9, 4.3));
    this.bw.opacity = w; this.bw.transform = 'translateY(' + lerp(20, 0, w) + 'px)';
  },
});
