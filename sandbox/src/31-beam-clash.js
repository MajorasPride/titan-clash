/* =====================================================================
   SANDBOX 31 (Nov 13, 2026, ticket T051): BEAM CLASH + SHIELD SIDESTEP. Sandbox only, the game file is not touched.
   When a beam (INFERNOTH's heat beam, RAGNAVOX's element breath, VALOR's dawn cannon, any 'beam' move) is about to hit
   a titan that can answer it, time slows and the defender picks one of three answers:
     HOLD SHIELD  (hold BLOCK)       the shield takes it: small chip damage, the shield wears down (bar), and breaks if it
                                     wears out (then the beam hits for real). Wear comes back slowly.
     PUSH BACK    (mash ATTACK)      a beam struggle (DBZ style). Win it: a shield REFLECTS the beam back at the shooter,
                                     a blade BATS IT AWAY; lose it and the beam hits. Kaiju answer with their own beam.
     SIDESTEP     (DODGE)            a 360 spin out to the side, slow-mo; small damage, the beam misses.
   Who can (defaults until he answers at review): every mech with a shield or a blade (VALOR: shield + sword,
   RAIKOU: katana); kaiju get the beam-push counter (needs 20 energy). Others just take the hit as before.
   The slow-mo side-on camera is the Sandbox 30 cineCut hook (it sees BC.on and plays the 'beam' cut and the 撃 card).
   Hooks: FP.updateBeam, FP.update, loop, startRound, sbReset, the ⚙ menu. Nothing else changed.
   ⚙ menu: BEAM CLASH (SANDBOX 31): switches, what the dummy answers with, and two TEST buttons.
   ===================================================================== */
const BC={enabled:true, kaijuPush:true, cpu:'auto', on:false, a:null, b:null, att:null, phase:null, w0:0, m:0, pushT:0, opts:null, kind:null, msg:''};
const BC_WIN=.9;            // real seconds to pick an answer
const BC_SLOW={choose:.22, push:.55, hold:.75};

// ---------------- styles + HUD ----------------
{ const s=document.createElement('style'); s.textContent=`
#bcHud{position:fixed;left:50%;top:21vh;transform:translateX(-50%);z-index:57;pointer-events:none;text-align:center;font-family:'Russo One',sans-serif;color:#fff;opacity:0;transition:opacity .15s;min-width:min(520px,92vw)}
#bcHud.on{opacity:1}
#bcHud .t{font-family:Bangers,'Russo One',sans-serif;font-size:min(7vw,44px);letter-spacing:4px;-webkit-text-stroke:2px #0b0f1e;paint-order:stroke fill;color:#ffd43b}
#bcHud .o{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:4px}
#bcHud .o span{background:#0b0f1ecc;border:2px solid #7fd4ff88;border-radius:10px;padding:4px 10px;font-size:min(3.2vw,14px);letter-spacing:1px}
#bcHud .o span b{color:#7fd4ff}
#bcHud .bar{height:12px;border-radius:7px;background:#0b0f1ecc;border:2px solid #ffffff55;margin:8px auto 0;width:min(420px,80vw);overflow:hidden;position:relative}
#bcHud .bar i{position:absolute;left:0;top:0;bottom:0;background:#7fd4ff;transition:width .05s linear}
#bcHud .bar.p i{background:linear-gradient(90deg,#7fd4ff,#bfe9ff)}#bcHud .bar.p em{position:absolute;right:0;top:0;bottom:0;background:#ff5a1a}
#bcHud .s{font-size:min(3vw,13px);letter-spacing:2px;margin-top:4px;color:#cfe3f5}`; document.head.appendChild(s); }
const bcHud=document.createElement('div'); bcHud.id='bcHud'; document.body.appendChild(bcHud);
function bcKey(a){ try{ return typeof keyName==='function'?keyName(a):a; }catch(e){ return a; } }

