const { seg, eo, eob, lerp } = kit;
const SN = window.SEASON;
// Four season leaders as photo cards, then the player-of-the-match line
kit.scene('leaders', {
  init(kit) {
    const D = 'font-family:var(--display, var(--sans, system-ui, sans-serif));';
    const pos = [[60, 330], [560, 330], [60, 1000], [560, 1000]];
    const cards = SN.leaders.map(([title, name, v, unit], i) => {
      const [x, y] = pos[i];
      return '<div class="ld-c" style="position:absolute;left:' + x + 'px;top:' + y + 'px;width:460px;height:620px;border-radius:30px;overflow:hidden;background:color-mix(in srgb, var(--second) 9%, var(--ground));border:5px solid var(--main);box-sizing:border-box;opacity:0;box-shadow:0 20px 50px rgba(0,0,0,.45)">' +
        '<div style="position:absolute;inset:0 0 auto 0;height:400px;background:radial-gradient(70% 70% at 50% 60%, color-mix(in srgb, var(--main) 38%, var(--ground)), var(--ground))"></div>' +
        '<img src="' + kit.assets.url('cut_' + name.toLowerCase() + '.webp') + '" style="position:absolute;left:30px;top:30px;width:400px;height:380px;object-fit:cover;object-position:50% 20%;-webkit-mask-image:linear-gradient(#000 78%, transparent);mask-image:linear-gradient(#000 78%, transparent)">' +
        '<div style="position:absolute;left:24px;top:22px;padding:6px 16px;border-radius:12px;background:var(--ground);color:var(--main);' + D + 'font-weight:700;font-size:28px;letter-spacing:.12em;text-transform:uppercase">' + title + '</div>' +
        '<div style="position:absolute;left:0;right:0;top:400px;bottom:0;background:var(--main);color:var(--ground);display:flex;align-items:center;justify-content:space-between;padding:0 30px">' +
          '<div><div style="' + D + 'font-weight:800;font-size:64px;line-height:1;text-transform:uppercase">' + name + '</div><div style="' + D + 'font-weight:700;font-size:30px;letter-spacing:.12em;text-transform:uppercase;opacity:.8;margin-top:6px">' + unit + '</div></div>' +
          '<div class="ld-n" data-v="' + v + '" style="' + D + 'font-weight:800;font-size:130px;line-height:1;font-variant-numeric:tabular-nums">0</div></div></div>';
    }).join('');
    const [pn, pc] = SN.pom;
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words center ld-head" style="top:150px;gap:12px"><p class="eyebrow">Season leaders</p><h2 class="line plate">Our stars</h2></div>' +
      cards +
      '<div class="words center ld-foot" style="top:1680px;gap:10px;opacity:0"><p class="eyebrow" style="font-size:28px">Most player of the match awards</p><p class="line" style="font-size:64px">' + pn.join(' & ') + ' · ' + pc + ' each</p></div>' +
      '</div>'));
    const q = (c) => kit.stage.querySelector('.ld-' + c);
    this.head = q('head').style; this.foot = q('foot').style;
    this.cards = [...kit.stage.querySelectorAll('.ld-c')]; this.nums = [...kit.stage.querySelectorAll('.ld-n')];
  },
  render(t) {
    const h = eo(seg(t, 0.05, 0.4)); this.head.opacity = h; this.head.transform = 'translateY(' + lerp(-24, 0, h) + 'px)';
    this.cards.forEach((c, i) => {
      const t0 = 0.35 + i * 0.84, k = eob(seg(t, t0, t0 + 0.4), 1.7);
      c.style.opacity = eo(seg(t, t0, t0 + 0.1));
      c.style.transform = 'translateY(' + lerp(80, 0, k).toFixed(1) + 'px) rotate(' + lerp(i % 2 ? 6 : -6, 0, k).toFixed(2) + 'deg) scale(' + lerp(0.85, 1, k).toFixed(3) + ')';
      const n = this.nums[i], v = +n.dataset.v; n.textContent = String(Math.round(v * eo(seg(t, t0 + 0.2, t0 + 0.75))));
    });
    const f = eo(seg(t, 3.95, 4.35)); this.foot.opacity = f; this.foot.transform = 'translateY(' + lerp(24, 0, f) + 'px)';
  },
});
