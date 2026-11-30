/* =====================================================================
   SANDBOX 37 (Nov 30, 2026): LOCK-UP + THROWS. Sandbox only, needs CORE 2 on.
   MajorasPride: "slow, realistic throws", "big throw through city monster game" (Pacific Rim, Godzilla).
   GRAB right in front of the rival, both on the ground = the two titans LOCK UP (collar and elbow).
   - STRUGGLE: mash any attack button. The bar shows who is winning. Whoever is ahead shoves the other
     backward through the city (buildings behind them break).
   - WIN (bar full, or ahead when the 3.2 s are up): a slow HEAVE. The winner lifts the rival overhead, turns
     toward the nearest building and throws them through it.
   - Even when time is up: BREAK, both pushed apart.
   Farther away, GRAB is still each titan's own grab move (unchanged). CPU titans start lock-ups too.
   ===================================================================== */
const LK={on:true, s:null, dur:3.2, heave:1.15};
C2_SW.push(['LOCK-UP + THROWS',()=>LK.on,v=>{ LK.on=v; }]);
MOVES.c2lock={name:'Lock-Up',dur:99,moveMul:0}; MOVES.c2heave={name:'Titan Throw',dur:99,moveMul:0};
POSES.c2lock=(k,p,e,f,a)=>{ const w=Math.sin(game.time*9)*.07; k.armL=-1.35+w; k.armR=-1.35-w; k.elL=k.elR=-.5; k.lean=.3+(a.push||0)*.14; };
POSES.c2heave=(k,p,e,f,a)=>{ const q=Math.min(1,a.q/.6), out=a.q>.8; k.armL=k.armR=out?-1:lerp(-1.35,-2.9,q); k.elL=k.elR=-.2; k.lean=out?.45:lerp(.3,-.25,q); };

function lkHuman(f){ return f.isPlayer&&!f.pilot||(game.vs2&&f===game.e); }
function lkIdle(f){ return f===game.e&&!game.vs2&&SB.dummy!=='fight'; }   // the STAND / BLOCK dummy
function lkCan(f){ const o=f.opp; if(!o||f.dead||o.dead||f.stun>0||game.state!=='fight'||f.rollT>0||f.grabbedBy||o.grabbedBy||o.hidden||o.flying||f.held||CINE.on) return false;
 if(f.atk&&!LIGHT.includes(f.atk.id)&&f.atk.id!==f.F.J) return false;
 if(game.time<(f._lkCd||0)||game.time<(o._lkCd||0)) return false;
 if(f.pos.y-(f._floor||0)>2||o.pos.y-(o._floor||0)>2) return false;
 const dx=o.pos.x-f.pos.x, dz=o.pos.z-f.pos.z;
 return Math.hypot(dx,dz)<f.radius()+o.radius()+4.5&&Math.abs(angDiff(f.yaw,Math.atan2(dx,dz)))<1.1; }
function lkStart(a,b){ const dx=b.pos.x-a.pos.x, dz=b.pos.z-a.pos.z, d=Math.hypot(dx,dz)||1;
 const S=LK.s={a,b,t:0,push:0,ph:'lock',dx:dx/d,dz:dz/d,mx:(a.pos.x+b.pos.x)/2,mz:(a.pos.z+b.pos.z)/2,gap:a.radius()+b.radius()+1.5,sm:0};
 for(const f of [a,b]){ if(f.beamOn) f.stopBeam(); if(f.held) f.dropHeld(); f.blocking=false; f.spin=0; f.kb.set(0,0,0); f.atk={id:'c2lock',t:0,dur:99,push:0}; }
 Snd.grab(); Snd.thud(); game.shake=Math.max(game.shake,.7); C2.stop(.1); ring(S.mx,2,S.mz,12,0xffffff,.3); dust(S.mx,S.mz,6,8); banner('LOCK-UP!',700); lkBar(true); }
function lkEnd(){ const S=LK.s; if(!S) return; LK.s=null; lkBar(false);
 for(const f of [S.a,S.b]){ if(f.atk&&(f.atk.id==='c2lock'||f.atk.id==='c2heave')) f.atk=null; if(f.grabbedBy===S.a||f.grabbedBy===S.b) f.grabbedBy=null; f._lkCd=game.time+2.5; } }