// ---------------- who can answer a beam ----------------
const bcIsBeam=a=>!!a&&(a.id==='beam'||(MOVES[a.id]&&MOVES[a.id].anim==='beam'));
function bcShield(f){ return !!(f&&f.def&&f.def.id==='valor'&&!(typeof shieldOut==='function'&&shieldOut(f))); }
function bcBlade(f){ if(!f||!f.def) return false; const id=f.def.id; return id==='raikou'||(id==='valor'&&!(typeof isBrawl==='function'&&isBrawl(f))); }
function bcOptions(o){ if(!o||o.dead||o.hidden||o.veh||o.flying||o.grabbedBy||o.tf||o.inv>0) return null;
 if(o.kaiju) return BC.kaijuPush&&o.energy>=20?['push']:null;
 const sh=bcShield(o), bl=bcBlade(o); if(!sh&&!bl) return null;
 const r=[]; if(sh) r.push('hold'); r.push('push'); r.push('step'); return r; }
function bcHuman(f){ return (f===game.p&&!f.pilot)||!!(game.vs2&&f===game.e); }
const bcInp=f=>f===game.p?inps[0]:(game.vs2&&f===game.e?inps[1]:(f.inp||{}));

// does this beam reach the defender this frame (same test the game uses, a little early)?
function bcWillHit(f){ const o=f.opp; if(!o) return false; const org=V(); f.emitObj().getWorldPosition(org);
 const tgt=f.aimTarget(), hd=Math.hypot(tgt.x-org.x,tgt.z-org.z)||1, slope=clamp((tgt.y-org.y)/hd,-.6,.6);
 const dir=V(Math.sin(f.yaw),slope,Math.cos(f.yaw)).normalize(); const v=o.chest().sub(org), t=v.dot(dir);
 if(t<=0||t>95) return false; if(v.clone().sub(dir.clone().multiplyScalar(t)).length()>4.6*o.scale+3) return false;
 const sy=Math.sin(f.yaw), cy=Math.cos(f.yaw), hs=Math.hypot(dir.x,dir.z)||1;
 for(const b of city){ if(!b.alive) continue; const bx=b.x-org.x, bz=b.z-org.z, tb=bx*sy+bz*cy; if(tb<=0||tb>=t*hs) continue;
  if(Math.abs(bx*cy-bz*sy)<Math.max(b.w,b.d)/2+1.5&&org.y+dir.y/hs*tb<b.h+1) return false; }   // a building is in the way: no clash
 return true; }

// ---------------- the clash ----------------
function bcStart(f,o,a,opts){ a._bc=1; Object.assign(BC,{on:true,a:f,b:o,att:a,phase:'choose',w0:performance.now(),m:0,pushT:0,opts,kind:null,msg:''});
 o._bcW=o._bcW==null?100:o._bcW; o.atk=null; o.spin=0; if(o.beamOn) o.stopBeam();
 try{ Snd.tone&&Snd.tone('square',300,900,.12,.06); }catch(e){}
 if(!bcHuman(o)) BC.cpuAt=performance.now()+rand(220,520);
 bcDraw(); }
function bcEnd(why){ const o=BC.b; if(o&&o._bcCounter){ o._bcCounter=false; o.stopBeam(); }
 if(BC.mesh) BC.mesh.visible=false; BC.on=false; BC.phase=null; BC.a=BC.b=BC.att=null; bcHud.classList.remove('on'); }
