/* =====================================================================
   SANDBOX 36 (Nov 30, 2026): CORE 2, the new combat core. Sandbox only.
   MajorasPride: "change the fighting engine" > swap the combat core, keep everything else (titans, city,
   camera, ultimates). "slow, realistic throws and punches, the feel of giants going through the city."
   Before: how a hit felt was decided by a stack of patches (combo feel, hit-pause fix, heavy feel), each one
   wrapping the last. Now ONE MOVE SHEET decides it. Every move of every titan has its own row:
     wind   how much longer the wind-up takes (1 = the move's own speed)
     rec    recovery after the hit; whiff = extra recovery when it misses (commitment)
     dmg / kb / ln   damage, push and launch multipliers
     stop / shake    hit pause (seconds) and camera shake
     lean   how far the body loads back before the hit and follows through after
     armor  1 = light hits don't knock you out of this move's wind-up
   A row = its class row (light / medium / heavy) x its titan's weight x its own tuning (C2_TUNE).
   Three dials scale the whole sheet: SLOWER (wind-up), HEAVIER (pause + shake), FARTHER (push).
   Also here: COUNTER HIT (catch them winding up = they go flying) and THROUGH THE CITY (a titan sent
   flying plows through buildings instead of stopping on them).
   CORE 2 off = the game's own feel (v8.5), to compare.
   ===================================================================== */
const C2={on:true, slow:1, weight:1, fly:1, rows:{}, _mute:false};
const C2_CLASS={
 light: {wind:1,   rec:1,    whiff:1,   dmg:.85, kb:1,   ln:1,   stop:.03, shake:.45, lean:0,   armor:0},
 medium:{wind:1.2, rec:1.05, whiff:1.1, dmg:1,   kb:1.1, ln:1,   stop:.06, shake:.9,  lean:.06, armor:0},
 heavy: {wind:1.5, rec:1.15, whiff:1.4, dmg:1.2, kb:1.3, ln:1.1, stop:.12, shake:1.4, lean:.11, armor:1}};
// how much mass each titan carries (multiplies its rows)
const C2_TITAN={infernoth:{wind:1.12,kb:1.15,stop:1.15,shake:1.15}, ashvin:{wind:.95,kb:.95}, voidmaw:{wind:1.08,kb:1.1}};
// per-move tuning on top ("!" = the last hit of a combo string)
const C2_TUNE={
 'valor:vbash':{kb:1.4,stop:.09}, 'valor:swordthrust':{wind:1.35,kb:1.5}, 'valor:risingslash':{ln:1.2},
 'valor:bjab':{wind:.95,stop:.025}, 'valor:thook':{wind:1.3,stop:.1,kb:1.3}, 'valor:bjab!':{kb:1.7,stop:.14},
 'valor:vslash!':{kb:1.7,stop:.14},
 'infernoth:ktailwhip':{wind:1.45,kb:1.6,stop:.12,shake:1.3}, 'infernoth:kjaw':{wind:1.6}, 'infernoth:kstomp':{wind:1.5,stop:.14,shake:1.8},
 'infernoth:kbite!':{kb:1.7,stop:.15,shake:1.6},
 'ashvin:asSlam':{wind:1.4,stop:.13,shake:1.5}, 'ashvin:amSpike':{wind:1.6,ln:1.25},
 'ashvin:amLight':{wind:1.15,dmg:.95,stop:.045}, 'ashvin:asLight!':{kb:1.6}, 'ashvin:amLight!':{kb:1.7,stop:.14}};
const C2_SKIP=['ultimate','super','stance','grabthrow','c2lock','c2heave'];

function c2Make(defId,id,cls,end){ const key=defId+':'+id+(end?'!':''), r=Object.assign({cls,id,key},C2_CLASS[cls]), T=C2_TITAN[defId], U=C2_TUNE[key];
 if(T) for(const k in T) r[k]*=T[k];
 if(U) Object.assign(r,U);
 return C2.rows[key]=r; }
// every move a titan owns gets its row up front (so the sheet in the menu is complete)
function c2Build(def){ if(!def||!def.stances) return; const slot={J:'light',M:'medium',K:'heavy',L:'medium',air:'heavy'}, add=(id,cls,end)=>{ if(MOVES[id]&&!C2.rows[def.id+':'+id+(end?'!':'')]) c2Make(def.id,id,cls,end); };
 def.stances.forEach((F,i)=>{ for(const k in slot) if(F[k]){ add(F[k],slot[k]); if(HEAVYSET[F[k]]) HEAVYSET[F[k]].forEach(x=>add(x,'heavy')); }
  const T=STRINGS[def.id+':'+i]; if(T) for(const k in T){ const e=T[k]; if(e.end) add(e.id,'heavy',true); else add(e.id,k.endsWith('H')?'heavy':k.endsWith('M')?'medium':'light'); } });
 const sk=(SKILLS[def.id]||[]).concat(...((typeof SKILLS_ST!=='undefined'&&SKILLS_ST[def.id])||[])); sk.forEach(S=>S&&add(S.id,'medium')); }
