/* =====================================================================
   SANDBOX 33 (Nov 14, 2026, T052, part 2): HURT LIMBS GET WEAKER, AND HEAL
   His answer Q056: "Yes, hurt limbs get weaker. And have the have recovery unless on realstic mode."
   Uses the T050 limb damage (damage counted on the kit part that was hit: 10% of health = DAMAGED,
   22% = BADLY DAMAGED) and the T061 glow flicker on that limb. All six titans, both sides.
   - HURT ARM: hits that come from that arm do less damage and come out slower (sword = right arm, staff = both).
   - HURT LEG: slower walking and turning.
   - HURT HEAD or BODY: energy charges slower.
   - Starts at DAMAGED, worst at BADLY DAMAGED and past it: about 30% weaker / slower at worst (LW.tune).
   - NORMAL: a limb that is not hit for 4 seconds slowly heals (the scorch and the flicker go away as it heals).
   - REALISTIC (⚙, default OFF): no healing, damage stays for the round.
   Its own file; hooks only FP.takeHit, FP.startAtk, FP.update and the ⚙ menu.
   ===================================================================== */
const LW={on:true, real:false, tune:{start:.10, full:.22, arm:.30, armSlow:.30, leg:.30, core:.30, wait:4, heal:.012}, log:[]};
// tune: start/full = share of max health on one limb; arm/leg/core = worst amount (0.30 = 30%); wait = seconds without a hit
// before it heals; heal = share of max health healed per second on that limb.

function lwHurt(f,limb){ const kb=f&&f.P&&f.P._kb; if(!LW.on||!kb||!kb.dmg) return 0; const r=(kb.dmg[limb]||0)/(f.def.hp||1000), T=LW.tune;
 return r<T.start?0:Math.min(1,(r-T.start)/(T.full-T.start)*.6+.4); }            // DAMAGED = 40% of the worst amount, BADLY = all of it
const lwArm=(f,s)=>lwHurt(f,s<0?'armL':'armR');
function lwLimbOf(f,id){ if(LW_ARMS_ONLY.includes(id)) return 'A'; const k=typeof labLimbFor==='function'?labLimbFor(f,id):null; return k==='sword'?'R':k==='staff'?'B':k==='arms'?'A':null; }
function lwWhichArm(f,at){ const P=f.P||{}, a=V(), b=V(); if(!P.elL||!P.elR||!at) return 0; P.elL.getWorldPosition(a); P.elR.getWorldPosition(b); return a.distanceToSquared(at)<b.distanceToSquared(at)?-1:1; }

// weaker hits from a hurt arm
{ const oH=FP.takeHit; FP.takeHit=function(src,dmg,kb,launch,cont,dir){
  if(LW.on&&src&&src.def&&src.atk&&src!==this&&dmg>0){ const k=lwLimbOf(src,src.atk.id);
   if(k){ const w=k==='B'?Math.max(lwArm(src,-1),lwArm(src,1)):k==='R'?lwArm(src,1):lwArm(src,lwWhichArm(src,this.chest()));
    if(w>0){ dmg*=1-LW.tune.arm*w; LW.last={by:src.def.id,move:src.atk.id,cut:+(LW.tune.arm*w).toFixed(2)}; } } }
  return oH.call(this,src,dmg,kb,launch,cont,dir); }; }
// slower hits from a hurt arm (the light combo swaps arms each hit: hit 1 right, hit 2 left ...)
{ const oS=FP.startAtk; FP.startAtk=function(id){ const r=oS.apply(this,arguments); const A=this.atk;
  if(LW.on&&A&&A.id===id&&id!=='ultimate'){ const k=lwLimbOf(this,id); if(k){ const side=k==='R'?1:k==='B'?0:(A.side||1);
    const w=side===0?Math.max(lwArm(this,-1),lwArm(this,1)):lwArm(this,side); if(w>0){ const m=1+LW.tune.armSlow*w; A.dur*=m; if(A.hitAt!=null) A.hitAt*=m; A.lwSlow=+m.toFixed(2); } } }
  return r; }; }
// slower walk and turn (hurt leg), slower energy charge (hurt head / body); healing in NORMAL mode
{ const oU=FP.update; FP.update=function(dt,inp,opp){ const kb=this.P&&this.P._kb;
  if(!LW.on||!kb||!kb.dmg) return oU.call(this,dt,inp,opp);
  const leg=Math.max(lwHurt(this,'legL'),lwHurt(this,'legR')), core=Math.max(lwHurt(this,'head'),lwHurt(this,'body')), y0=this.yaw, e0=this.energy;
  const k=1-LW.tune.leg*leg, F=leg>0?this.F:null, sp0=F&&F.speed;
  if(F&&sp0) F.speed=sp0*k;                                             // walking speed only (knockback, rolls and dashes keep theirs); put back right after
  let r; try{ r=oU.call(this,dt,inp,opp); } finally{ if(F&&sp0) F.speed=sp0; }
  if(leg>0&&!this.atk&&!(this.rollT>0)&&!this.dead&&y0!=null&&this.yaw!=null){ const d=angDiff(y0,this.yaw); this.yaw=y0+d*k; }
  if(core>0&&this.energy>e0&&!SB.infEn) this.energy=e0+(this.energy-e0)*(1-LW.tune.core*core);
  this.lwNow={leg:+(LW.tune.leg*leg).toFixed(2),core:+(LW.tune.core*core).toFixed(2),armL:+(LW.tune.arm*lwArm(this,-1)).toFixed(2),armR:+(LW.tune.arm*lwArm(this,1)).toFixed(2)};
  lwHeal(this,kb,dt);
  return r; }; }
