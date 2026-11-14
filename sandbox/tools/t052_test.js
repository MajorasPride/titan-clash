// T052 check (Sandbox 33): node sandbox/tools/t052_test.js outdir [phone]
// WORLDROOT's own moves (both stances, 1/2/3, ultimate, future sight, bark shell, CPU), hurt limbs (arm = weaker and
// slower hits, leg = slower walk and turn, body = slower energy), healing in normal mode, none in REALISTIC, menu, page errors.
let pw; try{ pw=require('playwright'); }catch(e){ pw=require('/opt/npm-tools/node_modules/playwright'); }
const path=require('path'), fs=require('fs');
(async()=>{ const out=process.argv[2]||'.'; const phone=process.argv[3]==='phone'; fs.mkdirSync(out,{recursive:true});
 const exe=fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{};
 const browser=await pw.chromium.launch(Object.assign({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']},exe));
 const ctx=await browser.newContext(phone?{viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:960,height:540},deviceScaleFactor:1});
 const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(String(e.message).slice(0,300)));
 await page.goto('file://'+path.resolve(__dirname,'..','titan-clash-sandbox.html'));
 const ready=async()=>{ for(let w=0;w<80;w++){ await page.waitForTimeout(250); if(await page.evaluate(()=>typeof game!=='undefined'&&!!(game.p&&game.e&&game.state==='fight'))) break; } await page.waitForTimeout(700); };
 await ready(); let pass=true;
 await page.evaluate(()=>{ window._rr=renderer.render; window.gw=(s)=>new Promise(r=>{ const t0=game.time; const k=()=>{ if(game.time-t0>=s) r(); else setTimeout(k,20); }; k(); }); });
 const draw=async on=>page.evaluate(on=>{ renderer.render=on?_rr:function(){}; },on); await draw(false);
 const shot=async f=>{ await draw(true); await page.waitForTimeout(1500); await page.screenshot({path:path.join(out,pre+f)}); await draw(false); }; const chk=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) pass=false; };
 const pre=phone?'phone-':'';
 const start=async(me,opp,mode)=>{ await page.evaluate(([me,opp,mode])=>{ SB.me=me; SB.opp=opp; SB.dummy=mode||'stand'; SB.infEn=true; sbStart(); },[me,opp,mode]); await ready(); };
 const close=async(d)=>page.evaluate(d=>{ const p=game.p,e=game.e; const v=e.pos.clone().sub(p.pos); v.y=0; v.normalize(); p.pos.copy(e.pos).addScaledVector(v,-d); p.yaw=Math.atan2(v.x,v.z); p.kb.set(0,0,0); e.kb.set(0,0,0); e.stun=0; e.hp=e.def.hp; },d);

 chk(await page.evaluate(()=>LW.real===false&&LW.on===true),'REALISTIC defaults to off, hurt limbs on');
 // 1. WORLDROOT is a real titan with his own kit
 await start('worldroot','valor');
 const info=await page.evaluate(()=>({core:isCore(game.p),st:game.p.def.stances.map(s=>s.name),F:game.p.F.J+'/'+game.p.F.M+'/'+game.p.F.K+'/'+game.p.F.L,hp:game.p.def.hp,kit:!!(game.p.P&&game.p.P._kb)}));
 console.log(JSON.stringify(info)); chk(info.core&&info.st.join()==='ROOTWALKER,DEEP ROOT'&&info.F==='wbranch/wsweep/wheavy/wsnare'&&info.kit,'WORLDROOT: own stances and moves, kit body on');
 // 2. every move lands on a standing dummy
 const res={};
 for(const [st,list] of [[0,['wbranch','whammer','wsweep','wslam','wcharge','wsnare','wthorns']],[1,['wvine','wvinepull','wspikes','wquake','wvinegrab']]]){
  for(const id of list){ await page.evaluate(st=>{ const p=game.p; if((p.stIdx||0)!==st){ p.stIdx=st; v8StanceVisual(p); } },st); await close(id==='wcharge'||id==='wsnare'||id==='wthorns'||id==='wvinegrab'?30:13);
   await page.evaluate(id=>{ const p=game.p; p.atk=null; p.cds={}; p.energy=100; p.startAtk(id); },id); await page.evaluate(()=>gw(1.9));
   res[id]=await page.evaluate(()=>Math.round(game.e.def.hp-game.e.hp)); } }
 console.log(JSON.stringify(res)); const miss=Object.keys(res).filter(k=>!(res[k]>0)); chk(!miss.length,'every WORLDROOT attack lands at its range ('+(miss.join(',')||'all hit')+')');
 await shot('worldroot-deeproot.png');
 // 3. skills that are not attacks
 const sk=await page.evaluate(async()=>{ const p=game.p, e=game.e, w=t=>gw(t/1000); p.stIdx=0; v8StanceVisual(p); p.hp=p.def.hp; p.atk=null;
  p.takeHit(e,40,0,0,false,{x:0,z:1}); const plain=p.def.hp-p.hp; p.hp=p.def.hp; p.stun=0; p.atk=null; p.startAtk('wbark'); await w(400); p.takeHit(e,40,0,0,false,{x:0,z:1}); const bark=p.def.hp-p.hp; p.wrBark=0;
  p.hp=p.def.hp; p.stun=0; p.atk=null; p.stIdx=1; v8StanceVisual(p); p.startAtk('wsight'); await w(300); e.stun=0; p.takeHit(e,40,0,0,false,{x:0,z:1}); const sight=p.def.hp-p.hp, eStun=e.stun;
  p.hp=p.def.hp*.5; p.atk=null; p.startAtk('wmend'); await w(1600); const mend=p.hp-p.def.hp*.5;
  p.atk=null; p.startAtk('wgrove'); await w(700); const groves=WR.groves.length; p.energy=10; SB.infEn=false; await w(1000); const en=p.energy; SB.infEn=true;
  return {plain:+plain.toFixed(1),bark:+bark.toFixed(1),sight:+sight.toFixed(1),eStun:+eStun.toFixed(2),mend:Math.round(mend),groves,en:+en.toFixed(1)}; });
 console.log(JSON.stringify(sk));
 chk(sk.bark>0&&sk.bark<sk.plain*.7,'Bark Shell cuts damage ('+sk.plain+' -> '+sk.bark+')');
 chk(sk.sight===0&&sk.eStun>.5,'Future Sight: the hit misses and the attacker is rooted');
 chk(sk.mend>0,'Sap Mend heals ('+sk.mend+')'); chk(sk.groves===1&&sk.en>12,'Grove Rise: grove up, energy charges inside ('+sk.en+')');
 // 4. ultimate
 await close(14); const ult=await page.evaluate(async()=>{ const p=game.p, e=game.e; p.atk=null; p.startAtk('ultimate'); v8UltStart(p); await gw(3.6); return Math.round(e.def.hp-e.hp); });
 await shot('worldroot-ult.png'); chk(ult>30,'RAGNAROK BLOOM hits ('+ult+')');
 // 5. CPU WORLDROOT fights for 10 s
 await start('valor','worldroot','fight'); await close(40);
 const cpu=await page.evaluate(async()=>{ const e=game.e, seen={}, sts={}; SB.infHp=true; for(let i=0;i<100;i++){ await gw(.1); if(e.atk) seen[e.atk.id]=1; sts[e.stIdx||0]=1; } return {moves:Object.keys(seen),stances:Object.keys(sts),dmg:Math.round(game.p.def.hp-game.p.hp)}; });
 console.log(JSON.stringify(cpu)); chk(cpu.moves.length>=3,'CPU WORLDROOT uses his moves ('+cpu.moves.join(',')+')');

 // 6. hurt limbs: VALOR's right arm (sword)
 await start('valor','infernoth'); await close(11);
 const arm=await page.evaluate(async()=>{ const p=game.p, e=game.e, kb=p.P._kb, w=t=>gw(t/1000); const hit=async()=>{ e.hp=e.def.hp; e.stun=0; p.atk=null; p.cds={}; p.startAtk('vslash'); const d=p.atk.dur; await w(900); return {dmg:e.def.hp-e.hp,dur:d}; };
  const a=await hit(); KB.limbDmg(p,kb,'armR',p.def.hp*.25); const b=await hit(); return {a,b,stage:kb.stage.armR,now:p.lwNow}; });
 console.log(JSON.stringify(arm)); chk(arm.stage===2&&arm.b.dmg<arm.a.dmg*.85&&arm.a.dmg>0,'hurt sword arm: weaker hit ('+arm.a.dmg.toFixed(1)+' -> '+arm.b.dmg.toFixed(1)+')');
 chk(arm.b.dur>arm.a.dur*1.2,'hurt sword arm: slower swing ('+arm.a.dur.toFixed(2)+'s -> '+arm.b.dur.toFixed(2)+'s)');
 // leg: walk distance in 1.2 s
 const walk=async()=>{ await close(60); const p0=await page.evaluate(()=>[game.p.pos.x,game.p.pos.z]); await page.keyboard.down('KeyW'); await page.evaluate(()=>gw(1.2)); await page.keyboard.up('KeyW');
  const p1=await page.evaluate(()=>[game.p.pos.x,game.p.pos.z]); return Math.hypot(p1[0]-p0[0],p1[1]-p0[1]); };
 const w0=await walk(); await page.evaluate(()=>{ const p=game.p; KB.limbDmg(p,p.P._kb,'legL',p.def.hp*.25); }); const w1=await walk();
 chk(w0>3&&w1<w0*.85,'hurt leg: slower walk ('+w0.toFixed(1)+' -> '+w1.toFixed(1)+')');
 const turn=await page.evaluate(()=>game.p.lwNow&&game.p.lwNow.leg); chk(turn>=.29,'hurt leg: walk and turn cut '+Math.round(turn*100)+'%');
 // body: energy charge
 const en=await page.evaluate(async()=>{ const p=game.p, kb=p.P._kb, w=t=>gw(t/1000); SB.infEn=false; LW.real=true; const g=async()=>{ p.energy=0; await w(1500); return p.energy; };
  const a=await g(); KB.limbDmg(p,kb,'body',p.def.hp*.25); const b=await g(); SB.infEn=true; return {a,b}; });
 chk(en.a>0&&en.b<en.a*.85,'hurt body: slower energy ('+en.a.toFixed(1)+' -> '+en.b.toFixed(1)+')');
 await shot('valor-hurt.png');
 // 7. REALISTIC = no healing, NORMAL = heals after 4 s
 const heal=await page.evaluate(async()=>{ const p=game.p, kb=p.P._kb, w=t=>gw(t/1000); LW.real=true; const d0=kb.dmg.armR; await w(6000); const dReal=kb.dmg.armR;
  LW.real=false; await w(9000); return {d0:Math.round(d0),dReal:Math.round(dReal),dNorm:Math.round(kb.dmg.armR),stage:kb.stage.armR}; });
 console.log(JSON.stringify(heal)); chk(heal.dReal===heal.d0,'REALISTIC: no healing'); chk(heal.dNorm<heal.d0&&heal.stage<2,'NORMAL: the limb heals and the scorch steps down ('+heal.d0+' -> '+heal.dNorm+', stage '+heal.stage+')');
 // 8. menu
 const menu=await page.evaluate(()=>{ sbMenuOpen(true); sbSync(); const b=[...document.querySelectorAll('#sbMenu [data-lw]')]; return {n:b.length,realOff:!b[1].classList.contains('on')||LW.real}; }); await page.waitForTimeout(300);
 await shot('menu.png'); chk(menu.n===5,'menu: HURT LIMBS section with REALISTIC toggle and 3 tests ('+menu.n+')');
 console.log('page errors',JSON.stringify(errs.slice(0,8))); if(errs.length) pass=false;
 console.log(pass?'T052 TEST PASS':'T052 TEST FAIL'); await browser.close(); })();
