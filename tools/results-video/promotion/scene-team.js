const { seg, eo, eob, lerp } = kit;
const SN = window.SEASON;
// Team totals: six tiles counting up, then the one-team line
kit.scene('team', {
  init(kit) {
    const D = 'font-family:var(--display, var(--sans, system-ui, sans-serif));';
    const pos = [[60, 360], [560, 360], [60, 700], [560, 700], [60, 1040], [560, 1040]];
    const tiles = SN.team.map(([v, lab, sub], i) => {
      const [x, y] = pos[i], hot = i === 0;
      return '<div class="tm-t" style="position:absolute;left:' + x + 'px;top:' + y + 'px;width:460px;height:300px;border-radius:30px;box-sizing:border-box;padding:34px 36px;opacity:0;background:' + (hot ? 'var(--main)' : 'color-mix(in srgb, var(--second) 9%, var(--ground))') + ';color:' + (hot ? 'var(--ground)' : 'var(--second)') + ';display:flex;flex-direction:column;justify-content:center">' +
        '<div class="tm-n" data-v="' + v + '" style="' + D + 'font-weight:800;font-size:150px;line-height:.95;font-variant-numeric:tabular-nums;color:' + (hot ? 'var(--ground)' : 'var(--main)') + '">0</div>' +
        '<div style="' + D + 'font-weight:700;font-size:40px;letter-spacing:.12em;text-transform:uppercase;margin-top:10px">' + lab + '</div>' +
        (sub ? '<div style="font-size:28px;margin-top:6px;opacity:.75">' + sub + '</div>' : '') + '</div>';
    }).join('');
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words center tm-head" style="top:150px;gap:12px"><p class="eyebrow">Season so far</p><h2 class="line plate">Team effort</h2></div>' +
      tiles +
      '<div class="words center tm-foot" style="top:1440px;gap:18px;opacity:0"><p class="line" style="font-size:96px">One team</p><p class="line" style="font-size:96px;color:var(--main)">Ten Pumas</p></div>' +
      '<div class="words center tm-note" style="top:1740px;opacity:0"><p class="sub" style="font-size:28px">Assists, ball wins and saves counted over the last ' + SN.tracked + ' games</p></div>' +
      '</div>'));
    const q = (c) => kit.stage.querySelector('.tm-' + c);
    this.head = q('head').style; this.foot = q('foot').style; this.note = q('note').style;
    this.tiles = [...kit.stage.querySelectorAll('.tm-t')]; this.nums = [...kit.stage.querySelectorAll('.tm-n')];
  },
  render(t) {
    const h = eo(seg(t, 0.05, 0.4)); this.head.opacity = h; this.head.transform = 'translateY(' + lerp(-24, 0, h) + 'px)';
    this.tiles.forEach((c, i) => {
      const t0 = 0.35 + i * 0.4, k = eob(seg(t, t0, t0 + 0.35), 1.8);
      c.style.opacity = eo(seg(t, t0, t0 + 0.08));
      c.style.transform = 'translateY(' + lerp(50, 0, k).toFixed(1) + 'px) scale(' + lerp(0.85, 1, k).toFixed(3) + ')';
      const n = this.nums[i], v = +n.dataset.v; n.textContent = String(Math.round(v * eo(seg(t, t0 + 0.1, t0 + 0.8))));
    });
    const f = eob(seg(t, 3.0, 3.4), 1.6); this.foot.opacity = eo(seg(t, 3.0, 3.15)); this.foot.transform = 'scale(' + lerp(0.8, 1, f).toFixed(3) + ')';
    this.note.opacity = eo(seg(t, 3.5, 3.9));
  },
});
