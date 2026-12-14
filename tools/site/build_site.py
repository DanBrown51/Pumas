"""Update the Pumas site (index.html) with the current season from a tracker export.
usage: python3 build_site.py <tracker export dir> <index.html in> <index.html out>"""
import json, glob, re, sys, datetime, collections
src, fin, fout = sys.argv[1:4]
SEASON = '2026/27'
L = lambda p: (lambda j: j.get('data', j))(json.load(open(p)))
matches = sorted([m for m in (L(p) for p in glob.glob(src + '/matches/*.json')) if not m.get('test')], key=lambda m: (m['date'], m.get('createdAt', 0)))
events = [e for e in (L(p) for p in glob.glob(src + '/events/*.json')) if e.get('match') in {m['id'] for m in matches}]
PL = ['Eryk', 'Fletcher', 'George', 'Hudson', 'Joshua', 'Kyan', 'Luke', 'Noah', 'Oscar', 'Zac']
def dlabel(d): x = datetime.date.fromisoformat(d); return '%d %s %d' % (x.day, x.strftime('%b'), x.year)
live = lambda m: (m.get('clock') or {}).get('phase') not in (None, 'pre', 'ft')

def terr(m, ev):
    """Territory from the tracker's attack/defence switches: share of time in their half, per half and per 3-minute spell."""
    c = m.get('clock') or {}; t = sorted(m.get('terr') or [], key=lambda x: x['at'])
    if not all(c.get(k) for k in ('h1Start', 'h1End', 'h2Start', 'h2End')): return None
    inside = [x for x in t if c['h1Start'] - 60000 <= x['at'] <= c['h2End']]
    if len(inside) < 10: return None
    def segs(a, b):
        out = []; z = None; pt = a
        for x in t:
            if x['at'] <= a: z = x['z']
        for x in t:
            if x['at'] <= a: continue
            if x['at'] >= b: break
            if z: out.append((round((pt - a) / 60000, 2), round((x['at'] - a) / 60000, 2), z))
            z = x['z']; pt = x['at']
        if z: out.append((round((pt - a) / 60000, 2), round((b - a) / 60000, 2), z))
        return out
    S1, S2 = segs(c['h1Start'], c['h1End']), segs(c['h2Start'], c['h2End'])
    L1, L2 = round((c['h1End'] - c['h1Start']) / 60000, 2), round((c['h2End'] - c['h2Start']) / 60000, 2)
    sh = lambda S, k: sum(e - s for s, e, z in S if z == k)
    def spells(S, L):
        r = []
        for i, a in enumerate(range(0, 25, 3)):  # 3-minute spells; the last (24') runs to the end of the half, added time included
            b = L if i == 8 else a + 3
            r.append(round(100 * sum(max(0, min(e, b) - max(s, a)) for s, e, z in S if z == 'a') / max(0.01, b - a)))
        return r
    a1, d1, a2, d2 = sh(S1, 'a'), sh(S1, 'd'), sh(S2, 'a'), sh(S2, 'd')
    if a1 + d1 + a2 + d2 <= 0: return None
    return {'pct': round(100 * (a1 + a2) / (a1 + a2 + d1 + d2)), 'h1': round(100 * a1 / max(0.01, a1 + d1)), 'h2': round(100 * a2 / max(0.01, a2 + d2)),
            'bl': spells(S1, L1) + spells(S2, L2),
            'wa': sum(1 for e in ev if e['stat'] == 'w' and e.get('zone') == 'a'), 'wd': sum(1 for e in ev if e['stat'] == 'w' and e.get('zone') == 'd')}