const lwDark={};
function lwMat(m,st){ if(!st) return m; const k=m.uuid+'|'+st; if(!lwDark[k]){ const c=m.clone(); c.color.multiplyScalar(st>1?.38:.62); c.flatShading=true; c.userData.kbDark=st; lwDark[k]=c; } return lwDark[k]; }
function lwHeal(f,kb,dt){ kb.lwSeen=kb.lwSeen||{}; kb.lwHitT=kb.lwHitT||{}; const now=game.time;
 for(const limb in kb.dmg){ const d=kb.dmg[limb]||0; if(d>(kb.lwSeen[limb]||0)+.01) kb.lwHitT[limb]=now;
  if(!LW.real&&d>0&&game.state==='fight'&&now-(kb.lwHitT[limb]==null?now:kb.lwHitT[limb])>LW.tune.wait){
   const nd=Math.max(0,d-f.def.hp*LW.tune.heal*dt); kb.dmg[limb]=nd; const r=nd/(f.def.hp||1000), st=r>=.22?2:r>=.1?1:0;
   if(st<(kb.stage[limb]||0)){ kb.stage[limb]=st; for(const g of kb.limbG[limb]||[]) g.traverse(m=>{ if(m.isMesh&&m.userData.kbBase) m.material=lwMat(m.userData.kbBase,st); });
    if(f.isPlayer||f===game.e) toast(f.def.name+': '+(KB_LIMB_NAME[limb]||limb)+(st?' HEALING':' HEALED'),'#9dffb0',900); } }
  kb.lwSeen[limb]=kb.dmg[limb]; } }
// a new round starts clean
{ const oR=startRound; startRound=function(){ const r=oR.apply(this,arguments); for(const f of [game.p,game.e]){ const kb=f&&f.P&&f.P._kb; if(kb&&kb.dmg){ kb.lwSeen={}; kb.lwHitT={}; } } return r; }; }

/* ---------- ⚙ menu ---------- */
const LWSW=[['HURT LIMBS GET WEAKER',()=>LW.on,v=>{ LW.on=v; }],['REALISTIC (NO HEALING)',()=>LW.real,v=>{ LW.real=v; }],
 ['TEST: HURT MY ARM',()=>false,()=>lwTest('armR')],['TEST: HURT MY LEG',()=>false,()=>lwTest('legL')],['TEST: HURT MY BODY',()=>false,()=>lwTest('body')]];
function lwTest(limb){ const f=game.p, kb=f&&f.P&&f.P._kb; if(!kb||!KB.limbDmg) return; const lb=kb.limbG[limb]?limb:Object.keys(kb.limbG).find(k=>k.startsWith(limb.slice(0,3)))||limb; KB.limbDmg(f,kb,lb,f.def.hp*.25); }
function lwUI(){ const m=el('sbMenu'); if(!m||m.querySelector('[data-lw]')) return; const kb=m.querySelector('[data-kb]'); const sec=kb&&kb.closest('.sec'); if(!sec) return;
 const d=document.createElement('div'); d.className='sec';
 d.innerHTML=`<div class="lbl">HURT LIMBS (SANDBOX 33) · hurt arm = weaker, slower hits · hurt leg = slower walk and turn · hurt head/body = slower energy · heals after ${LW.tune.wait}s unless REALISTIC</div><div class="row">${LWSW.map((c,i)=>`<button data-lw="${i}">${c[0]}</button>`).join('')}</div>`;
 sec.parentNode.insertBefore(d,sec.nextSibling);
 d.addEventListener('pointerdown',e=>{ const b=e.target.closest('button'); if(!b) return; e.preventDefault(); e.stopPropagation(); const c=LWSW[+b.dataset.lw];
  if(+b.dataset.lw<2){ const v=!c[1](); c[2](v); toast(c[0]+': '+(v?'ON':'OFF'),'#9dffb0',800); } else c[2](); lwSync(); }); }
function lwSync(){ document.querySelectorAll('#sbMenu [data-lw]').forEach(b=>{ const i=+b.dataset.lw; if(i<2) b.classList.toggle('on',!!LWSW[i][1]()); }); }
{ const oS=sbStart; sbStart=function(){ oS(); lwUI(); lwSync(); }; }
{ const oS=sbSync; sbSync=function(){ oS(); lwUI(); lwSync(); }; }
