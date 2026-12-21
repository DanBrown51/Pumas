"""One command from the tracker to a finished full-time film.
usage: python3 full_time.py <trackerdir> <outdir> [--match <id>] [--assets ids.json]   (ids.json: {picture name: its new id in this film}, from copy_asset; at most 10 a call)
Writes <outdir>/docs/*.json (film store documents) and <outdir>/film/ (for preview.py). Prints the plan and any warnings."""
import json, glob, os, sys, shutil, subprocess, tempfile, datetime, collections
HERE = os.path.dirname(os.path.abspath(__file__)); RV = os.path.dirname(HERE); OLD = RV + '/src-latest/'; REPO = os.path.dirname(os.path.dirname(RV))
root, out = sys.argv[1:3]; opt = dict(zip(sys.argv[3::2], sys.argv[4::2]))
load = lambda p: (lambda j: dict(j.get('data', j), id=j.get('id') or j.get('data', {}).get('id') or os.path.basename(p)[:-5]))(json.load(open(p)))
ms = sorted([m for m in map(load, glob.glob(root + '/matches/*.json')) if not m.get('test')], key=lambda m: (m['date'], m.get('createdAt', 0)))
if '--match' in opt: ms = ms[:next(i for i, m in enumerate(ms) if m['id'] == opt['--match']) + 1]
m = ms[-1]; warn = []
tmp = tempfile.mkdtemp(); os.makedirs(tmp + '/matches'); shutil.copytree(root + '/events', tmp + '/events')
for x in ms: json.dump(x, open(f"{tmp}/matches/{x['id']}.json", 'w'))
run = lambda *a: subprocess.run([sys.executable, *a], check=True, capture_output=True, text=True).stdout
run(RV + '/build_data.py', tmp, tmp + '/res.js'); res = json.loads(open(tmp + '/res.js').read().split(' = ', 1)[1].rstrip(';\n'))
ev = [e for e in map(load, glob.glob(root + '/events/*.json')) if e.get('match') == m['id']]
c = m.get('clock') or {}; half = m.get('halfLen') or 25; span = lambda a, b: round((c[b] - c[a]) / 60000, 2) if c.get(a) and c.get(b) and c[b] > c[a] else half + 1
len1, len2 = (min(half + 12, max(half * 0.6, span(*k))) for k in (('h1Start', 'h1End'), ('h2Start', 'h2End')))
MA = {'len1': len1, 'len2': len2, 'half': half, 'w': sum(e['stat'] == 'w' for e in ev)}
if len(m.get('terr') or []) >= 10 and all(c.get(k) for k in ('h1Start', 'h1End', 'h2Start', 'h2End')):
    MA['terr'] = json.loads(run(RV + '/build_terr.py', tmp, m['id']).split(' = ', 1)[1].rstrip(';\n'))
# ---- the plan: when everything happens, in beats of 0.48s
GAP = 3; end = len1 + GAP + len2; goals = []; a = b = 0; trailed = False; per = collections.Counter()
known = [g for g in res['timeline'] if g['t']]
for i, g in enumerate(res['timeline']):
    t = g['t']
    if t:
        two = (t.get('half') or (2 if t['min'] > half else 1)) == 2; u = t['min'] - (half if two else 0) + (t.get('add') or 0) - 0.5
        u = (len1 + GAP + min(u, len2 - 0.3)) if two else min(u, len1 - 0.3)
    else:
        u = end * (i + 1) / (len(res['timeline']) + 1); warn.append(f"goal {i + 1} ({g['who']}) has no minute: spaced evenly, no minute shown")
    tag = ''
    if g['us']:
        a += 1; per[g['who']] += 1
        tag = 'Hat-trick!' if per[g['who']] == 3 else 'Level!' if a == b else 'In front!' if a == b + 1 and trailed else 'Pulled one back' if a < b else ''
    else: b += 1
    trailed |= b > a
    goals.append({'us': g['us'], 'who': g['who'], 't': t, 'u': round(u, 2), 'tag': tag})
