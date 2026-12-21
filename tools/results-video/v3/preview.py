"""usage: preview.py <sheet.png> <t,t,t|all> <cell width> <outdir>/film [--sound]   (player files in /home/claude/player: index.html + artifact-type/app.js, app.css, read from any film)"""
import sys,asyncio,json,glob,os,base64,io
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
F=os.path.abspath(sys.argv[4] if len(sys.argv)>4 and not sys.argv[4].startswith('--') else 'film')+'/'
ts=None if sys.argv[2]=='all' else [float(x) for x in sys.argv[2].split(',')]; W=int(sys.argv[3]) if len(sys.argv)>3 else 300
K={'css':'css','js':'js','json':'json'}
files={'title':'film','script':'window.CUT = kit.scenes();','modules':[{'name':os.path.basename(p),'kind':K[p.split('.')[-1]],'text':open(p).read()} for p in glob.glob(F+'modules/*')],'assets':[{'name':os.path.basename(p),'mime':'image/webp','base64':base64.b64encode(open(p,'rb').read()).decode()} for p in glob.glob(F+'assets/*')]}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1080,'height':1920})
        async def h(r):
            u=r.request.url.split('#')[0].split('?')[0]
            f='/home/claude/player/'+u.replace('https://motion-stills.invalid/','')
            if u.startswith('https://motion-stills') and os.path.isfile(f): await r.fulfill(path=f,content_type={'html':'text/html','js':'text/javascript','css':'text/css'}[f.split('.')[-1]])
            elif u.startswith(('data:','blob:')): await r.continue_()
            else: await r.abort()
        await pg.route('**/*',h)
        await pg.goto('https://motion-stills.invalid/index.html#tools'); await pg.wait_for_function("typeof window.__animation==='object'",timeout=60000)
        r=await pg.evaluate("f=>window.__animation.load(f)",files); print(json.dumps(r)[:500])
        global ts
        if ts is None: d=r['meta']['duration']; ts=[round((i+.5)*d/42,2) for i in range(42)]
        ims=[]
        for t in ts:
            u=await pg.evaluate("([t,s])=>window.__animation.frame(t,{scale:s})",[t,W/1080]); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); ImageDraw.Draw(im).text((5,5),f'{t:.2f}',fill='cyan'); ims.append(im)
        if '--sound' in sys.argv: print(json.dumps(await pg.evaluate("()=>window.__animation.sound?.()"))[:3000])
        for l in await pg.evaluate("window.__animation.consoleLog()"): print(l['level'],l['text'][:400])
        c=min(len(ims),7); n=-(-len(ims)//c); w,h_=ims[0].size
        s=Image.new('RGB',(c*(w+6),n*(h_+6)),'gray'); [s.paste(i,((k%c)*(w+6),(k//c)*(h_+6))) for k,i in enumerate(ims)]; s.save(sys.argv[1])
        await b.close()
asyncio.run(main())
