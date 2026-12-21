"""usage: testall.py <trackerdir> <workdir>  -> builds every real game and prints plans"""
import sys,glob,json,subprocess,os
H=os.path.dirname(os.path.abspath(__file__)); L=lambda p:json.load(open(p))
for m in sorted([L(p) for p in glob.glob(sys.argv[1]+'/matches/*.json')],key=lambda m:m['date']):
    if m.get('test'): continue
    r=subprocess.run([sys.executable,H+'/full_time.py',sys.argv[1],sys.argv[2]+'/'+m['date'],'--match',m['id']],capture_output=True,text=True); print(r.stdout or r.stderr[-800:])
