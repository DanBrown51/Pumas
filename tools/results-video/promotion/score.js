kit.score(function (S, T) {
  S.tempo(125, { t0: 0 });
  // promoted: puma draws, a snare roll builds, PROMOTED! slams down and the confetti groove kicks in
  const pr = T.promoted;
  S.fx('whoosh', pr + 0.1, { dur: 0.9, vel: 36 });
  for (let i = 0; i < 16; i++) S.drum('snare', { t: pr + 0.3 + i * 0.053, vel: 36 + i * 4 });
  const st = pr + 1.15;
  S.drum('kick', { t: st, vel: 112 }); S.drum('crash', { t: st, vel: 104 }); S.drum('clap', { t: st, vel: 96 });
  S.fx('thud', st, { vel: 96 }); S.fx('sparkle', st + 0.08, { vel: 60 }); S.fx('sparkle', st + 0.9, { vel: 44 });
  S.drums({ kick: 'x.x.x.x.x.x.', clap: '..x...x...x.', openhat: '.x.x.x.x.x.x' }, { from: 3, step: 0.5, repeat: 1, vel: 82 });
  S.fx('pop', pr + 1.85, { vel: 50, pitch: 1.2 });
  S.drums({ snare: 'xxxx' }, { from: 8.5, step: 0.125, repeat: 1, vel: 70 });

  // the record: tiles, goal totals, then every result popping in
  const rc = T.record;
  S.drum('crash', { t: rc, vel: 80 }); S.drum('kick', { t: rc, vel: 96 });
  S.drums({ kick: 'x.x.x.x.x.', hat: '.x.x.x.x.x' }, { from: 9, repeat: 1, vel: 66 });
  S.drums({ hat: 'xoxoxoxoxoxoxoxoxoxoxoxo' }, { from: 13, step: 0.25, repeat: 1, vel: 32 });
  [0, 1, 2, 3].forEach((i) => S.fx('pop', rc + 0.32 + i * 0.12, { vel: 52, pitch: 0.9 + i * 0.08 }));
  [0, 1, 2].forEach((i) => { S.fx('thud', rc + 1.27 + i * 0.15, { vel: 66 }); S.drum('tom', { t: rc + 1.27 + i * 0.15, vel: 56 + i * 6 }); });
  window.SEASON.form.forEach((r, i) => {
    const t = rc + 2.22 + i * 0.1;
    if (r === 'W') { S.drum('kick', { t, vel: 70 + i * 2 }); S.fx('pop', t, { vel: 46, pitch: 1.0 + i * 0.03 }); }
    else S.drum('tom', { t, vel: 74 });
  });
  S.drum('crash', { t: rc + 3.4, vel: 66 }); S.fx('whoosh', rc + 3.55, { dur: 0.5, vel: 34 });
  S.drums({ snare: 'xxxx' }, { from: 18.5, step: 0.125, repeat: 1, vel: 72 });

  // season leaders: a hit for each card, then the awards line
  const ld = T.leaders;
  S.drums({ kick: 'x.x.x.x.x.x', clap: '..x...x...x' }, { from: 19, repeat: 1, vel: 72 });
  S.drums({ openhat: '.x.x.x.x.x.x.x.x.x.x.x' }, { from: 19, step: 0.5, repeat: 1, vel: 40 });
  [0, 1, 2, 3].forEach((i) => {
    const t = ld + 0.35 + i * 0.84;
    S.fx('whoosh', t - 0.08, { dur: 0.3, vel: 40, pitch: 1.3 });
    S.drum('kick', { t, vel: 104 }); S.drum('crash', { t, vel: 70 + i * 6 });
    S.fx('pop', t + 0.75, { vel: 54, pitch: 1.1 + i * 0.06 });
  });
  S.fx('thud', ld + 3.95, { vel: 80 }); S.drum('clap', { t: ld + 3.95, vel: 90 }); S.fx('sparkle', ld + 4.0, { vel: 46 });
  S.drums({ snare: 'xxxxxxxxxxxxxxxx' }, { from: 28, step: 0.125, repeat: 1, vel: 74 });
  S.drums({ tom: 'x.x.xxxx' }, { from: 29, step: 0.125, repeat: 1, vel: 84 });

  const p = T.outro;
  S.drum('kick', { t: p, vel: 100 });
  S.drum('crash', { t: p, vel: 86 });
  S.drum('tom', { t: p, vel: 92 });
  S.fx('whoosh', p + 0.05, { dur: 1.0, vel: 30 });
  [0.48, 0.96, 1.44].forEach((d) => { S.drum('kick', { t: p + d, vel: 74 }); S.drum('tom', { t: p + d + 0.24, vel: 60 }); });
  [1.5, 1.6, 1.68, 1.75, 1.81, 1.86, 1.9, 1.94, 1.97].forEach((d, i) => S.drum('snare', { t: p + d, vel: 52 + i * 6 }));
  const call = p + 2.0;
  S.drum('crash', { t: call, vel: 100 });
  S.drum('tom', { t: call, vel: 100 });
  [0, 0.48, 0.96, 1.44].forEach((d) => S.drum('kick', { t: call + d, vel: 104 }));
  [0.48, 1.44].forEach((d) => { S.drum('clap', { t: call + d, vel: 92 }); S.drum('snare', { t: call + d, vel: 84 }); });
  [0.24, 0.72, 1.2, 1.68].forEach((d) => S.drum('openhat', { t: call + d, vel: 68 }));
  [0.96, 1.08, 1.2].forEach((d, i) => S.drum('tom', { t: call + d, vel: 80 + i * 6 }));
  [1.68, 1.76, 1.84, 1.9].forEach((d, i) => S.drum('snare', { t: call + d, vel: 70 + i * 8 }));
  const slash = p + 4.0;
  S.fx('revswell', slash, { dur: 0.6, vel: 50 });
  [0.6, 0.15, -0.35].forEach((pan, i) => S.fx('whoosh', slash + i * 0.06, { dur: 0.22, vel: 100, pitch: 1.6, pan }));
  S.fx('thud', slash + 0.3, { vel: 100 });
  S.drum('tom', { t: slash + 0.3, vel: 100 });
  S.drum('kick', { t: slash + 0.3, vel: 104 });
  S.fx('whoosh', slash + 0.32, { dur: 0.5, vel: 70, pitch: 0.6 });
  S.master({ gain: -6, fadeOut: 0.5 });
});
