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
    // flow ribbon: orange up = in their half, grey down = in ours
    const RX = 120, RW = 840, GAP = 16, RY = 1470, RH = 70, tot = TR.len1 + TR.len2;
    const w1 = (RW - GAP) * TR.len1 / tot, w2 = (RW - GAP) * TR.len2 / tot;
    let rib = '<svg class="terr-rib" style="position:absolute;left:' + RX + 'px;top:' + (RY - RH - 10) + 'px;width:' + RW + 'px;height:' + (2 * RH + 20) + 'px;opacity:0" viewBox="0 0 ' + RW + ' ' + (2 * RH + 20) + '">';
    const blocks = (S, x0, w, L) => S.map(([a, b, z]) => { const x = x0 + w * a / L, ww = Math.max(1.5, w * (b - a) / L); return z === 'a' ? '<rect x="' + x.toFixed(1) + '" y="10" width="' + ww.toFixed(1) + '" height="' + RH + '" style="fill:var(--main)"/>' : '<rect x="' + x.toFixed(1) + '" y="' + (RH + 10) + '" width="' + ww.toFixed(1) + '" height="' + RH + '" style="fill:color-mix(in srgb, var(--second) 40%, var(--ground))"/>'; }).join('');
    rib += blocks(TR.s1, 0, w1, TR.len1) + blocks(TR.s2, w1 + GAP, w2, TR.len2);
    rib += '<line x1="0" y1="' + (RH + 10) + '" x2="' + RW + '" y2="' + (RH + 10) + '" style="stroke:var(--second);stroke-width:3"/></svg>';
    const tick = (x, l) => '<p style="position:absolute;margin:0;left:' + (RX + x - 60) + 'px;top:' + (RY + RH + 22) + 'px;width:120px;text-align:center;' + D + 'font-weight:600;font-size:28px;letter-spacing:.14em;color:color-mix(in srgb, var(--second) 55%, var(--ground))">' + l + '</p>';
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words center terr-head" style="top:230px;gap:14px"><p class="eyebrow">Territory</p><h2 class="line plate">Where we played</h2></div>' +
      '<div class="terr-pitch" style="position:absolute;inset:0;opacity:0">' + pitch + '</div>' +
      big('d', PX, 'var(--second)', 'Our half') + big('a', PX + PW / 2, 'var(--ground)', opp + '’s half') +
      bar('b1', 1080, '1st half', TR.h1) + bar('b2', 1170, '2nd half', TR.h2) +
      '<div class="words center terr-rl" style="top:1300px;opacity:0"><p class="eyebrow" style="font-size:28px">Minute by minute</p></div>' +
      '<div class="terr-ribw" style="position:absolute;inset:0;clip-path:inset(0 100% 0 0)">' + rib +
        tick(0, 'KO') + tick(w1 + GAP / 2, 'HT') + tick(RW, 'FT') + '</div>' +
      '<div class="words center terr-bw" style="top:1700px;opacity:0"><p class="sub" style="font-size:40px">Ball wins: <b style="color:var(--main)">' + TR.wa + '</b> in their half · <b style="color:var(--second)">' + TR.wd + '</b> in ours</p></div>' +
      '</div>'));
    const q = (c) => kit.stage.querySelector('.terr-' + c);
    this.head = q('head').style; this.pitch = q('pitch').style;
    this.fa = q('fa').style; this.fd = q('fd').style;
    this.a = q('a').style; this.d = q('d').style; this.an = q('an'); this.dn = q('dn');
    this.b1 = q('b1').style; this.b2 = q('b2').style; this.b1f = q('b1f').style; this.b2f = q('b2f').style;
    this.rl = q('rl').style; this.ribw = q('ribw').style; this.rib = q('rib').style; this.bw = q('bw').style;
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
    this.ribw.clipPath = 'inset(0 ' + (100 * (1 - eio(seg(t, 2.4, 3.9)))).toFixed(2) + '% 0 0)';
    const w = eo(seg(t, 3.9, 4.3));
    this.bw.opacity = w; this.bw.transform = 'translateY(' + lerp(20, 0, w) + 'px)';
  },
});
