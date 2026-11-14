// beam clash check (T051): node sandbox/tools/beam_clash_test.js outdir [phone]
// For each answer (hold, push, step, none) the INFERNOTH dummy beams VALOR (CPU answers for the player here via BC.forceHuman=false),
// then VALOR beams a kaiju dummy (kaiju push-back). Prints the outcome + health, saves screenshots, lists page errors.
const {chromium}=require('/opt/npm-tools/node_modules/playwright'); const path=require('path');
(async()=>{ const out=process.argv[2]||'.'; const phone=process.argv[3]==='phone';
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const ctx=await browser.newContext(phone?{viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:960,height:540},deviceScaleFactor:1});
 const errs=[]; let page;
 async function open(){ if(page) await page.close(); page=await ctx.newPage(); page.on('pageerror',e=>errs.push(String(e.message).slice(0,300)));
  await page.goto('file://'+path.resolve(__dirname,'..','titan-clash-sandbox.html'));
  for(let w=0;w<60;w++){ await page.waitForTimeout(250); if(await page.evaluate(()=>typeof game!=='undefined'&&!!(game.p&&game.e&&game.state==='fight'))) break; } await page.waitForTimeout(500); }
 const res=[]; let pass=true;
 async function run(me,opp,who,answer,shot){
  await open(); await page.evaluate(([me,opp])=>{ SB.me=me; SB.opp=opp; SB.dummy='stand'; SB.infHp=false; sbStart(); },[me,opp]); for(let w=0;w<30;w++){ await page.waitForTimeout(250); if(await page.evaluate(()=>!!(game.p&&game.e&&game.state==='fight'))) break; } await page.waitForTimeout(300);
  // the player is answered by the CPU logic in this test: pretend the player is not human
  await page.evaluate(([who,answer])=>{ window._bcLog=[]; BC.cpu=answer; const H=bcHuman; window._bcH=H; bcHuman=f=>false;
   const oS=bcStart; bcStart=function(f,o,a,opts){ _bcLog.push('start:'+opts.join('/')); return oS.apply(this,arguments); };
   const oP=bcPick; bcPick=function(k){ _bcLog.push('pick:'+k); return oP.apply(this,arguments); };
   const oE=bcEnd; bcEnd=function(w){ _bcLog.push('end:'+w); return oE.apply(this,arguments); };
   window._hp0=[game.p.hp,game.e.hp]; bcTest(who); },[who,answer]);
  let seen=false; for(let i=0;i<160;i++){ await page.waitForTimeout(200); const st=await page.evaluate(()=>({ph:BC.on&&BC.phase,log:_bcLog.join(' ')}));
   if(!seen&&st.ph&&(st.ph!=='choose'||answer==='step'||answer==='none')){ seen=true; await page.waitForTimeout(answer==='push'?1500:600); if(shot) await page.screenshot({path:path.join(out,shot)}); }
   if(/end:/.test(st.log)){ await page.waitForTimeout(1500); break; } if(i>70&&!/start:/.test(st.log)) break; }
  const r=await page.evaluate(()=>({log:_bcLog.join(' '),p:Math.round(game.p.hp)+'/'+Math.round(_hp0[0]),e:Math.round(game.e.hp)+'/'+Math.round(_hp0[1]),on:BC.on}));
  console.log([me+' vs '+opp,who,answer,JSON.stringify(r)].join(' | ')); return r; }
 const chk=(c,m)=>{ if(!c){ pass=false; res.push('FAIL: '+m); } };
 let r;
 r=await run('valor','infernoth','dummy','hold','hold.png'); chk(/pick:hold/.test(r.log)&&/end:/.test(r.log),'hold');
 r=await run('valor','infernoth','dummy','push','push.png'); chk(/pick:push/.test(r.log)&&/end:(win|lose|draw|stopped)/.test(r.log),'push');
 r=await run('valor','infernoth','dummy','step','step.png'); chk(/pick:step/.test(r.log)&&/end:step/.test(r.log),'step');
 r=await run('valor','infernoth','dummy','none',null); chk(/end:lose/.test(r.log)&&!/pick:/.test(r.log),'none');
 r=await run('raikou','infernoth','dummy','push','blade.png'); chk(/start:push\/step/.test(r.log),'raikou options (blade: push + step, no hold)');
 r=await run('infernoth','valor','me','hold',null); chk(/start:hold\/push\/step/.test(r.log),'dummy VALOR answers player beam');
 r=await run('valor','infernoth','me','push','kaiju.png'); chk(/start:push/.test(r.log)&&/pick:push/.test(r.log),'kaiju push-back counter');
 r=await run('valor','ashvin','me','auto',null);   // ASHVIN: VALOR beam vs a mech with no shield/blade -> no clash
 chk(!/start:/.test(r.log),'ashvin has no answer');
 // menu
 await open(); const menu=await page.evaluate(()=>{ SB.me='valor'; SB.opp='infernoth'; sbStart(); sbMenuOpen(true); sbSync&&sbSync(); return document.querySelectorAll('#sbMenu [data-bc],#sbMenu [data-bcc],#sbMenu [data-bct]').length; });
 await page.waitForTimeout(300); await page.screenshot({path:path.join(out,'menu.png'),fullPage:false});
 chk(menu===9,'menu buttons '+menu);
 for(const l of res) console.log(l); console.log('page errors',JSON.stringify(errs.slice(0,8))); if(errs.length) pass=false;
 console.log(pass?'BEAM CLASH TEST PASS':'BEAM CLASH TEST FAIL'); await browser.close(); })();