function c2Live(f,a){ return C2.on&&a&&f&&f.def&&f!==HZ&&!CINE.on&&!C2_SKIP.includes(a.id)&&!!MOVES[a.id]; }
function c2Row(f,a){ return C2.rows[f.def.id+':'+a.id+(a.end?'!':'')]||c2Make(f.def.id,a.id,a.end?'heavy':feelClass({atk:a,F:f.F}),a.end); }
function c2WindingUp(f){ const a=f.atk; return c2Live(f,a)&&a.hitAt!=null&&!a.hit&&a.t<a.hitAt; }

// ---- Core 2 owns the hit pause: while it handles a hit, the game's own (stacking) pause setters are muted ----
{ const d=Object.getOwnPropertyDescriptor(game,'hitStop');
  Object.defineProperty(game,'hitStop',{configurable:true, get:d.get, set(v){ if(C2._mute&&v>d.get.call(game)) return; d.set.call(game,v); }});
  C2.stop=v=>{ const on=FLOW.on; FLOW.on=false; d.set.call(game,Math.max(d.get.call(game),v)); FLOW.on=on; }; }

// ---- timing: wind-up, recovery and whiff recovery come from the row ----
{ const oU=FP.updateAtk; FP.updateAtk=function(dt){ const a=this.atk;
  if(!c2Live(this,a)||a.hitAt==null) return oU.call(this,dt);
  const r=c2Row(this,a), before=a.t, k=a.t<a.hitAt?1/(r.wind*C2.slow):1/(r.rec*(a.landed?1:r.whiff));
  oU.call(this,dt*k);
  if(this.atk===a&&before<a.hitAt&&a.t>=a.hitAt&&r.lean) this._ft={t:0,big:r.lean/.11}; }; }   // follow-through starts

// ---- the hit: damage, push, pause, shake, armor, counter hit ----
{ const oTH=FP.takeHit; FP.takeHit=function(src,dmg,kb,launch,cont,dir){
  const a=src&&src.atk;
  if(cont||!c2Live(src,a)||Math.hypot(src.pos.x-this.pos.x,src.pos.z-this.pos.z)>34*(src.scale||1)) return oTH.call(this,src,dmg,kb,launch,cont,dir);   // far away = a projectile, not this move
  const r=c2Row(src,a), mine=this.atk, mr=c2WindingUp(this)?c2Row(this,mine):null, hp0=this.hp, s0=game.shake||0, st0=this.stun;
  const armored=mr&&mr.armor&&r.cls==='light', counter=mr&&!armored&&r.cls!=='light'&&!this.blocking;
  dmg*=r.dmg; kb*=r.kb*C2.fly; if(launch) launch*=r.ln;
  if(counter){ dmg*=1.15; kb=Math.max(kb*1.5,62); launch=Math.max(launch||0,14); }
  C2._mute=true; let ret; try{ ret=oTH.call(this,src,dmg,kb,launch,cont,dir); } finally{ C2._mute=false; }
  if(this.hp>=hp0) return ret;
  const blk=this.blocking, huge=kb>=60||launch>=20, w=C2.weight;
  C2.stop((blk?.4:1)*r.stop*w*(huge?1.4:1));
  const ds=(game.shake||0)-s0; if(ds>0) game.shake=s0+ds*r.shake*w;
  if(armored&&!this.dead){ this.atk=mine; this.stun=st0; }                       // heavy wind-up shrugs off a light hit
  const seen=src===game.p||this===game.p||game.vs2;
  if(!blk&&(r.cls==='heavy'||huge)){ HV.punch=Math.max(HV.punch,huge?1.6:1); hvBass(huge?1.6:1); if(seen) hvRumble(huge?70:40); } else if(seen) hvRumble(r.cls==='medium'?18:8);
  if(huge&&!blk){ this._c2fly=game.time; this._c2pow=1.6; if(HV.flying) HV.slowT=Math.max(HV.slowT,.28); }
  if(counter&&!this.dead&&seen) toast('COUNTER HIT!','#ff6b6b',800);
  return ret; }; }

// ---- THROUGH THE CITY: a titan sent flying plows through what it hits ----
{ const oB=bContact; bContact=function(f,b,dt){
  if(C2.on&&f._c2fly!=null&&game.time-f._c2fly<1.4&&f.kb&&f.kb.length()>13&&b.alive&&b.h<f.chest().y*3){ const l=f.kb.length();
   if(bHit(b,(f._c2pow||1.6)*l*C2.fly,f.kb.x/l,f.kb.z/l,f.pos.y+4,f,f.pos.x,f.pos.z)){ f.kb.multiplyScalar(.72); game.shake=Math.max(game.shake,.9); hvBass(1.3); hvRumble(50);
    if(HV.flying) HV.slowT=Math.max(HV.slowT,.25); toast('THROUGH THE BUILDING!','#ffb347',900); return true; } }
  return oB(f,b,dt); }; }

