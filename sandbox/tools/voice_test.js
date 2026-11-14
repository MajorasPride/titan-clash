// T072 voice cast check: node sandbox/tools/voice_test.js [file.html] [shotdir]
// Starts fights with different titans and checks: announcer + news at round start, every bark type, the kaiju subtitle rule,
// no voices during an ultimate, the toggles, the sampler, every voice line decodes, and the menu on PC + phone size.
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const path=require('path');
(async()=>{
 const file=path.resolve(process.argv[2]||path.join(__dirname,'..','titan-clash-sandbox.html')), dir=process.argv[3]||'';
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 let fails=0; const ok=(c,m)=>{ console.log((c?'PASS ':'FAIL ')+m); if(!c) fails++; };
 for(const vp of [{n:'pc',w:1280,h:720},{n:'phone',w:844,h:390}]){
  const page=await (await browser.newContext({viewport:{width:vp.w,height:vp.h},deviceScaleFactor:1,hasTouch:vp.n==='phone'})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(String(e.message).slice(0,300)));
  await page.goto('file://'+file); await page.waitForTimeout(2500);
  const start=async(me,opp)=>{ await page.evaluate(([me,opp])=>{ SB.me=me; SB.opp=opp; SB.dummy='stand'; if(Snd.init) Snd.init(); sbStart(); },[me,opp]); await page.waitForTimeout(800); };
  await start('valor','infernoth'); await page.waitForTimeout(5500);
  let r=await page.evaluate(()=>({by:GFS.n.byCh||{},played:GFS.n.played||0,cap:(el('gfsCap')||{}).textContent||''}));
  ok(r.by.an>=1&&r.by.news>=1,`[${vp.n}] round start: announcer + news (${JSON.stringify(r.by)})`);
  ok(r.played>=1,`[${vp.n}] voice audio decoded and played (${r.played})`);
  // kaiju subtitle rule
  r=await page.evaluate(()=>{ const out={}; GFS.busy={}; GFS.lastV={}; const d=el('gfsCap_t'); if(d) d.textContent='';
   out.say=gfsBark(game.e,'taunt'); return out; }); await page.waitForTimeout(300);
  r.cap=await page.evaluate(()=>(el('gfsCap_t')||{}).textContent||'');
  ok(r.say&&!r.cap,`[${vp.n}] VALOR vs INFERNOTH: monster speaks, no subtitle ("${r.cap}")`);
  r=await page.evaluate(()=>{ GFS.busy={}; GFS.lastV={}; return gfsBark(game.p,'hit'); }); await page.waitForTimeout(300);
  let cap=await page.evaluate(()=>(el('gfsCap_t')||{}).textContent||''); ok(r&&/VALOR/.test(cap),`[${vp.n}] VALOR comms bark with caption ("${cap}")`);
  r=await page.evaluate(()=>{ GFS.busy={}; GFS.lastV={}; return gfsBark(game.p,'dodge'); }); ok(r,`[${vp.n}] VALOR dodge bark`);
  r=await page.evaluate(()=>{ GFS.busy={}; GFS.lastV={}; const n=GFS.n.voices; const mx=game.p.def.hp; game.p.hp=mx*.26; game.p.inv=0; game.p.takeHit(game.e,mx*.03,0,0,false,{x:0,z:1}); return {n:GFS.n.voices-n,hp:game.p.hp/mx}; });
  await page.waitForTimeout(1600); r.last=await page.evaluate(()=>GFS.n.lastVoice); ok(r.hp<.25&&/va_low|news_low/.test(r.last),`[${vp.n}] low health bark (${JSON.stringify(r)})`);
  // mechs talk as robots too (his "And mechs"): VALOR's robot lines always have subtitles
  r=await page.evaluate(()=>{ const got=new Set(); for(let i=0;i<40;i++){ GFS.busy={}; GFS.lastV={}; if(gfsBark(game.p,'taunt')) got.add(GFS_BARK.valor.taunt.find(k=>GFS.lastV[k])); } return [...got]; });
  ok(r.includes('vb_taunt')&&r.includes('va_taunt'),`[${vp.n}] VALOR barks as robot and on comms (${r})`);
  // no voices during an ultimate
  r=await page.evaluate(()=>{ GFS.busy={}; GFS.lastV={}; const c=CINE.on; CINE.on=true; const s=gfsBark(game.p,'taunt'); CINE.on=c; return s; }); ok(r===false,`[${vp.n}] no titan voice during an ultimate`);
  // toggles
  r=await page.evaluate(()=>{ GFS.busy={}; GFS.lastV={}; GFS.ja=false; const a=gfsSay('jp_rep2',0,true); GFS.ja=true; GFS.titans=false; const b=gfsBark(game.p,'hit'); GFS.titans=true; GFS.crowds=false; const c=gfsSay('cr_e1',0,true); GFS.crowds=true; GFS.news=false; const d=gfsSay('news_bldg',0,true); GFS.news=true; return [a,b,c,d]; });
  ok(r.every(x=>x===false),`[${vp.n}] JAPANESE / TITAN / CROWD / NEWS toggles mute their lines`);
  for(const [me,opp,want] of [['infernoth','valor',true],['ashvin','ragnavox',true],['raikou','voidmaw',false],['valor','worldroot',true]]){
   await start(me,opp); const k=['infernoth','ragnavox','voidmaw','worldroot'].includes(me)?'p':'e';
   const s=await page.evaluate(k=>{ GFS.busy={}; GFS.lastV={}; const d=el('gfsCap_t'); if(d) d.textContent=''; return gfsBark(game[k],'taunt'); },k); await page.waitForTimeout(300);
   cap=await page.evaluate(()=>(el('gfsCap_t')||{}).textContent||''); ok(s&&(!!cap===want),`[${vp.n}] ${me} vs ${opp}: kaiju subtitle ${want?'shown':'hidden'} ("${cap.slice(0,60)}")`);
  }
  // every voice line decodes
  r=await page.evaluate(async()=>{ const bad=[]; for(const k in GFS_VOX){ const b=await gfsDecode(k); if(!b||!(b.duration>.2)) bad.push(k); } return {n:Object.keys(GFS_VOX).length,bad}; });
  ok(r.bad.length===0,`[${vp.n}] all ${r.n} voice lines decode (${r.bad.join(',')})`);
  // win bark + announcer + Japanese reporter
  r=await page.evaluate(()=>{ GFS.busy={}; GFS.lastV={}; const n=GFS.n.voices; const w=game.p; game.winner=w; gfsSay('an_win',0,true); const b=gfsBark(w,'win'); return b; }); ok(r,`[${vp.n}] win bark`);
  // menu + sampler
  await page.evaluate(()=>sbMenuOpen(true)); await page.waitForTimeout(400);
  r=await page.evaluate(()=>({v:document.querySelectorAll('#sbMenu [data-gfsv]').length,p:document.querySelectorAll('#sbMenu [data-gfsp]').length,vv:!!document.querySelector('#sbMenu [data-gfsvv]')}));
  ok(r.v===4&&r.p>=14&&r.vv,`[${vp.n}] settings: 4 voice toggles, Voices slider, sampler (${JSON.stringify(r)})`);
  const si=await page.evaluate(()=>GFS_SAMPLER.findIndex(c=>c[1]==='if_taunt')); const btn=await page.$(`#sbMenu [data-gfsp="${si}"]`); if(btn){ await btn.scrollIntoViewIfNeeded(); const n0=await page.evaluate(()=>GFS.n.voices); await btn.dispatchEvent('pointerdown'); await page.waitForTimeout(400); const n1=await page.evaluate(()=>[GFS.n.voices,GFS.n.lastVoice]); ok(n1[0]>n0&&n1[1]==='if_taunt',`[${vp.n}] sampler button plays INFERNOTH (${n1[1]})`); if(dir) await page.screenshot({path:path.join(dir,'t072-menu-'+vp.n+'.png')}); }
  const t=await page.$('#sbMenu [data-gfsv="3"]'); if(t){ await t.dispatchEvent('pointerdown'); const j=await page.evaluate(()=>GFS.ja); ok(j===false,`[${vp.n}] JAPANESE LINES button toggles`); await t.dispatchEvent('pointerdown'); }
  await page.evaluate(()=>sbMenuOpen(false));
  ok(errs.length===0,`[${vp.n}] no page errors ${JSON.stringify(errs.slice(0,5))}`);
  await page.close();
 }
 console.log(fails?`${fails} FAILED`:'ALL PASS'); await browser.close(); process.exit(fails?1:0); })();