goals.sort(key=lambda g: g['u'])
stops = sorted([(g['u'], 'goal', g) for g in goals] + [(len1, 'ht', None)], key=lambda s: s[0])
need = 2 * len(stops) + 4; n = max(16, -(-need // 4) * 4); at = []
for i, (u, k, g) in enumerate(stops): at.append(max(4 + round(u / end * n), (at[-1] + 2) if at else 5))
lim = 4 + n - 2
for i in range(len(at) - 1, -1, -1): at[i] = min(at[i], lim); lim = at[i] - 2
keys = [[4, 0]]
for (u, k, g), bt in zip(stops, at):
    keys.append([bt, round(u, 2)])
    if k == 'ht': keys.append([bt + 1.2, round(u, 2)])
    else: g['beat'] = bt
keys.append([4 + n, end]); F = 4 + n; SL = F + 8
stamps = (['Clean sheet!'] if res['them'] == 0 else []) + [f'{p} hat-trick' if k == 3 else f'{p} · {k} goals' for p, k in per.items() if k >= 3]
for p in per:
    if per[p] > 3: warn.append(f'{p} scored {per[p]}')
pk = lambda us: sum(g['us'] == us and g['u'] <= len1 for g in goals)
PLAN = {'beat': 0.48, 'keys': keys, 'goals': goals, 'whistle': F, 'slam': SL, 'ht': [pk(True), pk(False)], 'stamps': stamps, 'week': len(ms)}
# ---- scenes
mods = {f: open(OLD + f).read() for f in ('base.css', 'scene-keeper.js', 'scene-shots.js', 'scene-outro.js')}
mods['base.css'] += "\n.ground { background:radial-gradient(95% 60% at 50% 42%, color-mix(in srgb, var(--main) 26%, var(--ground)), var(--ground)) }\n"
for f in ('scene-match.js', 'scene-stats.js', 'score.js'): mods[f] = open(HERE + '/' + f).read()
extra = ''; result = f"{res['us']}-{res['them']} v {res['opp']}"
sc = [('match', 'The match', round((SL + 8) * 0.48, 2), f"The ball runs from kick-off to full time as the score unfolds to {result}, then the whole match at a glance and full time.")]
if sum(e.get('x') is not None for e in ev) >= 5:
    extra = run(RV + '/build_shots.py', tmp, m['id']); sc.append(('shots', 'Shots and saves', 4.8, 'Where the shots came from, both ways.'))
if any(sum(p[k] for k in 'aws') for p in res['game'].values()): sc.append(('stats', 'Match stats', 4.8, 'Team totals, with the players who led them.'))
A = res['awards']; aw = []
for k, l in (('mgr', 'Manager’s player'), ('par', 'Parents’ player')):
    if not A.get(k): warn.append(f'no {l} chosen in the tracker: card left out'); continue
    h = next((x for x in aw if x[0] == A[k]), None)
    if h: h[1] = 'Manager’s & Parents’ player'
    else: aw.append([A[k], l])
clean = res['them'] == 0
for i, (p, l) in enumerate(aw):
    if clean and p == 'Zac': l += ' · clean sheet'; clean = False
    mods[f'scene-award{i + 1}.js'] = f"kit.scene('award{i + 1}', window.CARD.make({json.dumps({'idx': i, 'name': p, 'label': l}, ensure_ascii=False)}));\n"; sc.append((f'award{i + 1}', l, 3.84, f'{l}: {p}.'))
if clean and 'Zac' not in (m.get('missing') or []): sc.append(('keeper', 'Clean sheet', 3.84, 'Zac kept a clean sheet.'))
sc.append(('outro', 'Let’s go', 5.0, 'Let’s go Pumas.'))
ids = [s[0] for s in sc]; mods = {k: v for k, v in mods.items() if not k.startswith('scene-') or k[6:-3] in ids}
J = lambda o: json.dumps(o, ensure_ascii=False)
shared = open(OLD + 'shared.js').read().split('\n', 1)[1].replace("window.CARD = {\n  N: 10,", "window.CARD = {\n  N: 0,")
mods['shared.js'] = f'window.RES = {J(res)};\nwindow.MATCH = {J(MA)};\nwindow.PLAN = {J(PLAN)};\n{extra}{shared}'
S = json.load(open(OLD + 'scenes.json')); S['look'] = 'The match as one move: the ball runs from kick-off to full time under floodlights, then gold cards for the players of the match'
S['scenes'] = [dict(zip(('id', 'name', 'dur', 'desc'), s)) for s in sc]; mods['scenes.json'] = J(S)
title = f"Pumas {res['us']}–{res['them']} {res['opp']}"
shutil.rmtree(out, ignore_errors=True); [os.makedirs(f'{out}/{d}') for d in ('docs', 'film/modules', 'film/assets')]
for f, t in mods.items():
    json.dump({'kind': f.split('.')[-1], 'text': t}, open(f'{out}/docs/modules__{f}.json', 'w'), ensure_ascii=False)
    open(f'{out}/film/modules/{f}', 'w').write(t.replace('font-family:var(--display, ', "font-family:Barlow Condensed, var(--display, "))
json.dump({'v': 1, 'title': title, 'updatedAt': datetime.datetime.now(datetime.timezone.utc).isoformat()}, open(out + '/docs/film__meta.json', 'w'))
json.dump({'code': 'window.CUT = kit.scenes();'}, open(out + '/docs/film__script.json', 'w'))
used = {g['who'] for g in goals if g['us']} | {p for p, _ in aw} | {'Zac'} | {p for p, v in res['game'].items() if v['g'] or v['a'] or v['s']}
used |= set(sorted([p for p, v in res['game'].items() if v['w']], key=lambda p: -res['game'][p]['w'])[:3])
names = ['cut_' + p.lower() for p in sorted(used)] + ['ucfront', 'ucback']; ref = json.load(open(opt['--assets'])) if '--assets' in opt else {}
for a in names:
    src = next((p for p in (f'{REPO}/img/{a}.webp', f'{HERE}/assets/{a}.webp') if os.path.exists(p)), None)
    if src: shutil.copy(src, f'{out}/film/assets/{a}.webp')
    else: warn.append('no local picture for ' + a)
    if a in ref: json.dump(dict(ref='/_blob/' + ref[a], mime='image/webp', w=720 if a[:2] == 'uc' else 600, h=1040 if a[:2] == 'uc' else 640), open(f'{out}/docs/assets__{a}.webp.json', 'w'))
print(title, '|', res['date'], '|', round(sum(s[2] for s in sc), 1), 's |', ' > '.join(ids)); print('goals', [(g['who'] if g['us'] else 'them', g['t'] and g['t']['min'], g['beat'], g['tag']) for g in goals], 'HT', PLAN['ht'], 'stamps', stamps); src_ids = json.load(open(HERE + '/asset_sources.json')); print('copy_asset from', src_ids['film'], 'ids', json.dumps({a: src_ids['ids'].get(a) for a in names}))
for w in warn: print('CHECK:', w)
