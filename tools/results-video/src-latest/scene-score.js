const { seg, eo, eob, lerp } = kit;
const R = window.RES;
const HOME = R.venue !== 'Away';
const TL = R.timeline || R.goals.map((g) => ({ us: true, who: g, min: null }));
const nameBox = (cls, x, text) => '<div class="words ' + cls + '" style="left:' + x + 'px;top:560px;width:440px;height:140px;justify-content:flex-end;align-items:center"><p class="team">' + text + '</p></div>';
const GT = [0.92, 1.492, 1.842, 2.192, 2.636, 2.986]; // goal reveal times, paced by match minute
const KF = [[0.4, 0], [0.92, 5.0], [1.492, 18.0], [1.842, 19.0], [2.192, 24.0], [2.636, 44.0], [2.986, 45.0], [3.186, 50.0]]; // playhead [time, minute]
const WIN = 3.236;
const WON = R.us > R.them;
const RESULT = WON ? 'Win!' : R.us === R.them ? 'Draw' : 'Full time';
const FORM = R.form || [];
const FORM_T = WIN + 0.75;
const FTS = Math.min(104, Math.floor((1000 - Math.max(0, FORM.length - 1) * 14) / Math.max(1, FORM.length))); // form tile size, shrinks to fit
// deterministic confetti for a win
const CONF = [];
{ let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const cols = ['var(--main)', 'var(--second)', 'var(--accent)', 'var(--main)'];
  for (let i = 0; i < 70; i++) CONF.push({ x: rnd() * 1080, vx: (rnd() - 0.5) * 520, vy: -900 - rnd() * 700, rot: rnd() * 360, vr: (rnd() - 0.5) * 900, w: 14 + rnd() * 16, h: 8 + rnd() * 10, c: cols[i % 4], d: rnd() * 0.25 });
}
const fmt = (t) => t ? t.min + (t.add ? '+' + t.add : '') + '\u2019' : '';

