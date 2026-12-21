kit.score(function (S, T) {
const P = window.PLAN, R = window.RES, ids = Object.keys(T);
S.tempo(125);
// a different key and loop each week, so no two weeks sound the same
const K = [0, 3, -2, 5, -4][P.week % 5], LOOP = [['G', 'D', 'Em', 'C'], ['Em', 'C', 'G', 'D'], ['G', 'Em', 'C', 'D'], ['G', 'C', 'Em', 'D']][P.week % 4], STAB = ['pluck', 'rhodes', 'mute'][P.week % 3];
const CH = { G: [55, 59, 62, 67], C: [55, 60, 64, 67], D: [57, 62, 66, 69], Em: [55, 59, 64, 67] }, RT = { G: 31, C: 36, D: 38, Em: 40 };
const beatOf = (id) => Math.round((T[id] - T.match) / P.beat), total = beatOf('outro') + 10, F = P.whistle, SL = P.slam;
S.scene(T.match, (n) => {
  const hit = (b, pat, ins, v) => [...pat].forEach((c, s) => c !== '.' && n('drums', b + s / 4, 0.25, null, 0.68 * v * (c === 'X' ? 1 : 0.65), ins));
  const run = (from, to, mode) => {
    for (let b = from, i = 0; b < to; b += 4, i++) {
      const len = Math.min(4, to - b), c = mode === 'end' ? 'G' : LOOP[i % 4], ch = CH[c].map((x) => x + K), rt = RT[c] + K, on = (s) => s < len;
      n('pad', b, len, ch.slice(0, 3), mode === 'big' ? 0.4 : 0.3, 'supersaw');
      if (mode !== 'open') (mode === 'soft' ? [0, 1.5] : [0, 0.75, 1.5, 2.75]).filter(on).forEach((s) => n('keys', b + s, 0.4, ch, 0.48, STAB));
      if (mode === 'soft') { n('keys', b, len, [rt + 12, ...ch], 0.4, 'piano'); n('bass', b, len, rt, 0.45, 'synbass'); hit(b, 'X...............'.slice(0, len * 4), 'punch', 0.8); hit(b, '..x...x...x...x.'.slice(0, len * 4), 'hat', 0.25); continue; }
      if (mode === 'open') { hit(b, 'X.......X.......'.slice(0, len * 4), 'punch', 0.6); hit(b, 'x.x.x.x.x.x.x.x.'.slice(0, len * 4), 'hat', 0.22); continue; }
      [0, 0.75, 1.5, 2, 2.75, 3.5].filter(on).forEach((s, j) => n('bass', b + s, 0.4, rt + (j === 3 ? 12 : 0), 0.62, 'synbass'));
      hit(b, 'X...X...X...X...'.slice(0, len * 4), 'punch', 0.95); hit(b, '....X.......X...'.slice(0, len * 4), 'smack', 0.8); hit(b, '..x...x...x...x.'.slice(0, len * 4), mode === 'big' ? 'open' : 'hat', 0.36);
    }
  };
  run(0, 4, 'open'); run(4, F, 'run'); run(F, SL - 4, 'soft'); run(SL - 4, SL, 'soft'); hit(SL - 2, 'x.x.xxxx', 'snare', 0.42);
  run(SL, total - 4, 'big'); n('pad', total - 4, 3, CH.G.slice(0, 3).map((x) => x + K), 0.4, 'supersaw'); n('keys', total - 4, 3, [43, ...CH.G].map((x) => x + K), 0.6, 'piano'); n('bass', total - 4, 3, 31 + K, 0.6, 'synbass'); n('drums', total - 4, 1, null, 0.7, 'punch');
  // the tune is the match: every Pumas goal rings higher than the last, theirs drop
  let up = 0; const chordAt = (b) => CH[LOOP[Math.floor((b - 4) / 4) % 4]];
  P.goals.forEach((g) => { const c = chordAt(g.beat); if (g.us) { const top = c[(up++ + 1) % 4] + 12 + (up > 3 ? 12 : 0) + K; n('lead', g.beat, 1.5, top, 0.6, 'pluck'); n('lead', g.beat, 1.5, top - 12, 0.42, 'brass'); n('drums', g.beat, 2, null, 0.5, 'crash'); n('fx', g.beat, 1, null, 0.8, 'impact'); } else { n('lead', g.beat, 0.5, c[1] + K, 0.45, 'horn'); n('lead', g.beat + 0.75, 0.9, c[0] + K, 0.45, 'horn'); n('fx', g.beat, 1, null, 1, 'thump'); } });
  [[SL, 74], [SL + 2, 79], [SL + 4, 83]].forEach(([b, m]) => n('lead', b, 1.7, m + K, 0.42, 'brass'));
  n('fx', 1, 0.5, null, 0.7, 'thump'); n('fx', F, 2.4, null, 0.4, 'swell'); n('fx', SL, 3, null, 0.8, 'boom'); n('drums', SL, 3, null, 0.7, 'crash'); n('fx', SL + 1, 1, null, 0.8, 'impact');
  ids.slice(1).forEach((id) => n('drums', beatOf(id), 2, null, 0.4, 'crash')); ids.filter((i) => /^(award|keeper)/.test(i)).forEach((id) => { n('fx', beatOf(id) + 2, 1, null, 0.45, 'whoosh'); const q = beatOf(id) + 3; n('fx', q, 1, CH[LOOP[Math.floor((q - SL) / 4) % 4]][3] + 12 + K, 0.4, 'shimmer'); });
  n('air', 0, F, null, 0.16, 'crowd'); if (R.us >= R.them) n('air', SL, 8, null, 0.3, 'crowd');
});
S.master({ fadeOut: 0.8, loudness: -14, pump: 7 });
});
