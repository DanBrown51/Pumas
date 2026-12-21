const { seg, eo, eob, lerp } = kit;
const SN = window.SEASON;
// The season in numbers: P W D L, goals, then every result popping in
kit.scene('record', {
  init(kit) {
    const D = 'font-family:var(--display, var(--sans, system-ui, sans-serif));';
    const tile = (cls, x, lab, hot) => '<div class="rc-t" style="position:absolute;left:' + x + 'px;top:440px;width:210px;height:250px;border-radius:26px;background:' + (hot ? 'var(--main)' : 'color-mix(in srgb, var(--second) 9%, var(--ground))') + ';color:' + (hot ? 'var(--ground)' : 'var(--second)') + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;opacity:0">' +
      '<span class="rc-n" data-v="' + cls + '" style="' + D + 'font-weight:800;font-size:150px;line-height:1;font-variant-numeric:tabular-nums">0</span>' +
      '<span style="' + D + 'font-weight:700;font-size:34px;letter-spacing:.16em;text-transform:uppercase">' + lab + '</span></div>';
    const big = (x, v, lab, sign) => '<div class="rc-g" style="position:absolute;left:' + x + 'px;top:830px;width:340px;text-align:center;opacity:0">' +
      '<p style="margin:0;' + D + 'font-weight:800;font-size:150px;line-height:1;color:var(--main);font-variant-numeric:tabular-nums"><span class="rc-n" data-v="' + v + '" data-sign="' + (sign ? 1 : 0) + '">0</span></p>' +
      '<p style="margin:8px 0 0;' + D + 'font-weight:700;font-size:34px;letter-spacing:.16em;text-transform:uppercase">' + lab + '</p></div>';
    const n = SN.form.length, sz = Math.min(76, Math.floor((980 - (n - 1) * 10) / n)), x0 = (1080 - (n * sz + (n - 1) * 10)) / 2;
    const form = SN.form.map((r, i) => '<div class="rc-f" style="position:absolute;left:' + (x0 + i * (sz + 10)) + 'px;top:1330px;width:' + sz + 'px;height:' + sz + 'px;border-radius:14px;display:flex;align-items:center;justify-content:center;' + D + 'font-weight:800;font-size:' + Math.round(sz * 0.6) + 'px;background:' + (r === 'W' ? 'var(--main)' : r === 'D' ? 'color-mix(in srgb, var(--second) 35%, var(--ground))' : 'var(--second)') + ';color:var(--ground);opacity:0">' + r + '</div>').join('');
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words center rc-head" style="top:150px;gap:12px"><p class="eyebrow">Season so far</p><h2 class="line plate">The record</h2></div>' +
      tile(SN.p, 75, 'Played') + tile(SN.w, 315, 'Won', true) + tile(SN.d, 555, 'Drawn') + tile(SN.l, 795, 'Lost') +
      big(30, SN.gf, 'Scored') + big(370, SN.ga, 'Conceded') + big(710, SN.gf - SN.ga, 'Goal diff', true) +
      '<div class="words center rc-fl" style="top:1250px;opacity:0"><p class="eyebrow" style="font-size:28px">Every result · first to latest</p></div>' + form +
      '<div class="words center rc-foot" style="top:1520px;gap:16px;opacity:0"><p class="sub" style="font-size:40px;color:var(--second)">Biggest win <b style="color:var(--main)">' + SN.big + '</b></p>' +
      '<p class="sub" style="font-size:40px;color:var(--second)">Hat-tricks <b style="color:var(--main)">' + SN.hats.join(' & ') + '</b> · <b style="color:var(--main)">' + SN.scorers + '</b> different scorers</p></div>' +
      '</div>'));
    const q = (c) => kit.stage.querySelector('.rc-' + c);
    this.head = q('head').style; this.fl = q('fl').style; this.foot = q('foot').style;
    this.tiles = [...kit.stage.querySelectorAll('.rc-t')]; this.gs = [...kit.stage.querySelectorAll('.rc-g')];
    this.nums = [...kit.stage.querySelectorAll('.rc-n')]; this.form = [...kit.stage.querySelectorAll('.rc-f')];
  },
  render(t) {
    const h = eo(seg(t, 0.05, 0.4)); this.head.opacity = h; this.head.transform = 'translateY(' + lerp(-24, 0, h) + 'px)';
    this.tiles.forEach((e, i) => { const k = eob(seg(t, 0.3 + i * 0.12, 0.6 + i * 0.12), 1.8); e.style.opacity = eo(seg(t, 0.3 + i * 0.12, 0.4 + i * 0.12)); e.style.transform = 'scale(' + lerp(0.6, 1, k) + ')'; });
    this.gs.forEach((e, i) => { const k = eo(seg(t, 1.25 + i * 0.15, 1.6 + i * 0.15)); e.style.opacity = k; e.style.transform = 'translateY(' + lerp(30, 0, k) + 'px)'; });
    this.nums.forEach((e, i) => {
      const v = +e.dataset.v, st = i < 4 ? 0.35 + i * 0.12 : 1.25 + (i - 4) * 0.15, k = eo(seg(t, st, st + 0.7));
      const n = Math.round(v * k); e.textContent = (e.dataset.sign === '1' && n > 0 ? '+' : '') + n;
    });
    this.fl.opacity = eo(seg(t, 2.0, 2.3));
    this.form.forEach((e, i) => { const t0 = 2.2 + i * 0.1, k = eob(seg(t, t0, t0 + 0.25), 2); e.style.opacity = eo(seg(t, t0, t0 + 0.06)); e.style.transform = 'scale(' + lerp(0.2, 1, k) + ')'; });
    const f = eo(seg(t, 3.6, 4.0)); this.foot.opacity = f; this.foot.transform = 'translateY(' + lerp(24, 0, f) + 'px)';
  },
});