MD, SD, AD, LSm = [], {}, [], []
tot = {p: dict(apps=0, g=0, a=0, w=0, s=0, mgr=0, par=0, sh=0, ot=0) for p in PL}
for m in matches:
    if live(m): continue
    ev = sorted([e for e in events if e['match'] == m['id']], key=lambda e: e['at'])
    us = sum(1 for e in ev if e['stat'] == 'g'); them = m.get('against', 0)
    r = 'W' if us > them else 'D' if us == them else 'L'
    d = dlabel(m['date'])
    MD.append({'s': SEASON, 'd': d, 'op': m['opp'], 'v': 'A' if m.get('venue') == 'Away' else 'H', 'r': r, 'p': us, 'o': them})
    c = collections.Counter(e['player'] for e in ev if e['stat'] == 'g')
    SD[d] = [{'n': n, 'g': g} for n, g in c.items()]
    if m.get('mgr') or m.get('par'): AD.append({'s': SEASON, 'd': d, 'm': m.get('mgr') or 'No one', 'p': m.get('par') or 'No one'})
    miss = set(m.get('missing') or [])
    for p in PL:
        if p not in miss: tot[p]['apps'] += 1
    for e in ev:
        if e['player'] in tot and e['stat'] in 'gaws': tot[e['player']][e['stat']] += 1
        if e['player'] in tot and e['stat'] in ('g', 'son', 'soff'): tot[e['player']]['sh'] += 1
        if e['player'] in tot and e['stat'] in ('g', 'son'): tot[e['player']]['ot'] += 1
    for k in ('mgr', 'par'):
        if m.get(k) in tot: tot[m[k]][k] += 1
    st = {}
    for e in ev:
        if e['player'] in tot and e['stat'] in 'gaws':
            st.setdefault(e['player'], [0, 0, 0, 0])['gaws'.index(e['stat'])] += 1
    def fm(v):
        if v is None: return None
        if isinstance(v, (int, float)): return str(int(v))
        return str(v['min']) + ('+' + str(v['add']) if v.get('add') else '')
    am = list(m.get('againstMins') or [])
    ag = [fm(am[i]) if i < len(am) else None for i in range(them)]
    goals = [{'n': e['player'], 'min': (str(e['min']) + ('+' + str(e['add']) if e.get('add') else '')) if e.get('min') is not None else None} for e in ev if e['stat'] == 'g']
    # every assist belongs to a goal; a goal may have none. Pair each assist with the goal it set up:
    # first a goal in the same half within 2 minutes, else the nearest goal by tap order (always a different player)
    gidx = [i for i, e in enumerate(ev) if e['stat'] == 'g']
    left = []
    for i, e in enumerate(ev):
        if e['stat'] != 'a': continue
        cand = [k for k, gi in enumerate(gidx) if 'ast' not in goals[k] and ev[gi]['player'] != e['player'] and e.get('min') is not None
                and ev[gi].get('min') is not None and (ev[gi].get('half') or 1) == (e.get('half') or 1) and abs(ev[gi]['min'] - e['min']) <= 2]
        if cand: goals[min(cand, key=lambda k: abs(gidx[k] - i))]['ast'] = e['player']
        else: left.append(i)
    for i in left:
        cand = [k for k, gi in enumerate(gidx) if 'ast' not in goals[k] and ev[gi]['player'] != ev[i]['player']]
        if cand: goals[min(cand, key=lambda k: abs(gidx[k] - i))]['ast'] = ev[i]['player']
    LSm.append({'d': d, 'op': m['opp'], 'v': 'A' if m.get('venue') == 'Away' else 'H', 'r': r, 'p': us, 'o': them, 'goals': goals, 'mgr': m.get('mgr') or '', 'par': m.get('par') or ''})
    LSm[-1]['st'] = st
    LSm[-1]['ag'] = ag
    LSm[-1]['miss'] = sorted(miss)
    LSm[-1]['tr'] = any(e['stat'] in 'aws' for e in ev)
    # timed taps for the momentum chart and involvement strip: [player index, stat, half, minute, added]
    LSm[-1]['tl'] = [[PL.index(e['player']), e['stat'], e.get('half') or 1, e['min'], e.get('add') or 0] for e in ev if e.get('min') is not None and e['player'] in PL and e['stat'] in ('g', 'a', 'w', 's')]
    LSm[-1]['agt'] = [[a.get('half') or 1, a['min'], a.get('add') or 0] for a in am if isinstance(a, dict)]
    # shot map: goals + shots on/off target (with spots where marked), and where saved shots came from
    shots = [e for e in ev if e['stat'] in ('g', 'son', 'soff')]
    if any(e['stat'] != 'g' or e.get('x') is not None for e in shots):
        LSm[-1]['shots'] = {'n': len(shots), 'ot': sum(1 for e in shots if e['stat'] != 'soff'), 'xg': round(sum(e.get('xg') or 0 for e in shots), 2),
                            'pts': [[e['x'], e['y'], {'g': 'g', 'son': 'on', 'soff': 'off'}[e['stat']]] for e in shots if e.get('x') is not None]}
    sv = [[e['x'], e['y']] for e in ev if e['stat'] == 's' and e.get('x') is not None]
    if sv: LSm[-1]['sv'] = sv
    axy = [[a['x'], a['y']] for a in (m.get('againstXY') or [])[:them] if isinstance(a, dict) and a.get('x') is not None]
    if axy: LSm[-1]['axy'] = axy
    tz = terr(m, ev)
    if tz: LSm[-1]['terr'] = tz
first_tracked = next((dlabel(m['date']) for m in matches if any(e['match'] == m['id'] and e['stat'] in 'aws' for e in events)), None)
LS = {'season': SEASON, 'updated': datetime.date.today().isoformat(), 'tracked': first_tracked, 'matches': LSm, 'players': tot}

html = open(fin).read()
def block(i): m = re.search(r'(<script id="' + i + r'" type="application/json">\n?)(.*?)(\n?</script>)', html, re.S); return m
def setblock(i, val):
    global html
    m = block(i)
    if m: html = html[:m.start(2)] + json.dumps(val, ensure_ascii=False, separators=(',', ':')) + html[m.end(2):]
    else: raise SystemExit('missing block ' + i)
md = [x for x in json.loads(block('MD').group(2)) if x.get('s') != SEASON] + MD
sd = json.loads(block('SD').group(2)); sd = {k: v for k, v in sd.items() if not k.endswith(SEASON[:4]) and not k.endswith('20' + SEASON[5:])} if False else sd
for x in json.loads(block('MD').group(2)):
    if x.get('s') == SEASON: sd.pop(x['d'], None)
sd.update(SD)
ad = [x for x in json.loads(block('AD').group(2)) if x.get('s') != SEASON] + AD
ap = json.loads(block('AP').group(2))
for p in PL: ap.setdefault(p, {})[SEASON] = tot[p]['apps']
setblock('MD', md); setblock('SD', sd); setblock('AD', ad); setblock('AP', ap); setblock('LS', LS)
open(fout, 'w').write(html)
print('matches', len(MD), 'updated', LS['updated'])