function bcPick(k){ const f=BC.a, o=BC.b; if(!BC.opts||!BC.opts.includes(k)) return;
 BC.kind=k; BC.w0=performance.now();
 if(k==='hold'){ BC.phase='hold'; toast('SHIELD UP!','#7fd4ff',700); Snd.block&&Snd.block(); }
 else if(k==='push'){ BC.phase='push'; BC.m=0; BC.pushT=0; BC.cpuRate=rand(.15,1.25);   // a CPU defender: some pushes win, some lose
  if(o.kaiju){ o.energy=Math.max(0,o.energy-20); o._bcCounter=true; o.startBeam(); try{ beamColor(o,o.def.glow); }catch(e){} toast(o.def.name+' PUSHES BACK!','#ff9f43',800); }
  else toast(bcShield(o)?'PUSH IT BACK!':'BLADE UP!','#7fd4ff',700); }
 else if(k==='step'){ const ab=V(o.pos.x-f.pos.x,0,o.pos.z-f.pos.z).normalize(); let side=V(-ab.z,0,ab.x); const I=bcInp(o);
  if(I&&(I.mx||I.mz)&&side.x*I.mx+side.z*I.mz<0) side.multiplyScalar(-1);
  o.takeHit(f,6,0,0,true,{x:ab.x,z:ab.z}); o.inv=Math.max(o.inv,.75); o.kb.x+=side.x*58; o.kb.z+=side.z*58; o._bcSpin=.5; Snd.whoosh&&Snd.whoosh();
  burst(o.pos.clone().add(V(0,3,0)),0xcfe3f5,18,16); toast('SIDESTEP!','#cfe3f5',700); try{ cineCut('sidestep',o,f); }catch(e){}
  News.add&&News.add(`${o.def.name} SPINS OUT OF THE BEAM!`,false,'bc',5); bcEnd('step'); return; }
 bcDraw(); }
// the beam goes through when nobody answers, the shield breaks or the push is lost
function bcLose(why){ const o=BC.b; if(why) toast(why,'#ff5a1a',900); bcEnd('lose'); if(o) o.inv=0; }
function bcWin(){ const f=BC.a, o=BC.b, a=BC.att, pm=1; const ab=V(f.pos.x-o.pos.x,0,f.pos.z-o.pos.z).normalize();
 const end=()=>{ if(f.beamOn) f.stopBeam(); if(a&&f.atk===a){ a.off=a.t; a.dur=Math.min(a.dur,a.t+.3); } };
 if(o.kaiju){ end(); f.takeHit(o,26*pm,115,24,false,{x:ab.x,z:ab.z}); toast(o.def.name+' WINS THE BEAM CLASH!','#ff9f43',1100);
  News.add&&News.add(`${o.def.name} OVERPOWERS ${f.def.name}'S BEAM!`,true,'bc',6); }
 else if(bcShield(o)){ end(); const st=o.chest().addScaledVector(ab,6); const tc=f.chest();
  spawnProj({pos:st,vel:tc.sub(st).normalize().multiplyScalar(150),grav:0,dmg:24,r:5,size:2.2,kb:60,launch:14,owner:o,target:f,color:f.def.glow,trail:true});
  burst(st,f.def.glow,30,26); impact(st,0xffffff,2.6); toast('REFLECTED!','#7fd4ff',1000); News.add&&News.add(`${o.def.name} REFLECTS THE BEAM RIGHT BACK!`,true,'bc',6); }
 else { end(); const st=o.chest().addScaledVector(ab,5); burst(st,0xfff06a,36,30); impact(st,0xffffff,2.2); f.stun=Math.max(f.stun,.7); f.energy=Math.max(0,f.energy-15);
  toast('BATTED AWAY!','#fff06a',1000); News.add&&News.add(`${o.def.name} BATS THE BEAM AWAY!`,true,'bc',6); }
 game.hitStop=Math.max(game.hitStop||0,.12); game.shake=Math.max(game.shake,.6); o.inv=Math.max(o.inv,.4); bcEnd('win'); }

