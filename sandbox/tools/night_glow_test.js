// night glow check (T061): node sandbox/tools/night_glow_test.js outdir [phone]
// before/after screenshots (NIGHT LOOK off / on), glow dots per titan, glow light while charging, damaged-limb flicker,
// LOW mode, sliders, page errors.
const {chromium}=require('/opt/npm-tools/node_modules/playwright'); const path=require('path');
(async()=>{ const out=process.argv[2]||'.'; const phone=process.argv[3]==='phone';
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const ctx=await browser.newContext(phone?{viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:960,height:540},deviceScaleFactor:1});
 const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(String(e.message).slice(0,300)));
 await page.goto('file://'+path.resolve(__dirname,'..','titan-clash-sandbox.html'));
 const ready=async()=>{ for(let w=0;w<60;w++){ await page.waitForTimeout(250); if(await page.evaluate(()=>typeof game!=='undefined'&&!!(game.p&&game.e&&game.state==='fight'))) break; } await page.waitForTimeout(800); };
 await ready(); let pass=true; const chk=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) pass=false; };
 const pre=phone?'phone-':'';
 for(const [me,opp] of [['valor','infernoth'],['raikou','ragnavox'],['ashvin','worldroot']]){
  await page.evaluate(([me,opp])=>{ SB.me=me; SB.opp=opp; SB.dummy='stand'; sbStart(); },[me,opp]); await ready();
  await page.evaluate(()=>{ const p=game.p,e=game.e; const d=e.pos.clone().sub(p.pos); d.y=0; d.normalize(); p.pos.copy(e.pos).addScaledVector(d,-34); });
  await page.waitForTimeout(600);
  await page.evaluate(()=>{ NG.on=false; }); await page.waitForTimeout(900); await page.screenshot({path:path.join(out,pre+me+'-before.png')});
  await page.evaluate(()=>{ NG.on=true; }); await page.waitForTimeout(900); await page.screenshot({path:path.join(out,pre+me+'-after.png')});
  const st=await page.evaluate(()=>[game.p,game.e].map(f=>({id:f.def.id,dots:f._ng?f._ng.dots.length:-1,vis:f._ng?f._ng.dots.filter(d=>d.sp.visible).length:-1,light:f._ng?+f._ng.light.intensity.toFixed(2):-1,mats:f._ng?f._ng.mats.length:-1})));
  console.log(JSON.stringify(st)); chk(st.every(s=>s.dots>=4&&s.vis===s.dots&&s.light>0),me+' vs '+opp+': glow dots + glow light on both');
 }
 // charge: the light rises while INFERNOTH charges its heat beam
 await page.evaluate(()=>{ SB.me='valor'; SB.opp='infernoth'; sbStart(); }); await ready();
 const l0=await page.evaluate(()=>game.e._ng.light.intensity);
 await page.evaluate(()=>{ const e=game.e; e.energy=100; e.startAtk('heatbeam'); }); let l1=0; for(let i=0;i<10;i++){ await page.waitForTimeout(300); l1=Math.max(l1,await page.evaluate(()=>game.e._ng.light.intensity)); }
 await page.screenshot({path:path.join(out,pre+'charge.png')}); chk(l1>l0*1.2,'charge makes the glow brighter ('+l0.toFixed(2)+' -> '+l1.toFixed(2)+')');
 // damaged limb flickers
 const fl=await page.evaluate(async()=>{ const f=game.p, kb=f.P._kb; kb.stage.armL=2; let off=0,n=0; const D=f._ng.dots.filter(d=>d.limb==='armL'); for(let i=0;i<30;i++){ await new Promise(r=>setTimeout(r,30)); for(const d of D){ n++; if(d.sp.material.opacity<.05) off++; } } kb.stage.armL=0; return {n,off,dots:D.length}; });
 chk(fl.dots===0||fl.off>0,'badly scorched arm lights drop out ('+JSON.stringify(fl)+')');
 // LOW: lights off; sliders
 const low=await page.evaluate(async()=>{ NG.low=true; await new Promise(r=>setTimeout(r,400)); const a=game.p._ng.light.intensity; NG.low=false; NG.dark=0; await new Promise(r=>setTimeout(r,400)); const b=game.p._ng.light.intensity; NG.dark=.85; return {a,b}; });
 chk(low.a===0,'LOW turns the glow lights off'); chk(low.b===0,'NIGHT DARKNESS 0 turns them off too');
 const menu=await page.evaluate(()=>{ sbMenuOpen(true); sbSync(); return document.querySelectorAll('#sbMenu [data-ng],#sbMenu [data-ngr]').length; }); await page.waitForTimeout(300);
 await page.screenshot({path:path.join(out,pre+'menu.png')}); chk(menu===5,'menu: 3 switches + 2 sliders ('+menu+')');
 console.log('page errors',JSON.stringify(errs.slice(0,8))); if(errs.length) pass=false;
 console.log(pass?'NIGHT GLOW TEST PASS':'NIGHT GLOW TEST FAIL'); await browser.close(); })();
