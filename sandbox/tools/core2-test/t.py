import sys, json
from playwright.sync_api import sync_playwright
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
url='file://'+os.path.abspath('../../titan-clash-sandbox.html')   # run: python3 cases.py && python3 t.py
errs=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':915,'height':412})
    pg.on('console',lambda m: errs.append(m.text[:300]) if m.type=='error' else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:400]))
    pg.goto(url); pg.wait_for_timeout(2500)
    pg.mouse.click(450,200); pg.wait_for_timeout(2500)
    print('state',pg.evaluate("()=>({mode:game.mode,state:game.state,p:game.p&&game.p.def.id,e:game.e&&game.e.def.id,build:SB_BUILD})"))
    pg.evaluate("""()=>{ window._raf=window.requestAnimationFrame; window.requestAnimationFrame=()=>0; window._now=performance.now();
      window.step=(n,fn)=>{ for(let i=0;i<n;i++){ _now+=16.667; if(fn) fn(i); loop(_now); } };
      window.face=(d)=>{ const p=game.p,e=game.e; p.pos.set(0,p.pos.y,-d/2); e.pos.set(0,e.pos.y,d/2); p.yaw=0; e.yaw=Math.PI; p.kb.set(0,0,0); e.kb.set(0,0,0); p.stun=e.stun=0; p.atk=e.atk=null; p._lkCd=e._lkCd=0; p.hp=p.def.hp; e.hp=e.def.hp; p.flying=e.flying=false; game.hitStop=0; };
      window.toasts=[]; const oT=toast; toast=function(t){ toasts.push(t); return oT.apply(this,arguments); }; const oB=banner; banner=function(t){ toasts.push(t); return oB.apply(this,arguments); };
      game.paused=false; SB.infHp=true; }""")
    pg.evaluate("()=>step(120)")
    print('after warm', pg.evaluate("()=>({state:game.state,py:game.p.pos.y,inp:Object.keys(game.p.inp||{}).join(',')})"))
    for name,js in json.load(open('cases.json')).items():
        try: print(name, json.dumps(pg.evaluate(js)))
        except Exception as ex: print(name,'EXC',str(ex)[:600])
    print('ERRORS',len(errs)); [print(' ',e) for e in dict.fromkeys(errs)]
    if len(sys.argv)>1: pg.evaluate("()=>{requestAnimationFrame=_raf; requestAnimationFrame(loop)}"); pg.wait_for_timeout(500); pg.screenshot(path=sys.argv[1])
    b.close()