// per real frame: the timer, CPU answers, the struggle meter, the HUD
function bcTick(rdt){ if(!BC.on) return; const f=BC.a, o=BC.b, now=performance.now();
 if(!f||!o||f.dead||o.dead||game.state!=='fight'){ bcEnd('gone'); return; }
 if(!f.beamOn||f.atk!==BC.att){ // the shooter stopped
  if(BC.phase==='hold'){ toast('SHIELD HELD!','#7dff9a',900); News.add&&News.add(`${o.def.name}'S SHIELD HOLDS!`,false,'bc',5); }
  else if(BC.phase==='push'){ toast('DRAW!','#cfe3f5',700); }
  bcEnd('stopped'); return; }
 const I=bcInp(o), human=bcHuman(o);
 if(BC.phase==='choose'){
  if(human){ if(I.dodge>0&&BC.opts.includes('step')){ I.dodge=0; bcPick('step'); return; }
   if((I.punch>0||I.heavy>0||I.special>0||I.medium>0)&&BC.opts.includes('push')){ I.punch=I.heavy=I.special=0; if(I.medium) I.medium=0; bcPick('push'); BC.m+=.14; return; }
   if(I.block&&BC.opts.includes('hold')){ bcPick('hold'); return; } }
  else if(now>=BC.cpuAt){ const k=bcCpuPick(o); if(k){ bcPick(k); return; } BC.cpuAt=1e15; }
  if((now-BC.w0)/1000>=BC_WIN){ bcLose(human?'TOO SLOW!':null); return; } }
 else if(BC.phase==='hold'){ if(human&&!I.block){ bcLose('SHIELD DOWN!'); return; } if(o._bcW<=0){ o.stun=Math.max(o.stun,.5); burst(o.chest(),0x88ccff,30,22); bcLose('SHIELD BROKEN!'); return; } }
 else if(BC.phase==='push'){ BC.pushT+=rdt;
  if(human){ if(I.punch>0||I.heavy>0||I.special>0||I.medium>0){ I.punch=I.heavy=I.special=0; if(I.medium) I.medium=0; BC.m+=.14; } }
  else BC.m+=rdt*BC.cpuRate*(.8+Math.random()*.4);
  if(bcHuman(f)){ const J=bcInp(f); if(J.punch>0||J.heavy>0||J.special>0||J.medium>0){ J.punch=J.heavy=J.special=0; if(J.medium) J.medium=0; BC.m-=.14; } }
  else BC.m-=rdt*.4*(f.kaiju?1+.5*(1-f.hp/f.def.hp):1);
  BC.m=clamp(BC.m,-1,1);
  if(BC.m>=1){ bcWin(); return; } if(BC.m<=-1){ bcLose('OVERPOWERED!'); return; }
  if(BC.pushT>3.5){ const ab=V(o.pos.x-f.pos.x,0,o.pos.z-f.pos.z).normalize(); for(const [x,s] of [[o,1],[f,-1]]){ x.kb.x+=ab.x*s*30; x.kb.z+=ab.z*s*30; }
   if(f.beamOn) f.stopBeam(); if(f.atk===BC.att){ BC.att.off=BC.att.t; } burst(o.chest(),0xffffff,30,24); toast('STALEMATE!','#cfe3f5',900); bcEnd('draw'); return; } }
 bcDraw(); }
function bcCpuPick(o){ const ops=BC.opts; let w=BC.cpu;
 if(w==='auto'){ if(typeof SB!=='undefined'&&SB.dummy==='block'&&o===game.e&&ops.includes('hold')) w='hold';
  else { const r=Math.random(); w=r<.4?'push':(r<.75?'hold':'step'); } }
 if(w==='none') return null; return ops.includes(w)?w:ops[0]; }

