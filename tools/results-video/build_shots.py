"""usage: python3 build_shots.py <trackerdir> <match id>  -> prints window.SHOTS = {...};
For the 'shots' scene (5.76s, after score/territory, before stats). Needs goals/shots/saves with spots (x, y)."""
import json, glob, sys
root, mid = sys.argv[1], sys.argv[2]
L = lambda p: (lambda j: dict(j.get('data', j), id=j.get('id', j.get('data', j).get('id'))))(json.load(open(p)))
m = next(x for x in map(L, glob.glob(root + '/matches/*.json')) if x['id'] == mid)
ev = sorted([e for e in map(L, glob.glob(root + '/events/*.json')) if e.get('match') == mid], key=lambda e: e['at'])
sh = [e for e in ev if e['stat'] in ('g', 'son', 'soff')]
sv = [e for e in ev if e['stat'] == 's']
ag = [a for a in (m.get('againstXY') or [])[:m.get('against', 0)]]
T = {'g': 'g', 'son': 'on', 'soff': 'off'}
out = {'opp': m['opp'],
       'us': [[e['x'], e['y'], T[e['stat']]] for e in sh if e.get('x') is not None],
       'them': [[e['x'], e['y'], 's'] for e in sv if e.get('x') is not None] + [[a['x'], a['y'], 'g'] for a in ag if isinstance(a, dict) and a.get('x') is not None],
       'n': len(sh), 'ot': sum(1 for e in sh if e['stat'] != 'soff'), 'xg': round(sum(e.get('xg') or 0 for e in sh), 2),
       'sv': len(sv), 'ag': m.get('against', 0),
       'xgf': round(sum(e.get('xg') or 0 for e in sv) + sum((a or {}).get('xg') or 0 for a in ag), 2),
       'keeper': m.get('keeper') or 'Zac'}
print('window.SHOTS = ' + json.dumps(out) + ';')
