const { seg, lerp, eo, eob } = kit;
// The team's totals, big, each beside the players who did most of it. Goals are left out: the match has just shown them.
const R = window.RES, G = R.game, X = window.SHOTS, D = 'font-family:var(--display, var(--sans, system-ui, sans-serif));font-weight:800;text-transform:uppercase;line-height:.92;';
const mix = (a, b, p) => 'color-mix(in srgb, var(--' + a + ') ' + p + '%, var(--' + b + '))';
const who = (k, max) => Object.keys(G).filter((n) => G[n][k] > 0).sort((a, b) => G[b][k] - G[a][k]).slice(0, max).map((n) => [n, G[n][k]]);
const sum = (k) => Object.values(G).reduce((a, p) => a + p[k], 0);
const ROWS = [];
if (sum('w')) ROWS.push([sum('w'), sum('w') === 1 ? 'Ball win' : 'Ball wins', who('w', 3)]);
if (sum('s')) ROWS.push([sum('s'), sum('s') === 1 ? 'Save' : 'Saves', who('s', 3)]);
if (sum('a')) ROWS.push([sum('a'), sum('a') === 1 ? 'Assist' : 'Assists', who('a', 4)]);
if (X && X.n > R.us) ROWS.push([X.n, 'Shots', [], X.ot + ' on target']);
const RH = ROWS.length > 3 ? 350 : 430, GAP = 34, TOP = Math.max(330, 330 + (1440 - ROWS.length * (RH + GAP)) / 2);
kit.scene('stats', {
  init(kit) {
    const rows = ROWS.map(([v, l, ps, sub], i) => {
      const n = ps.length, room = 640, w = Math.min(RH - 110, n > 2 ? 250 : 300), pitch = n > 1 ? Math.min(w * 0.94, (room - w) / (n - 1)) : 0, x0 = room - w - pitch * (n - 1);
      return '<div class="st-row" style="position:absolute;left:40px;width:1000px;top:' + (TOP + i * (RH + GAP)) + 'px;height:' + RH + 'px;border-radius:30px;overflow:hidden;background:' + mix('second', 'ground', 10) + ';border-left:16px solid var(--main);box-sizing:border-box">' +
        '<div style="position:absolute;left:34px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:12px"><span class="st-n" style="' + D + 'font-size:' + (RH > 400 ? 230 : 190) + 'px;color:var(--main);font-variant-numeric:tabular-nums">' + v + '</span><span style="' + D + 'font-size:62px">' + l + '</span>' + (sub ? '<span style="' + D + 'font-size:52px;color:var(--accent)">' + sub + '</span>' : '') + '</div>' +
        '<div style="position:absolute;right:20px;top:0;bottom:0;width:' + room + 'px">' + ps.map(([p, c], j) => '<div class="st-p" style="position:absolute;left:' + (x0 + j * pitch).toFixed(0) + 'px;bottom:88px;width:' + w + 'px;height:' + (w * 1.0667).toFixed(0) + 'px"><img src="' + kit.assets.url('cut_' + p.toLowerCase() + '.webp') + '" style="width:100%;height:100%;display:block"></div>').join('') +
          '<div style="position:absolute;left:0;right:0;bottom:0;height:88px;background:' + mix('second', 'ground', 18) + '"></div>' +
          ps.map(([p, c], j) => '<div style="position:absolute;bottom:0;height:88px;left:' + (x0 + j * pitch - 20).toFixed(0) + 'px;width:' + (w + 40) + 'px;display:flex;align-items:center;justify-content:center;gap:12px;padding-top:6px;box-sizing:border-box;' + D + 'font-size:' + (n > 2 ? 42 : 52) + 'px"><span>' + p + '</span><span style="color:var(--main)">' + c + '</span></div>').join('') + '</div></div>';
    }).join('');
    kit.stage.append(kit.h('<div class="ground"><div class="uc-rays st-rays"></div><div class="words center st-head" style="top:120px;gap:14px"><p class="eyebrow">Pumas ' + R.us + '–' + R.them + ' ' + R.opp + '</p><h2 class="line title">Match stats</h2></div>' + rows + '</div>'));
    const all = (c) => [...kit.stage.querySelectorAll('.st-' + c)];
    this.rays = all('rays')[0]; this.head = all('head')[0]; this.rows = all('row').map((e, i) => ({ e, n: e.querySelector('.st-n'), v: ROWS[i][0], ps: [...e.querySelectorAll('.st-p')] }));
  },
  render(t) {
    this.rays.style.opacity = 0.16 * eo(seg(t, 0, 0.8)); this.rays.style.transform = 'rotate(' + (t * 12).toFixed(2) + 'deg)';
    const h = eo(seg(t, 0, 0.3)); this.head.style.opacity = h; this.head.style.transform = 'translateY(' + lerp(-24, 0, h).toFixed(1) + 'px)';
    this.rows.forEach((r, i) => {
      const T = 0.24 + i * 0.48, k = eob(seg(t, T, T + 0.4), 1.3); r.e.style.opacity = seg(t, T, T + 0.1); r.e.style.transform = 'translateX(' + lerp(i % 2 ? 500 : -500, 0, k).toFixed(1) + 'px)';
      r.n.textContent = String(Math.round(r.v * eo(seg(t, T + 0.05, T + 0.7))));
      r.ps.forEach((p, j) => { const q = eob(seg(t, T + 0.3 + j * 0.12, T + 0.65 + j * 0.12), 1.6); p.style.transform = 'translateY(' + lerp(360, 4, q).toFixed(1) + 'px)'; });
    });
  },
});