// ---- goal timeline (0' to 50')
const TX0 = 150, TX1 = 930, TY = 1300, TEND = 50;
const tpos = (tt) => { if (!tt) return TEND; let m = tt.min + (tt.add || 0) * 0.4; if (tt.half === 1) m = Math.min(m, 25.8); return m; };
const tx = (m) => TX0 + (TX1 - TX0) * Math.min(1, m / TEND);
const TLM = TL.map((g) => ({ x: tx(tpos(g.t)), us: g.us, min: fmt(g.t), who: g.who }));
// labels: one per cluster of nearby goals on the same side, Pumas row then opposition row, all under the line
const TLL = (() => { const out = []; TLM.forEach((g, i) => { const prev = out.filter((l) => l.us === g.us).pop(); if (prev && g.x - prev.xs[prev.xs.length - 1] < 110 && (!g.us || prev.who === g.who)) { prev.xs.push(g.x); prev.mins.push(g.min); prev.idx.push(i); } else out.push({ us: g.us, who: g.who, xs: [g.x], mins: [g.min], idx: [i] }); }); return out.map((l) => ({ us: l.us, x: (l.xs[0] + l.xs[l.xs.length - 1]) / 2, i0: l.idx[0], idx: l.idx, mins: l.mins, pre: l.us ? l.who + ' ' : '', txt: (l.us ? l.who + ' ' : '') + l.mins.join(' ') })); })();
// Pumas labels that would overlap drop to a second row
(() => { const ends = [-1e9, -1e9]; TLL.filter((l) => l.us).forEach((l) => { const w = l.txt.length * 20 + 24, a = l.x - w / 2; l.lane = a > ends[0] ? 0 : 1; ends[l.lane] = Math.max(ends[l.lane], l.x + w / 2); }); })();
const TL2 = TLL.some((l) => l.lane === 1);
const playMin = (t) => { if (t <= KF[0][0]) return 0; for (let i = 1; i < KF.length; i++) if (t <= KF[i][0]) { const a = KF[i - 1], b = KF[i]; return a[1] + (b[1] - a[1]) * kit.eio((t - a[0]) / (b[0] - a[0])); } return TEND; };
function timelineMarkup(){
  const lab = (x, y, txt, cls, extra) => '<p class="' + cls + '" style="position:absolute;margin:0;left:' + (x - 150) + 'px;top:' + y + 'px;width:300px;text-align:center;font-family:var(--display, var(--sans, system-ui, sans-serif));' + extra + '">' + txt + '</p>';
  let h = '<div class="score-gtl" style="position:absolute;inset:0;opacity:0">';
  h += '<div style="position:absolute;left:' + TX0 + 'px;top:' + (TY - 4) + 'px;width:' + (TX1 - TX0) + 'px;height:8px;border-radius:4px;background:color-mix(in srgb, var(--second) 22%, var(--ground))"></div>';
  h += '<div class="score-gtlfill" style="position:absolute;left:' + TX0 + 'px;top:' + (TY - 4) + 'px;width:' + (TX1 - TX0) + 'px;height:8px;border-radius:4px;background:var(--main);transform-origin:0 50%;transform:scaleX(0)"></div>';
  [[0, 'KO'], [25, 'HT'], [50, 'FT']].forEach(([m, l]) => {
    const x = tx(m);
    h += '<div style="position:absolute;left:' + (x - 3) + 'px;top:' + (TY - 22) + 'px;width:6px;height:44px;border-radius:3px;background:color-mix(in srgb, var(--second) 45%, var(--ground))"></div>';
    h += lab(x, TY - 62, l, '', 'font-weight:600;font-size:24px;letter-spacing:.16em;color:color-mix(in srgb, var(--second) 55%, var(--ground))');
  });
  TLM.forEach((g, i) => {
    const r = g.us ? 22 : 16;
    h += '<div class="score-gtm" style="position:absolute;left:' + (g.x - r) + 'px;top:' + (TY - r) + 'px;width:' + (2 * r) + 'px;height:' + (2 * r) + 'px;border-radius:50%;opacity:0;' + (g.us ? 'background:var(--main);box-shadow:0 0 30px color-mix(in srgb, var(--main) 70%, transparent)' : 'background:var(--second)') + '"></div>';
  });
  TLL.forEach((l, i) => {
    h += lab(l.x, l.us ? TY + 26 + (l.lane || 0) * 40 : TY + (TL2 ? 110 : 72), l.txt, 'score-gtl' + i, (l.us ? 'font-weight:800;font-size:34px;color:var(--main);text-transform:uppercase' : 'font-weight:600;font-size:28px;color:color-mix(in srgb, var(--second) 70%, var(--ground))') + ';opacity:0;white-space:nowrap');
  });
  h += '<div class="score-gtph" style="position:absolute;left:' + (TX0 - 12) + 'px;top:' + (TY - 12) + 'px;width:24px;height:24px;border-radius:50%;background:var(--second);box-shadow:0 0 24px color-mix(in srgb, var(--second) 60%, transparent)"></div>';
  return h + '</div>';
}
// clean sheet: nothing conceded, stamped over the opposition's 0 at full time
const CS = R.them === 0;
// hat-trick: the moment a Pumas player scores his third
const HAT = (() => { const n = {}; for (let i = 0; i < TL.length; i++) { const g = TL[i]; if (!g.us) continue; n[g.who] = (n[g.who] || 0) + 1; if (n[g.who] === 3) return { i, who: g.who }; } return null; })();
kit.scene('score', {
  init(kit) {
    const us = 'Rayleigh Pumas', them = R.opp;
    const lab = (cls, x, color) => '<div class="words score-' + cls + '" style="left:' + x + 'px;top:1052px;width:360px;align-items:center;gap:8px"><p class="name score-' + cls + 't" style="font-size:46px;color:' + color + '"></p><p class="role score-' + cls + 'm" style="font-size:30px;color:var(--second)"></p></div>';
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words center" style="top:300px"><p class="eyebrow">Rayleigh FC · Pumas</p></div>' +
      '<div class="words center" style="top:344px"><h2 class="line plate">Full time</h2></div>' +
      '<div class="score-pitch" style="position:absolute;inset:0"></div>' +
      nameBox('score-lname', 70, HOME ? us : them) + nameBox('score-rname', 570, HOME ? them : us) +
      '<p class="goal score-us" style="left:' + (HOME ? 187 : 593) + 'px;top:840px">0</p>' +
      '<p class="goal score-them" style="left:' + (HOME ? 593 : 187) + 'px;top:840px">0</p>' +
      lab('ul', HOME ? 110 : 600, 'var(--main)') + lab('tl', HOME ? 600 : 110, 'color-mix(in srgb, var(--second) 70%, var(--ground))') +
      (WON ? '<div class="score-glow" style="position:absolute;left:-100px;top:500px;width:1280px;height:1000px;border-radius:50%;background:radial-gradient(closest-side, color-mix(in srgb, var(--main) 55%, transparent), transparent);opacity:0"></div>' : '') +
      timelineMarkup() +
      (CS ? '<div class="score-cs" style="position:absolute;left:' + ((HOME ? 790 : 290) - 260) + 'px;top:672px;width:520px;display:flex;justify-content:center;opacity:0"><p class="chip" style="font-size:44px;padding:8px 30px;white-space:nowrap">Clean sheet!</p></div>' : '') +
      (HAT ? '<div class="score-hat" style="position:absolute;left:' + ((HOME ? 290 : 790) - 260) + 'px;top:672px;width:520px;display:flex;justify-content:center;opacity:0"><p class="chip" style="font-size:44px;padding:8px 30px;white-space:nowrap">' + HAT.who + ' hat-trick!</p></div>' : '') +
      '<div class="words center score-win" style="top:' + (TL2 ? 1470 : 1440) + 'px"><p class="chip"' + (WON ? ' style="font-size:72px;padding:12px 56px;box-shadow:0 0 60px color-mix(in srgb, var(--main) 70%, transparent)"' : '') + '>' + RESULT + '</p></div>' +
      (FORM.length ? '<div class="words center score-form" style="top:' + (TL2 ? 1605 : 1580) + 'px;gap:22px"><p class="eyebrow">2026-27 form guide</p>' +
        '<div style="display:flex;gap:' + (FTS < 104 ? 14 : 16) + 'px;justify-content:center">' + FORM.map((r, i) => '<div class="score-ft" style="position:relative;width:' + FTS + 'px;height:' + FTS + 'px;border-radius:' + Math.round(FTS * 0.15) + 'px;display:flex;align-items:center;justify-content:center;font-family:var(--display, var(--sans, system-ui, sans-serif));font-weight:800;font-size:' + Math.round(FTS * 0.75) + 'px;line-height:1;' +
          (r === 'W' ? 'background:var(--main);color:var(--ground)' : r === 'D' ? 'background:color-mix(in srgb, var(--second) 35%, var(--ground));color:var(--second)' : 'background:var(--second);color:var(--ground)') +
          (i === FORM.length - 1 ? ';outline:6px solid var(--second);outline-offset:6px' : '') + '">' + r + '</div>').join('') + '</div>' +
        '<p class="sub score-rec">Played ' + FORM.length + ' \u00b7 Won ' + FORM.filter((r) => r === 'W').length + (FORM.some((r) => r === 'D') ? ' \u00b7 Drawn ' + FORM.filter((r) => r === 'D').length : '') + (FORM.some((r) => r === 'L') ? ' \u00b7 Lost ' + FORM.filter((r) => r === 'L').length : '') + '</p></div>' : '') +
      (WON ? '<div class="score-conf" style="position:absolute;inset:0;overflow:hidden;pointer-events:none">' + CONF.map((p) => '<i style="position:absolute;left:0;top:0;width:' + p.w + 'px;height:' + p.h + 'px;background:' + p.c + ';border-radius:2px;opacity:0"></i>').join('') + '</div>' : '') +
      '</div>'));
    this.p = window.PITCH.build(kit, kit.stage.querySelector('.score-pitch'));
    this.p.draw(this.p.centre.concat(this.p.rest), 1);
    const q = (c) => kit.stage.querySelector('.score-' + c);
    this.names = [q('lname').style, q('rname').style];
    this.us = q('us'); this.them = q('them');
    this.ul = q('ul').style; this.ult = q('ult'); this.ulm = q('ulm'); this.tl = q('tl').style; this.tlt = q('tlt'); this.tlm = q('tlm');
    this.win = q('win').style;
    this.hat = HAT ? q('hat').style : null;
    this.cs = CS ? q('cs').style : null;
    this.gtl = q('gtl').style; this.tlfill = q('gtlfill').style; this.tph = q('gtph').style;
    this.tms = [...kit.stage.querySelectorAll('.score-gtm')].map((e) => e.style);
    this.tle = TLL.map((l, i) => q('gtl' + i)); this.tls = this.tle.map((e) => e.style);
    this.glow = WON ? q('glow').style : null;
    this.conf = WON ? [...q('conf').children].map((e) => e.style) : [];
    this.form = FORM.length ? q('form').style : null;
    this.fts = [...kit.stage.querySelectorAll('.score-ft')].map((e) => e.style);
    this.rec = FORM.length ? q('rec').style : null;
  },
  render(t) {
    this.p.cam(lerp(1, 1.015, seg(t, 0, 5.76)));
    this.names.forEach((st, i) => {
      const p = eo(seg(t, i * 0.12, i * 0.12 + 0.45));
      st.opacity = p;
      st.transform = 'translateY(' + lerp(24, 0, p) + 'px)';
    });
    let a = 0, b = 0, la = -1, lb = -1, wa = '', wb = '', ma = '', mb = '';
    TL.forEach((g, i) => {
      const tt = GT[i]; if (t < tt) return;
      if (g.us) { a += 1; la = tt; wa = g.who; ma = fmt(g.t); } else { b += 1; lb = tt; wb = g.who; mb = fmt(g.t); }
    });
    this.us.textContent = String(a); this.them.textContent = String(b);
    const gi = eo(seg(t, 0.2, 0.45));
    const pa = la >= 0 ? eob(seg(t, la, la + 0.32), 1.8) : 1, pb = lb >= 0 ? eob(seg(t, lb, lb + 0.32), 1.8) : 1;
    this.us.style.opacity = gi; this.them.style.opacity = gi;
    this.us.style.transform = 'translateY(' + lerp(-40, 0, pa) + 'px) scale(' + lerp(1.15, 1, pa) + ')';
    this.them.style.transform = 'translateY(' + lerp(-40, 0, pb) + 'px) scale(' + lerp(1.15, 1, pb) + ')';
    this.ult.textContent = wa; this.tlt.textContent = wb; this.ulm.textContent = ma; this.tlm.textContent = mb;
    this.ul.opacity = la >= 0 ? eo(seg(t, la, la + 0.12)) : 0;
    this.ul.transform = 'scale(' + (la >= 0 ? lerp(1.35, 1, pa) : 1) + ')';
    this.tl.opacity = lb >= 0 ? eo(seg(t, lb, lb + 0.12)) : 0;
    this.tl.transform = 'scale(' + (lb >= 0 ? lerp(1.2, 1, pb) : 1) + ')';
    // timeline
    this.gtl.opacity = eo(seg(t, 0.15, 0.45));
    const pm = playMin(t), px = tx(pm);
    this.tlfill.transform = 'scaleX(' + (px - TX0) / (TX1 - TX0) + ')';
    this.tph.transform = 'translateX(' + (px - TX0) + 'px)';
    this.tph.opacity = 1 - eo(seg(t, WIN - 0.1, WIN + 0.2));
    TLM.forEach((g, i) => {
      const k = eob(seg(t, GT[i], GT[i] + 0.3), 2);
      this.tms[i].opacity = eo(seg(t, GT[i], GT[i] + 0.06));
      this.tms[i].transform = 'scale(' + lerp(2.2, 1, k) + ')';
    });
    TLL.forEach((l, i) => {
      const t0 = GT[l.i0];
      this.tle[i].textContent = l.pre + l.mins.filter((m, j) => t >= GT[l.idx[j]]).join(' ');
      this.tls[i].opacity = eo(seg(t, t0 + 0.05, t0 + 0.25));
      this.tls[i].transform = 'translateY(' + lerp(-12, 0, eo(seg(t, t0 + 0.05, t0 + 0.3))) + 'px)';
    });
    if (this.cs) {
      const c0 = WIN + 0.25, k = eob(seg(t, c0, c0 + 0.4), 2.2);
      this.cs.opacity = eo(seg(t, c0, c0 + 0.1));
      this.cs.transform = 'scale(' + lerp(2.2, 1, k) + ') rotate(' + lerp(14, 4, k) + 'deg)';
    }
    if (this.hat) {
      const h0 = GT[HAT.i] + 0.12, k = eob(seg(t, h0, h0 + 0.4), 2.2);
      this.hat.opacity = eo(seg(t, h0, h0 + 0.1));
      this.hat.transform = 'scale(' + lerp(2.2, 1, k) + ') rotate(' + lerp(-14, -4, k) + 'deg)';
    }
    const w = eob(seg(t, WIN, WIN + 0.45), 1.8);
    this.win.opacity = eo(seg(t, WIN, WIN + 0.15));
    const pulse = WON && t > WIN + 0.45 ? 1 + 0.05 * Math.sin((t - WIN - 0.45) * 2 * Math.PI * 0.9) : 1;
    this.win.transform = 'scale(' + lerp(0.4, 1, w) * pulse + ')';
    if (WON) {
      const g = eo(seg(t, WIN, WIN + 0.3)) * (1 - 0.55 * eo(seg(t, WIN + 0.3, WIN + 1.4)));
      this.glow.opacity = g;
      this.glow.transform = 'scale(' + lerp(0.6, 1.1, eo(seg(t, WIN, WIN + 1.2))) + ')';
      CONF.forEach((p, i) => {
        const st = this.conf[i], u = t - WIN - p.d;
        if (u <= 0) { st.opacity = 0; return; }
        const x = 540 + (p.x - 540) * 0.15 + p.vx * u, y = 1290 + p.vy * u + 1100 * u * u;
        st.opacity = u < 0.08 ? u / 0.08 : Math.max(0, 1 - Math.max(0, u - 1.8) / 0.6);
        st.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (p.rot + p.vr * u) + 'deg) scaleX(' + Math.cos(u * 9 + i) + ')';
      });
    }
    if (this.form) {
      const f = eo(seg(t, FORM_T, FORM_T + 0.4));
      this.form.opacity = f;
      this.form.transform = 'translateY(' + lerp(30, 0, f) + 'px)';
      this.fts.forEach((st, i) => {
        const last = i === this.fts.length - 1;
        const t0 = FORM_T + 0.1 + i * Math.min(0.1, 0.9 / this.fts.length) + (last ? 0.35 : 0);
        const k = eob(seg(t, t0, t0 + 0.3), last ? 2.2 : 1.6);
        st.opacity = eo(seg(t, t0, t0 + 0.08));
        st.transform = 'scale(' + lerp(last ? 2.4 : 1.6, 1, k) + ') rotate(' + lerp(last ? -14 : -6, 0, k) + 'deg)';
      });
      this.rec.opacity = eo(seg(t, FORM_T + 1.3, FORM_T + 1.6));
    }
  },
});
