import json,glob,datetime,os,shutil,subprocess
from fontTools.ttLib import TTFont
for w in (600,700,800):
    o=f'/usr/local/share/fonts/bc{w}.ttf'
    if not os.path.exists(o):
        f=TTFont(f'font/package/files/barlow-condensed-latin-{w}-normal.woff'); f.flavor=None; f.save(o); subprocess.run(['fc-cache','-f'])
ms=sorted([json.load(open(p)) for p in glob.glob('/home/claude/trk11/matches/*.json')],key=lambda m:m['date'])
ev=[json.load(open(p)) for p in glob.glob('/home/claude/trk11/events/*.json')]
real=[m for m in ms if not m.get('test')]
games=[[m['opp'],sum(e['match']==m['id'] and e['stat']=='g' for e in ev),m.get('against') or 0] for m in real]
data={'games':games,'back':['Eryk','Fletcher','George','Hudson','Luke'],'front':['Joshua','Kyan','Noah','Oscar','Zac']}
SRC='/home/claude/pumas/tools/results-video/src-latest/'
scn=json.load(open(SRC+'scenes.json'))
scn['look']='One unbroken climb: a football bounces up a faceted night cliff, a ledge for every game, to floodlights and the whole squad at the summit'
scn['scenes']=[{'id':'climb','name':'The climb','dur':31,'desc':'Twelve games, one climb: each result lights a ledge as the ball lands on it, six goals from six scorers, two comeback wins, seven wins in a row, two slips, 566 ball wins in the last 8 games and scored in all 12 games on the final leap, then Promoted! and all ten Pumas together. 12 games, 10 wins, 44 goals.'}]
F='film/'; shutil.rmtree(F,ignore_errors=True)
for d in ('modules','assets','artifact-type'): os.makedirs(F+d)
os.makedirs('docs',exist_ok=True)
files={'shared.js':'window.CLIMB = '+json.dumps(data,ensure_ascii=False)+';\n','base.css':open(SRC+'base.css').read(),'scene-climb.js':open('scene-climb.js').read(),'score.js':open('score.js').read(),'scenes.json':json.dumps(scn,ensure_ascii=False)}
for n,t in files.items():
    json.dump({'kind':n.split('.')[-1],'text':t},open('docs/m_'+n+'.json','w'))
    open(F+'modules/'+n,'w').write(t.replace('font-family:var(--display, ',"font-family:Barlow Condensed, var(--display, "))
ids=dict(eryk='58a281b3e013c0a94b0382e8ddec97eb',fletcher='2e13909bae922c9bc302cdda4d8a36ac',george='f42f974571d7085ae011779acec2562c',hudson='413ecabb4b57c10072900d40ce9f05a3',joshua='502467adaf38ddf3a76df022f1fc5f40',kyan='35c52a1bc0f81773cbc3098635fb19ab',luke='f72ef2a50ca0daf6b7be66f34bb9da98',noah='307730e77448b042dd9dbec9cc673517',oscar='c2d78df32770c37b344e04583c8213e2',zac='aa88bf3e053d6421ece36d4f378ffde2')
for n,i in ids.items():
    json.dump({'ref':'/_blob/'+i,'mime':'image/webp','w':600,'h':640},open(f'docs/a_cut_{n}.webp.json','w')); shutil.copy(f'/home/claude/pumas/img/cut_{n}.webp',F+'assets/')
json.dump({'code':'window.CUT = kit.scenes();'},open('docs/f_script.json','w'))
json.dump({'v':1,'title':'Pumas promoted! The climb','updatedAt':datetime.datetime.now(datetime.UTC).isoformat()},open('docs/f_meta.json','w'))
D='/tmp/claude-tool-results/d09e8139-589f-5d7c-9969-a24f48f60210/'
for a,b in [('*fpqemy*.js','artifact-type/app.js'),('*4e8xrb*.html','index.html'),('*00439x*.css','artifact-type/app.css')]: shutil.copy(glob.glob(D+a)[0],F+b)
print(games, sum(g[1] for g in games), sum(g[1]>g[2] for g in games), 'last8 wins', sum(e['stat']=='w' and e['match'] in {m['id'] for m in real[-8:]} for e in ev))