// how hard a titan pushes this frame (bar units)
function lkMash(f,dt){ const I=f.inp||{}; let n=0;
 if(lkHuman(f)){ for(const k of ['punch','heavy','special','grab']) if(I[k]>0){ I[k]=0; n+=.085; } }
 else if(lkIdle(f)) n=SB.dummy==='block'?dt*.12:0;
 else n=dt*(.3+.25*Math.random())*(game.cfg&&game.cfg.dmg||1);
 return n*(f.kaiju?1.1:1); }
function lkTick(S,dt){ const a=S.a, b=S.b; S.t+=dt;
 if(a.dead||b.dead||game.state!=='fight'||!LK.on||!C2.on) return lkEnd();
 if(S.ph==='lock'){
  S.push=clamp(S.push+lkMash(a,dt)-lkMash(b,dt),-1,1); a.atk.push=S.push; b.atk.push=-S.push;
  const v=S.push*7*dt; S.mx+=S.dx*v; S.mz+=S.dz*v;
  const r=Math.hypot(S.mx,S.mz), lim=ARENA-S.gap; if(r>lim){ S.mx*=lim/r; S.mz*=lim/r; }
  S.sm-=dt; if(S.sm<=0&&Math.abs(S.push)>.15){ S.sm=.22; const s=Math.sign(S.push), L=s>0?b:a;      // the one being shoved backs through buildings
   smash(L.pos.x+S.dx*s*4,L.pos.z+S.dz*s*4,L.radius()+3,0,S.dx*s,S.dz*s,6,22+30*Math.abs(S.push)); dust(L.pos.x,L.pos.z,3,2); }
  game.shake=Math.max(game.shake,.1+.12*Math.abs(S.push)); lkBarSet(S);
  const done=Math.abs(S.push)>=1||S.t>=LK.dur;
  if(done&&Math.abs(S.push)<.15){ for(const [x,s] of [[a,-1],[b,1]]){ x.kb.x+=S.dx*s*38; x.kb.z+=S.dz*s*38; x.stun=Math.max(x.stun,.35); } toast('BREAK!','#ffffff',700); Snd.block(); return lkEnd(); }
  if(done){ const W=S.push>0?a:b, L=W===a?b:a; S.ph='heave'; S.t=0; S.W=W; S.L=L; lkBar(false);
   // aim at the nearest standing building (that is the point: through the city). None near = straight ahead.
   let best=null, bd=90; for(const c of city){ if(!c.alive) continue; const d=Math.hypot(c.x-W.pos.x,c.z-W.pos.z); if(d>W.radius()+6&&d<bd){ bd=d; best=c; } }
   S.aim=best?Math.atan2(best.x-W.pos.x,best.z-W.pos.z):W.yaw;
   W.atk={id:'c2heave',t:0,dur:99,q:0}; L.atk=null; L.grabbedBy=W; L.kb.set(0,0,0);
   if(W.kaiju) Snd.roar(); else Snd.mech(); Snd.grab(); if(lkHuman(W)||lkHuman(L)) toast(lkHuman(W)?'YOU WON THE LOCK-UP!':'OUT-MUSCLED!','#ffd43b',900); } }
 else { const W=S.W, L=S.L, H=LK.heave*C2.slow, q=S.t/H; if(W.atk&&W.atk.id==='c2heave') W.atk.q=q; else return lkEnd();   // the winner got hit out of it
  W.yaw+=angDiff(S.aim,W.yaw)*Math.min(1,dt*4.5);
  const fx=Math.sin(W.yaw), fz=Math.cos(W.yaw);
  if(q<.8){ if(L.grabbedBy!==W) return lkEnd(); const k=ez(Math.min(1,q/.6)); L.pos.set(W.pos.x+fx*4*W.scale,W.pos.y+lerp(1,11*W.scale,k),W.pos.z+fz*4*W.scale); L.vy=0; L.stun=.5; L.kb.set(0,0,0); L.yaw=W.yaw+Math.PI; game.shake=Math.max(game.shake,.12); }
  else if(!S.out){ S.out=1; if(L.grabbedBy===W){ L.grabbedBy=null; const pm=W.F.power*(W.isPlayer?1:game.cfg.dmg);
    L.takeHit(W,20*pm,95*C2.fly,18,false,{x:fx,z:fz}); L._c2fly=game.time; L._c2pow=3;   // a throw plows through about three buildings
    if(HV.flying) HV.slowT=Math.max(HV.slowT,.4); HV.punch=Math.max(HV.punch,1.6); hvBass(1.6); hvRumble(80); Snd.whoosh();
    banner('THROWN THROUGH THE CITY!',900); News.add(`${W.def.name} WINS THE LOCK-UP AND THROWS ${L.def.name} THROUGH THE CITY!`,true,'gthrow',6); } }
  if(q>=1) lkEnd(); } }