// ---- the body shows the weight: lean back loading the hit, lean in through it ----
{ const oA=v8Anim; v8Anim=function(f,dt){ oA(f,dt); if(!f.root||CINE.on) return;
  let off=0; const a=f.atk;
  if(C2.on&&!f.grabbedBy&&!f.flying){
   if(c2WindingUp(f)){ const r=c2Row(f,a); if(r.lean) off=-r.lean*Math.sin(Math.min(1,a.t/a.hitAt)*Math.PI*.5); }
   if(f._ft){ f._ft.t+=dt; const q=f._ft.t/.32; if(q>=1) f._ft=null; else off+=Math.sin(q*Math.PI)*.14*f._ft.big; } }
  f.root.rotation.x+=off-(f._c2Off||0); f._c2Off=off; }; }

// ---- ⚙ menu: CORE 2 switch, dials, and the move sheet for whoever you play ----
const C2_DIALS=[['SLOWER','slow'],['HEAVIER','weight'],['FARTHER','fly']];
function c2UI(){ const m=el('sbMenu'); if(!m||el('c2Sec')) return; const kit=el('sbKit'); if(!kit) return;
 const d=document.createElement('div'); d.className='sec'; d.id='c2Sec';
 d.innerHTML=`<div class="lbl">CORE 2 (NEW · SANDBOX 36) — one move sheet runs every hit</div>
  <div class="row" id="c2Sw"></div>
  <div class="row">${C2_DIALS.map(c=>`<span style="margin-right:10px;white-space:nowrap">${c[0]} <button data-c2d="${c[1]}" data-s="-1">−</button> <b data-c2v="${c[1]}"></b> <button data-c2d="${c[1]}" data-s="1">+</button></span>`).join('')}</div>
  <div class="lbl" style="margin-top:6px">MOVE SHEET (tap L/M/H to change a move's class · − + changes its wind-up)</div><div id="c2Sheet" style="font-size:11px;line-height:1.9"></div>`;
 kit.closest('.sec').parentNode.insertBefore(d,kit.closest('.sec'));
 d.addEventListener('pointerdown',e=>{ const b=e.target.closest('button'); if(!b) return; e.preventDefault(); e.stopPropagation(); const D=b.dataset;
  if(D.c2sw){ const S=C2_SW.find(s=>s[0]===D.c2sw); S[2](!S[1]()); toast(S[0]+': '+(S[1]()?'ON':'OFF'),'#7fd4ff',800); }
  else if(D.c2d){ C2[D.c2d]=clamp(Math.round((C2[D.c2d]+.1*D.s)*10)/10,.5,2); }
  else if(D.c2c){ const r=C2.rows[D.c2c], n=['light','medium','heavy'][(['light','medium','heavy'].indexOf(r.cls)+1)%3]; c2Make(r.key.split(':')[0],r.id,n,r.key.endsWith('!')); }
  else if(D.c2w){ const r=C2.rows[D.c2w]; r.wind=clamp(Math.round((r.wind+.1*D.s)*100)/100,.6,3); }
  c2Sync(); }); }
const C2_SW=[['CORE 2',()=>C2.on,v=>{ C2.on=v; }]];   // lock-up and brace + clash add their switches here
function c2Sync(){ const sw=el('c2Sw'); if(!sw) return;
 sw.innerHTML=C2_SW.map(s=>`<button data-c2sw="${s[0]}" class="${s[1]()?'on':''}">${s[0]}</button>`).join('');
 document.querySelectorAll('[data-c2v]').forEach(b=>b.textContent='×'+C2[b.dataset.c2v].toFixed(1));
 const p=game.p, sh=el('c2Sheet'); if(!p||!sh) return; c2Build(p.def);
 sh.innerHTML=Object.values(C2.rows).filter(r=>r.key.startsWith(p.def.id+':')).map(r=>`<div><button data-c2c="${r.key}" style="min-width:26px;padding:2px 5px">${r.cls[0].toUpperCase()}</button> ${MOVES[r.id].name}${r.key.endsWith('!')?' (combo ender)':''} · wind <button data-c2w="${r.key}" data-s="-1" style="padding:2px 6px">−</button> ×${r.wind.toFixed(2)} <button data-c2w="${r.key}" data-s="1" style="padding:2px 6px">+</button> · push ×${r.kb.toFixed(2)} · pause ${r.stop.toFixed(2)}s</div>`).join(''); }
{ const oS=sbStart; sbStart=function(){ oS(); for(const f of [game.p,game.e]) if(f) c2Build(f.def); c2UI(); c2Sync(); }; }
{ const oS=sbSync; sbSync=function(){ oS(); c2UI(); c2Sync(); }; }
