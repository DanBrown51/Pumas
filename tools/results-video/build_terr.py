"""Territory data for the results video: window.TERR from a match's terr switches.
usage: python3 build_terr.py <trackerdir> <match id>  -> prints window.TERR = {...}; (append to shared.js and list the territory scene, 5.76s, after score and before stats)"""
import json, glob, sys
root, mid = sys.argv[1:3]
m = json.load(open(root + '/matches/' + mid + '.json'))
E = [json.load(open(p)) for p in glob.glob(root + '/events/*.json')]
ev = [e for e in E if e['match'] == mid]
c = m['clock']; t = sorted(m.get('terr') or [], key=lambda x: x['at'])
def segs(a, b):
    out = []; z = None
    for x in t:
        if x['at'] <= a: z = x['z']
    pt = a
    for x in t:
        if x['at'] <= a: continue
        if x['at'] >= b: break
        if z: out.append([round((pt - a) / 60000, 2), round((x['at'] - a) / 60000, 2), z])
        z = x['z']; pt = x['at']
    if z: out.append([round((pt - a) / 60000, 2), round((b - a) / 60000, 2), z])
    return out
S1 = segs(c['h1Start'], c['h1End']); S2 = segs(c['h2Start'], c['h2End'])
sh = lambda S, k: sum(e - s for s, e, z in S if z == k)
a1, d1, a2, d2 = sh(S1, 'a'), sh(S1, 'd'), sh(S2, 'a'), sh(S2, 'd')
T = {'pct': round(100 * (a1 + a2) / (a1 + a2 + d1 + d2)), 'h1': round(100 * a1 / (a1 + d1)), 'h2': round(100 * a2 / (a2 + d2)),
     'len1': round((c['h1End'] - c['h1Start']) / 60000, 2), 'len2': round((c['h2End'] - c['h2Start']) / 60000, 2), 's1': S1, 's2': S2,
     'wa': sum(1 for e in ev if e['stat'] == 'w' and e.get('zone') == 'a'), 'wd': sum(1 for e in ev if e['stat'] == 'w' and e.get('zone') == 'd'), 'opp': m['opp']}
print('window.TERR = ' + json.dumps(T) + ';')