// GRAB up close = lock-up (CPU titans in a real fight go for it now and then)
{ const o=v8Input; v8Input=function(f,inp,dt){
  if(LK.on&&C2.on&&!LK.s){ const want=inp.grab>0||(!lkHuman(f)&&!lkIdle(f)&&f.cpu&&Math.random()<dt*.35);
   if(want&&lkCan(f)){ inp.grab=0; lkStart(f,f.opp); return; } }
  return o(f,inp,dt); }; }
// while locked: the game still runs the titan (timers, animation), then the lock decides where it stands
{ const oU=FP.update; FP.update=function(dt,inp,opp){ const S=LK.s;
  if(!S||(this!==S.a&&this!==S.b)) return oU.call(this,dt,inp,opp);
  this.inp=inp; this.opp=opp; if(this===S.a) lkTick(S,dt);
  if(LK.s!==S) return oU.call(this,dt,inp,opp);
  if(S.ph==='heave'&&this===S.L) return oU.call(this,dt,inp,opp);        // carried: the game's own "grabbed" handling
  const m0=inp.mx, z0=inp.mz, b0=inp.block; for(const k of BUFF) inp[k]=0; inp.mx=inp.mz=0; inp.block=false;   // lkMash already counted the presses
  const x=this.pos.x, z=this.pos.z, yaw=this.yaw; this.stun=0;
  const r=oU.call(this,dt,inp,opp);
  inp.mx=m0; inp.mz=z0; inp.block=b0;
  if(LK.s===S&&this.atk&&(this.atk.id==='c2lock'||this.atk.id==='c2heave')){
   if(S.ph==='lock'){ const s=this===S.a?-1:1; this.pos.x=S.mx+S.dx*s*S.gap/2; this.pos.z=S.mz+S.dz*s*S.gap/2; this.yaw=Math.atan2(-S.dx*s,-S.dz*s); }
   else { this.pos.x=x; this.pos.z=z; }
   this.kb.set(0,0,0); this.root.position.x=this.pos.x; this.root.position.z=this.pos.z; this.root.rotation.y=this.yaw; }
  else if(LK.s===S&&S.ph==='lock') lkEnd();                              // someone was knocked out of the lock
  return r; }; }

// the struggle bar
function lkBar(on){ let d=el('lkBar'); if(!d){ d=document.createElement('div'); d.id='lkBar';
  d.style.cssText="position:fixed;left:50%;top:17%;transform:translateX(-50%);z-index:24;width:min(64vw,420px);text-align:center;font:12px/1.4 'Russo One',sans-serif;letter-spacing:1px;color:#fff;pointer-events:none;text-shadow:0 1px 3px #000";
  d.innerHTML='<div id="lkTxt">LOCK-UP! MASH ATTACK</div><div style="height:12px;border:2px solid #fff;border-radius:7px;background:#ff6b6b;overflow:hidden"><div id="lkFill" style="height:100%;width:50%;background:#7fd4ff"></div></div>'; document.body.appendChild(d); }
 d.style.display=on?'block':'none'; }
function lkBarSet(S){ const mine=S.b===game.p?-S.push:S.push, f=el('lkFill'); if(f) f.style.width=(50+50*mine)+'%'; }   // blue = you
