const { seg, eo, eob, lerp } = kit;
const SN = window.SEASON;
// A chalk puma draws itself, PROMOTED! slams down, confetti falls
kit.scene('promoted', {
  init(kit) {
    const D = 'font-family:var(--display, var(--sans, system-ui, sans-serif));';
    const puma = window.PUMA.markup(14).replace(/<path class="(chalk|eye)"/g, '<path pathLength="1" class="$1 pr-draw"');
    let conf = '';
    const cols = ['var(--main)', 'var(--second)', 'var(--accent)'];
    for (let i = 0; i < 70; i++) {
      const r = (k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
      conf += '<i class="pr-c" data-x="' + Math.round(r(1) * 1080) + '" data-d="' + (r(2) * 0.5).toFixed(2) + '" data-v="' + (900 + r(3) * 700).toFixed(0) + '" data-s="' + (r(4) * 6.28).toFixed(2) + '" data-w="' + (40 + r(5) * 90).toFixed(0) + '" style="position:absolute;left:0;top:0;width:' + (14 + r(6) * 14).toFixed(0) + 'px;height:' + (24 + r(7) * 18).toFixed(0) + 'px;border-radius:3px;background:' + cols[i % 3] + ';opacity:0"></i>';
    }
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="pr-rays" style="position:absolute;left:-460px;top:-140px;width:2000px;height:2000px;border-radius:50%;background:repeating-conic-gradient(from 0deg, color-mix(in srgb, var(--main) 22%, transparent) 0 6deg, transparent 6deg 18deg);opacity:0;-webkit-mask-image:radial-gradient(circle, #000 20%, transparent 62%);mask-image:radial-gradient(circle, #000 20%, transparent 62%)"></div>' +
      '<div class="words center pr-top" style="top:190px"><p class="eyebrow">Rayleigh FC Pumas U10</p></div>' +
      '<svg class="art" viewBox="0 0 1080 1920"><g transform="translate(540 560) scale(1.05)">' + puma + '</g></svg>' +
      '<div class="pr-stamp" style="position:absolute;left:40px;width:1000px;top:870px;text-align:center;opacity:0">' +
        '<span style="display:inline-block;padding:18px 46px 10px;border-radius:24px;background:var(--main);color:var(--ground);' + D + 'font-weight:800;font-size:168px;line-height:1;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;box-shadow:0 24px 60px rgba(0,0,0,.5)">Promoted!</span></div>' +
      '<div class="words center pr-sub" style="top:1170px;opacity:0;gap:14px"><p class="line" style="font-size:72px">Up we go</p><p class="sub">Season 2026–27 · ' + SN.w + ' wins from ' + SN.p + ' games</p></div>' +
      conf + '</div>'));
    const q = (c) => kit.stage.querySelector('.pr-' + c);
    this.rays = q('rays').style; this.top = q('top').style; this.stamp = q('stamp').style; this.sub = q('sub').style;
    this.draw = [...kit.stage.querySelectorAll('.pr-draw')];
    this.draw.forEach((p) => { p.style.strokeDasharray = '1 1'; });
    this.conf = [...kit.stage.querySelectorAll('.pr-c')].map((e) => ({ el: e, x: +e.dataset.x, d: +e.dataset.d, v: +e.dataset.v, s: +e.dataset.s, w: +e.dataset.w }));
  },
  render(t) {
    const tp = eo(seg(t, 0.05, 0.4)); this.top.opacity = tp;
    this.draw.forEach((p, i) => {
      const k = eo(seg(t, 0.1 + i * 0.025, 0.75 + i * 0.025));
      p.style.strokeDashoffset = String(1 - k);
      if (p.classList.contains('eye')) p.style.fillOpacity = String(eo(seg(t, 0.8, 1.0)));
    });
    const T0 = 1.15, k = eob(seg(t, T0, T0 + 0.32), 2.2);
    this.stamp.opacity = eo(seg(t, T0, T0 + 0.06));
    const shake = t > T0 + 0.3 && t < T0 + 0.6 ? Math.sin((t - T0) * 90) * 6 * (1 - (t - T0 - 0.3) / 0.3) : 0;
    this.stamp.transform = 'translate(' + shake.toFixed(1) + 'px,0) rotate(' + lerp(-14, -4, k).toFixed(2) + 'deg) scale(' + lerp(2.4, 1, k).toFixed(3) + ')';
    this.rays.opacity = 0.9 * eo(seg(t, T0, T0 + 0.4)); this.rays.transform = 'rotate(' + (t * 8).toFixed(2) + 'deg)';
    const s = eo(seg(t, 1.75, 2.15)); this.sub.opacity = s; this.sub.transform = 'translateY(' + lerp(30, 0, s) + 'px)';
    this.conf.forEach((c) => {
      const u = t - T0 - c.d;
      if (u <= 0) { c.el.style.opacity = 0; return; }
      const y = -60 + u * c.v * 0.9, x = c.x + Math.sin(u * 3 + c.s) * c.w;
      c.el.style.opacity = 1;
      c.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + ((u * 260 + c.s * 57) % 360).toFixed(1) + 'deg) scaleX(' + Math.cos(u * 6 + c.s).toFixed(2) + ')';
    });
  },
});