function bcDraw(){ if(!BC.on){ bcHud.classList.remove('on'); return; } const o=BC.b, human=bcHuman(o), now=performance.now(); let h='';
 if(BC.phase==='choose'){ const q=Math.max(0,1-(now-BC.w0)/1000/BC_WIN);
  const L={hold:`<span>HOLD <b>${bcKey('block')}</b> SHIELD</span>`, push:`<span>MASH <b>${bcKey('punch')}</b> PUSH BACK</span>`, step:`<span><b>${bcKey('dodge')}</b> SIDESTEP</span>`};
  h=`<div class="t">BEAM INCOMING!</div>`+(human?`<div class="o">${BC.opts.map(k=>L[k]).join('')}</div>`:`<div class="s">${o.def.name} IS ANSWERING...</div>`)+`<div class="bar"><i style="width:${q*100}%"></i></div>`; }
 else if(BC.phase==='hold'){ h=`<div class="t">HOLD IT!</div><div class="bar"><i style="width:${Math.max(0,o._bcW)}%"></i></div><div class="s">SHIELD ${Math.max(0,Math.round(o._bcW))}%</div>`; }
 else if(BC.phase==='push'){ const q=(BC.m+1)/2; h=`<div class="t">BEAM CLASH!</div><div class="bar p"><em style="width:${(1-q)*100}%"></em><i style="width:${q*100}%"></i></div><div class="s">${human?'MASH '+bcKey('punch')+'!':o.def.name+' PUSHES'} · ${BC.a.def.name} ${bcHuman(BC.a)?'(MASH TO PUSH)':''}</div>`; }
 if(bcHud._h!==h){ bcHud.innerHTML=h; bcHud._h=h; } bcHud.classList.add('on'); }

