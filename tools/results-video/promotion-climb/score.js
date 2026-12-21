kit.score(function (S, T) {
S.tempo(120);
const at = T.climb;
S.scene(at, (n) => {
  const CH = { G: [55, 59, 62, 67], C: [55, 60, 64, 67], D: [57, 62, 66, 69], Em: [55, 59, 64, 67] }, RT = { G: 31, C: 36, D: 38, Em: 40 };
  const SONG = ['G', 'C', 'D', 'C', 'G', 'C', 'D', 'C', 'Em', 'D', 'G', 'C', 'D', 'G'];
  const hit = (b, pat, ins, v) => [...pat].forEach((c, s) => c !== '.' && n('drums', b + s / 4, 0.25, null, 0.68 * v * (c === 'X' ? 1 : 0.65), ins));
  SONG.forEach((c, bar) => {
    const b = bar * 4, ch = CH[c], root = RT[c], last = bar === 13, slip = bar === 5 || bar === 8, peak = bar >= 10 && !last;
    const drop = bar === 4, lift = bar === 9;
    if (last) { n('pad', b, 2, ch.slice(0, 3), 0.4, 'supersaw'); n('keys', b, 2, [43, ...ch], 0.6, 'piano'); n('bass', b, 2, 31, 0.6, 'synbass'); n('drums', b, 1, null, 0.8, 'punch'); n('drums', b, 2, null, 0.5, 'crash'); return; }
    // held chords: warm and closed at first, opening on the last leap and at the summit
    n('pad', b, 4, ch.slice(0, 3), peak ? 0.42 : 0.3, 'supersaw');
    // stabs
    if (bar > 0 && !drop) (slip ? [0, 0.75, 1.5] : peak ? [0, 0.75, 1.5, 2.5, 3.25] : [0, 0.75, 1.5, 2.75]).forEach((s) => n('keys', b + (slip && bar === 5 ? s : s), 0.4, ch, peak ? 0.6 : 0.46, 'pluck'));
    if (drop) { n('keys', b, 4, [43, ...ch], 0.5, 'piano'); n('bass', b, 3.5, root, 0.5, 'synbass'); }
    // bass and beat
    if (bar > 0 && !drop && !lift) (slip ? [0, 0.75, 1.5] : [0, 0.75, 1.5, 2, 2.75, 3.5]).forEach((s, i) => n('bass', b + s, 0.4, root + (i === 3 ? 12 : 0), 0.62, 'synbass'));
    if (bar === 0) { hit(b, 'X...x...', 'punch', 0.6); hit(b + 2, 'X.......', 'punch', 0.7); hit(b, 'x.x.x.x.x.x.x.x.', 'hat', 0.2); }
    else if (slip) { hit(b, 'X...X...', 'punch', 0.85); hit(b, '....X...', 'smack', 0.7); }
    else if (drop) { hit(b, 'X...............', 'punch', 0.9); hit(b, '............xxXX', 'snare', 0.4); }
    else if (lift) { hit(b, 'x.x.x.x.xxxxxxxx', 'snare', 0.42); hit(b, 'X...X...X...X...', 'punch', 0.7); }
    else { hit(b, 'X...X...X...X...', 'punch', 0.95); hit(b, '....X.......X...', 'smack', 0.8); hit(b, '..x...x...x...x.', peak ? 'open' : 'hat', peak ? 0.34 : 0.4); if (bar > 5 || peak) hit(b, 'x.x.x.x.x.x.x.x.', 'shaker', 0.25); }
  });
  hitRoll();
  function hitRoll() { for (let i = 0; i < 8; i++) n('drums', 34 + i / 4, 0.25, null, 0.2 + i * 0.02, 'snare'); }
  n('pad', 0, 0.05, null, 0.25, 'filter'); n('pad', 34, 5.9, null, 1, 'filter');
  // the climb: one rising note a game, falling back on the two defeats, home at the top
  [[4, 64], [6, 67], [8, 69], [10, 74], [12, 76], [14, 79], [16, 83], [26, 74], [28, 76], [30, 79]].forEach(([b, m]) => { n('lead', b, 1.5, m, 0.62, 'pluck'); n('lead', b, 1.5, m - 12, 0.4, 'horn'); });
  [[22, 79], [22.75, 76], [23.5, 72], [32, 79], [32.75, 76], [33.5, 71]].forEach(([b, m]) => n('lead', b, 0.7, m, 0.5, 'pluck'));
  [[40, 74], [42, 79], [44, 76], [46, 79], [48, 78], [50, 81], [52, 79]].forEach(([b, m]) => { n('lead', b, b === 52 ? 2 : 1.8, m, 0.5, 'brass'); n('lead', b, 1.8, m, 0.4, 'pluck'); });
  // effects: only the ball, the two slips and the summit
  n('fx', 1, 0.5, null, 0.4, 'thump'); [22, 32].forEach((b) => n('fx', b, 1, null, 0.95, 'thump'));
  n('fx', 16, 2, null, 0.35, 'swell'); n('fx', 35, 5, null, 0.5, 'riser');
  n('fx', 40, 3, null, 0.8, 'boom'); n('drums', 40, 3, null, 0.8, 'crash'); n('drums', 16, 3, null, 0.5, 'crash');
  n('air', 40, 14, null, 0.32, 'crowd');
});
S.master({ fadeOut: 1, loudness: -14, pump: 7 });
});