// the clash point: a hot ball where the beams (or beam and shield) meet
function bcMesh(){ if(BC.mesh) return BC.mesh; const g=new THREE.Group();
 const c=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false}));
 const h=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0x7fd4ff,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));
 const sh=new THREE.Mesh(new THREE.SphereGeometry(1,20,14,0,Math.PI*2,0,Math.PI/2.4),new THREE.MeshBasicMaterial({color:0x7fd4ff,transparent:true,opacity:.3,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
 g.add(c,h,sh); g.userData={c,h,sh}; scene.add(g); BC.mesh=g; return g; }

// ---------------- hooks ----------------
{ const oB=FP.updateBeam; FP.updateBeam=function(dt,pm,a){ const o=this.opp;
  if(!BC.on&&BC.enabled&&o&&game.state==='fight'&&bcIsBeam(this.atk)&&a===this.atk&&!a._bc&&!(typeof CINE!=='undefined'&&CINE.on)&&bcWillHit(this)){
   const opts=bcOptions(o); if(opts) bcStart(this,o,a,opts); else a._bc=2; }
  if(!(BC.on&&BC.a===this)) return oB.call(this,dt,pm,a);
  // the defender is answering: the game's beam draws and burns things, but its hit is handled here
  const inv0=o.inv; o.inv=Math.max(inv0,.01); let r; try{ r=oB.call(this,dt,pm,a); } finally{ o.inv=inv0; }
  if(!BC.on) return r;
  const org=V(); this.emitObj().getWorldPosition(org); const oc=o.chest(), ab=oc.clone().sub(org), dist=ab.length(); ab.normalize();
  const flat={x:ab.x,z:ab.z}; const l=Math.hypot(flat.x,flat.z)||1; flat.x/=l; flat.z/=l;
  // keep the beam going while they struggle
  if(BC.phase==='push'&&a.t>a.off-.12){ a.off=a.t+.12; a.dur=Math.max(a.dur,a.off+.2); }
  let cp;   // clash point
  if(BC.phase==='push'&&o.kaiju){ cp=org.clone().lerp(oc,clamp(.5-.42*BC.m,.06,.94)); }
  else cp=oc.clone().addScaledVector(ab,-(4.2*o.scale+(BC.phase==='push'?-1.5*BC.m:0)));
  const len=org.distanceTo(cp); this.beam.inner.scale.z=len; this.beam.outer.scale.z=len;
  // the defender faces the beam and is held in place while answering
  o.yaw=Math.atan2(-flat.x,-flat.z);
  if(BC.phase==='hold'){ const b0=o.blocking; o.blocking=true; o.parryT=-9; try{ o.takeHit(this,12*pm*dt,0,0,true,flat); } finally{ o.blocking=b0; }
   o._bcW-=dt*48*pm; o.kb.x+=flat.x*14*dt; o.kb.z+=flat.z*14*dt; }
  if(BC.phase==='push'){ o.kb.x+=flat.x*(BC.m<0?-BC.m*20:0)*dt; o.kb.z+=flat.z*(BC.m<0?-BC.m*20:0)*dt;
   if(o._bcCounter){ const oo=V(); o.emitObj().getWorldPosition(oo); o.beam.g.visible=true; o.beam.g.position.copy(oo); o.beam.g.lookAt(cp); const ol=oo.distanceTo(cp), w=1+Math.sin(game.time*55)*.15;
    o.beam.inner.scale.set(.55*w,.55*w,ol); o.beam.outer.scale.set(1.6*w,1.6*w,ol); o.beam.ball.scale.setScalar(w); if(o.light){ o.light.position.copy(oo); o.light.intensity=3+Math.random(); } } }
  const M=bcMesh(), U=M.userData, s=BC.phase==='choose'?1.2:2.2+Math.sin(game.time*40)*.3; M.visible=true; M.position.copy(cp); M.lookAt(org);
  U.c.scale.setScalar(s*.6); U.h.scale.setScalar(s*1.5); U.h.material.color.setHex(o._bcCounter?o.def.glow:this.def.glow);
  U.sh.visible=!o.kaiju&&BC.phase!=='choose'; U.sh.scale.setScalar(3.6*o.scale); U.sh.rotation.x=-Math.PI/2; U.sh.material.color.setHex(bcShield(o)?0x7fd4ff:0xfff06a);
  if(Math.random()<.7) burst(cp.clone(),Math.random()<.5?this.def.glow:0xffffff,BC.phase==='push'?5:2,BC.phase==='push'?24:12);
  if(BC.phase==='push') game.shake=Math.max(game.shake,.3);
  return r; }; }
{ const oU=FP.update; FP.update=function(dt,inp,opp){
  if(this._bcSpin>0){ this._bcSpin-=dt; this.spin=(1-Math.max(0,this._bcSpin)/.5)*Math.PI*2; if(this._bcSpin<=0) this.spin=0; }
  if(BC.on&&BC.b===this){ this.stun=Math.max(this.stun,.06); this.atk=null; }
  else if(this._bcW!=null&&this._bcW<100) this._bcW=Math.min(100,this._bcW+dt*8);   // the shield comes back slowly
  return oU.call(this,dt,inp,opp); }; }
{ let last=performance.now(); const oL=loop; loop=function(now){ const rdt=Math.min(.05,(now-last)/1000); last=now;
  if(!game.paused) bcTick(rdt);
  const k=BC.on&&!game.paused&&!((typeof CC!=='undefined')&&CC.slow>performance.now())?(BC_SLOW[BC.phase]||1):1;
  if(k===1) return oL(now);
  const b=game.timeScale, set=b*k; game.timeScale=set; const r=oL(now); if(game.timeScale===set) game.timeScale=b; return r; }; }
{ const oSR=startRound; startRound=function(){ if(BC.on) bcEnd('round'); for(const f of [game.p,game.e]) if(f){ f._bcW=100; f._bcSpin=0; } return oSR.apply(this,arguments); }; }
{ const oR=sbReset; sbReset=function(){ if(BC.on) bcEnd('reset'); for(const f of [game.p,game.e]) if(f){ f._bcW=100; f._bcSpin=0; f.spin=0; } oR(); }; }

// ---------------- TEST: make someone fire their beam ----------------
function bcBeamMove(f){ if(!f||!f.F) return null; const ids=[f.F.L,f.F.K,f.F.M,f.F.J,...((typeof SKILLS!=='undefined'&&SKILLS[f.def.id])||[]).map(s=>s.id)];
 for(const id of ids){ if(id&&(id==='beam'||(MOVES[id]&&MOVES[id].anim==='beam'))) return id; } return null; }
function bcTest(who){ const p=game.p, e=game.e; if(!p||!e) return; sbBase.menuOpen&&sbBase.menuOpen(false); const m=el('sbMenu'); if(m) m.classList.add('hide'); game.paused=false;
 const f=who==='dummy'?e:p, o=f===e?p:e, id=bcBeamMove(f);
 if(!id){ toast(f.def.name+' HAS NO BEAM. PICK INFERNOTH, RAGNAVOX OR VALOR','#ff9f43',1800); return; }
 setTimeout(()=>{ const d=o.pos.clone().sub(f.pos); d.y=0; if(d.length()<30||d.length()>70){ d.normalize(); f.pos.copy(o.pos).addScaledVector(d,-45); }
  f.yaw=Math.atan2(o.pos.x-f.pos.x,o.pos.z-f.pos.z); o.yaw=f.yaw+Math.PI; f.atk=null; f.stun=0; f.energy=100; o.inv=0; o.stun=0; if(o.kaiju) o.energy=Math.max(o.energy,40);   // so a kaiju can show its push-back
  if(f===p) f._sHeld=false; try{ f.startAtk(id); if(typeof rosterSpecial==='function') rosterSpecial(f,id); }catch(x){ console.warn(x); }
  if(!bcOptions(o)) toast(o.def.name+' CAN\'T ANSWER BEAMS (NO SHIELD OR BLADE)','#cfe3f5',1600); },150); }

// ---------------- ⚙ menu: BEAM CLASH (SANDBOX 31) ----------------
const BCS=[['BEAM CLASH','enabled'],['KAIJU PUSH-BACK','kaijuPush']], BCC=[['AUTO','auto'],['HOLD','hold'],['PUSH','push'],['SIDESTEP','step'],['NOTHING','none']];
function bcUI(){ const m=el('sbMenu'); if(!m||m.querySelector('[data-bc]')) return; const kit=el('sbKit'); if(!kit) return;
 const d=document.createElement('div'); d.className='sec';
 d.innerHTML=`<div class="lbl">BEAM CLASH (SANDBOX 31) — a beam about to hit a shield / blade mech or a kaiju slows time: HOLD ${bcKey('block')}, MASH ${bcKey('punch')}, or ${bcKey('dodge')} to sidestep</div>
  <div class="row">${BCS.map((c,i)=>`<button data-bc="${i}">${c[0]}</button>`).join('')}</div>
  <div class="lbl" style="margin-top:5px">THE DUMMY ANSWERS WITH</div><div class="row">${BCC.map(c=>`<button data-bcc="${c[1]}">${c[0]}</button>`).join('')}</div>
  <div class="row" style="margin-top:5px"><button data-bct="dummy">TEST: DUMMY BEAMS YOU</button><button data-bct="me">TEST: YOU BEAM THE DUMMY</button></div>`;
 kit.closest('.sec').parentNode.insertBefore(d,kit.closest('.sec'));
 d.addEventListener('pointerdown',e=>{ const b=e.target.closest('button'); if(!b) return; e.preventDefault(); e.stopPropagation();
  if(b.dataset.bct){ bcTest(b.dataset.bct); return; }
  if(b.dataset.bcc){ BC.cpu=b.dataset.bcc; toast('DUMMY ANSWERS: '+b.textContent,'#ffb347',800); bcSync(); return; }
  const c=BCS[+b.dataset.bc]; BC[c[1]]=!BC[c[1]]; if(!BC.enabled&&BC.on) bcEnd('off'); toast(c[0]+': '+(BC[c[1]]?'ON':'OFF'),'#ffb347',800); bcSync(); }); }
function bcSync(){ document.querySelectorAll('#sbMenu [data-bc]').forEach(b=>b.classList.toggle('on',!!BC[BCS[+b.dataset.bc][1]]));
 document.querySelectorAll('#sbMenu [data-bcc]').forEach(b=>b.classList.toggle('on',b.dataset.bcc===BC.cpu)); }
{ const oS=sbStart; sbStart=function(){ oS(); bcUI(); bcSync(); }; }
{ const oS=sbSync; sbSync=function(){ oS(); bcUI(); bcSync(); }; }
