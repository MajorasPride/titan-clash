/* =====================================================================
   SANDBOX 32 (Nov 13, 2026, ticket T061): NIGHT-FIGHT GLOW. Sandbox only, the game file is not touched.
   His words: "city is looking a little bright aint it? I like it more dark" and "have our characters have like a glow
   like they have lights or their elements / plates on their bodies or something shining".
   1. DARK NIGHT   at NIGHT the sky goes black, the moon, sky light and the old warm street light drop, the fog darkens.
                   The city kit's signs, billboards and windows are unlit (MeshBasic) so they stay bright: the light is at
                   street level, on the buildings. Applied only while drawing, so nothing else in the game sees it.
   2. TITAN GLOW   every titan is a light source: a glow light in its element colour lights the street around it, its
                   glow parts (eyes, crystals, fire, visors) get brighter, and glow dots sit on the outside of its kit
                   parts. Mechs: light strips in their glow colour, a white visor/head light, red and green running
                   lights on the shoulders that blink. Kaiju: element-coloured vein lights that pulse down the body and tail.
   3. REACTS       brighter while charging a beam, a super or an ultimate (the game's own charge glow, made stronger);
                   a damaged limb's lights flicker (scorched) or sputter and drop out (badly scorched), from the T050 limb damage.
   4. SETTINGS     ⚙ NIGHT GLOW (SANDBOX 32): NIGHT LOOK, GLOW DOTS, LOW (phones: bloom and glow lights off),
                   NIGHT DARKNESS and GLOW STRENGTH sliders (default = dark).
   Dusk and dawn (Sandbox 28) are left as they were. Our own designs only.
   Hooks: render, v8Dress, FP.setGlow, FP.update, the ⚙ menu.
   ===================================================================== */
const NG={on:true, dots:true, low:false, dark:.85, glow:1, list:[]};

function ngNight(){ return NG.on&&game.mode==='match'&&!(typeof WTH!=='undefined'&&WTH.tod&&WTH.tod!=='night'); }

// ---------------- 1. dark night (only while drawing) ----------------
{ const oR=render; const black=new THREE.Color(0x010205), fogN=new THREE.Color(0x05060c), sb=new THREE.Color(), sf=new THREE.Color();
  render=function(){ if(!ngNight()) return oR();
   const d=NG.dark, x0=renderer.toneMappingExposure, h0=hemi.intensity, m0=moon.intensity, w0=typeof warm!=='undefined'?warm.intensity:0, bl=typeof WTH!=='undefined'?WTH.bloom:null;
   sb.copy(scene.background); if(scene.fog) sf.copy(scene.fog.color);
   hemi.intensity=h0*(1-.88*d); moon.intensity=m0*(1-.9*d); if(typeof warm!=='undefined') warm.intensity=w0*(1-.9*d); renderer.toneMappingExposure=x0*(1-.45*d);   // signs and glow parts are not tone mapped, so they stay bright
   scene.background.lerp(black,Math.min(1,d*1.05)); if(scene.fog) scene.fog.color.lerp(fogN,d*.9);
   if(NG.low&&bl!=null) WTH.bloom=false;
   try{ return oR(); }
   finally{ renderer.toneMappingExposure=x0; hemi.intensity=h0; moon.intensity=m0; if(typeof warm!=='undefined') warm.intensity=w0; scene.background.copy(sb); if(scene.fog) scene.fog.color.copy(sf); if(bl!=null) WTH.bloom=bl; } }; }

// ---------------- 2. titan glow ----------------
let ngTex=null;
function ngDot(){ if(!ngTex){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'rgba(255,255,255,1)'); r.addColorStop(.25,'rgba(255,255,255,.85)'); r.addColorStop(.6,'rgba(255,255,255,.18)'); r.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=r; g.fillRect(0,0,64,64); ngTex=new THREE.CanvasTexture(c); }
 return ngTex; }
function ngSprite(col,size,parent){ const m=new THREE.SpriteMaterial({map:ngDot(),color:new THREE.Color(col),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false});
 const s=new THREE.Sprite(m); s.raycast=()=>{}; s.userData.ng={size}; parent.add(s); return s; }
const ngW=new THREE.Vector3(), ngC=new THREE.Vector3(), ngS=new THREE.Vector3();
function ngDress(f){ if(!f||!f.root||f._ng) return; f._ng={dots:[],mats:[],k:1,t:Math.random()*9};
 const G=f._ng, col=f.def.glow||0x7fd4ff, mech=!f.kaiju, kb=f.P&&f.P._kb;
 // the titan's own glow light: lights the street and buildings around it in its element colour
 G.light=new THREE.PointLight(col,0,48*(f.scale||1),2); G.light.position.set(0,6*(f.def.baseScale||1),0); f.root.add(G.light);
 // every glow material on the body (kit eyes, crystals, fire...) that the game's glow list does not already drive
 const own=new Set(f.glowMats||[]); f.root.traverse(o=>{ if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.kbGlow&&o.material.userData.base!=null&&!own.has(o.material)&&!G.mats.includes(o.material)) G.mats.push(o.material); });
 // glow dots on the outside of the kit parts (old bodies: on the main joints)
 f.root.updateMatrixWorld(true); const chest=f.chest?f.chest():f.pos.clone(); const boxes=kb&&kb.hb&&kb.hb.length?kb.hb:null;
 const spots=[];
 if(boxes){ for(const hb of boxes){ hb.g.updateMatrixWorld(true); ngW.copy(hb.c); hb.g.localToWorld(ngW); const out=ngW.clone().sub(chest); if(out.lengthSq()<1e-4) out.set(0,1,0); out.normalize();
   const inv=hb.g.matrixWorld.clone().invert(), p0=ngW.clone().applyMatrix4(inv), p1=ngW.clone().add(out).applyMatrix4(inv), dl=p1.sub(p0).normalize();
   const t=Math.min(hb.h.x/Math.max(1e-4,Math.abs(dl.x)),hb.h.y/Math.max(1e-4,Math.abs(dl.y)),hb.h.z/Math.max(1e-4,Math.abs(dl.z)))*1.04;
   spots.push({g:hb.g,p:hb.c.clone().addScaledVector(dl,t),limb:hb.limb,name:hb.name||'',w:ngW.clone()}); } }
 else { const P=f.P||{}; for(const [k,limb] of [['head','head'],['torso','body'],['armL','armL'],['armR','armR'],['elL','armL'],['elR','armR'],['legL','legL'],['legR','legR'],['knL','legL'],['knR','legR']]) if(P[k]&&P[k].isObject3D) spots.push({g:P[k],p:new THREE.Vector3(0,-1,1.2),limb,name:k}); }
 spots.sort((a,b)=>b.w?(b.w.y-a.w.y):0);
 const max=24; const step=Math.max(1,Math.ceil(spots.length/max));
 spots.filter((s,i)=>i%step===0).forEach((s,i)=>{ s.g.getWorldScale(ngS); const sc=Math.max(1e-3,Math.abs(ngS.x)); let c=col, kind='strip', size=2*(f.scale||1);
  if(mech){ if(s.limb==='head'){ c=0xeaf6ff; kind='visor'; size*=1.1; } }
  else { kind='vein'; size*=1.15; }
  const sp=ngSprite(c,size/sc,s.g); sp.position.copy(s.p); sp.scale.setScalar(size/sc); G.dots.push({sp,limb:s.limb,kind,i,base:size/sc}); });
 if(mech){ const P=f.P||{}; [['armL',0xff2a2a],['armR',0x2aff6a]].forEach(([k,c])=>{ const j=P[k]; if(!j||!j.isObject3D) return; j.getWorldScale(ngS); const sc=Math.max(1e-3,Math.abs(ngS.x)), size=1.8*(f.scale||1);
   const sp=ngSprite(c,size/sc,j); sp.position.set(0,.6,0); sp.scale.setScalar(size/sc); G.dots.push({sp,limb:k,kind:'run',i:G.dots.length,base:size/sc}); }); }
 G.vis=NG.dots; NG.list.push(f); }
{ const oD=v8Dress; v8Dress=function(f){ oD(f); try{ ngDress(f); }catch(e){ console.warn('night glow',e); } }; }

// the game drives the glow every frame (setGlow, brighter while charging): make it stronger at night and remember it
{ const oG=FP.setGlow; FP.setGlow=function(k){ this._ngK=k; if(k>(this._ngPk||0)) this._ngPk=k; const n=ngNight(); const mul=n?NG.glow*(1+.7*NG.dark):1; oG.call(this,k*mul);
  const G=this._ng; if(G) for(const m of G.mats) m.emissiveIntensity=m.userData.base*k*mul; }; }

// ---------------- 3. dots, light, charge and damage, every frame ----------------
function ngCharge(f){ const a=f.atk; if(!a) return 1; const M=MOVES[a.id]||{};   // charging a beam, firing it, a super or an ultimate
 if(a.id==='super'||M.ult||/ult/.test(a.id)) return 3; if(a.id==='beam'||M.anim==='beam'){ if(a.on!=null&&a.t<a.on) return 1+2*a.t/Math.max(.01,a.on); if(f.beamOn) return 2.6; } return 1; }
function ngTick(f,dt){ if(!f._ng){ try{ ngDress(f); }catch(e){} } const G=f._ng; if(!G) return; G.t+=dt; f._ngPk=(f._ngPk||1)*Math.exp(-dt*5);
 const n=ngNight(), k=Math.max(1,f._ngK||1,f._ngPk||1,ngCharge(f)), on=n&&!f.dead&&f.root.visible, kb=f.P&&f.P._kb;
 const lim=l=>kb&&kb.stage?(kb.stage[l]||0):0;
 G.light.intensity=on&&!NG.low?1.9*NG.glow*NG.dark*Math.min(2.6,.75+.45*k)*((lim('body')>1&&Math.random()<.25)?.3:1):0;
 const show=on&&NG.dots;
 for(const D of G.dots){ D.sp.visible=show; if(!show) continue; const st=lim(D.limb); let a;
  if(D.kind==='vein') a=.55+.45*Math.sin(G.t*3.2-D.i*.55);
  else if(D.kind==='run') a=(G.t*1.1+(D.limb==='armR'?.5:0))%1<.18?1:.12;
  else if(D.kind==='visor') a=.95;
  else a=.8+.2*Math.sin(G.t*1.5+D.i);
  if(st===1&&Math.random()<.18) a*=.15;                       // scorched: flickers
  if(st>=2){ a*=Math.random()<.35?0:rand(.15,.6); }           // badly scorched: sputters and drops out
  a*=Math.min(1.6,NG.glow*(.7+.3*k)); D.sp.material.opacity=Math.min(1,a); D.sp.scale.setScalar(D.base*(1+.25*Math.max(0,k-1))); } }
{ const oU=FP.update; FP.update=function(dt,inp,opp){ const r=oU.call(this,dt,inp,opp); try{ ngTick(this,dt); }catch(e){} return r; }; }

// ---------------- 4. ⚙ menu: NIGHT GLOW (SANDBOX 32) ----------------
const NGS=[['NIGHT LOOK','on'],['GLOW DOTS','dots'],['LOW (PHONE)','low']];
function ngUI(){ const m=el('sbMenu'); if(!m||m.querySelector('[data-ng]')) return; const kit=el('sbKit'); if(!kit) return;
 const d=document.createElement('div'); d.className='sec';
 d.innerHTML=`<div class="lbl">NIGHT GLOW (SANDBOX 32) — dark night city, the titans are the lights (NIGHT time of day)</div>
  <div class="row">${NGS.map((c,i)=>`<button data-ng="${i}">${c[0]}</button>`).join('')}</div>
  <div class="lbl" style="margin-top:6px">NIGHT DARKNESS <span data-ngv="dark"></span></div><input data-ngr="dark" type="range" min="0" max="100" step="5" style="width:100%">
  <div class="lbl" style="margin-top:6px">GLOW STRENGTH <span data-ngv="glow"></span></div><input data-ngr="glow" type="range" min="0" max="200" step="10" style="width:100%">`;
 kit.closest('.sec').parentNode.insertBefore(d,kit.closest('.sec'));
 d.querySelectorAll('input').forEach(i=>i.addEventListener('input',e=>{ const k=e.target.dataset.ngr; NG[k]=e.target.value/100; ngSync(); }));
 d.addEventListener('pointerdown',e=>{ const b=e.target.closest('button'); if(!b) return; e.preventDefault(); e.stopPropagation();
  const c=NGS[+b.dataset.ng]; NG[c[1]]=!NG[c[1]]; toast(c[0]+': '+(NG[c[1]]?'ON':'OFF'),'#ffb347',800); ngSync(); }); }
function ngSync(){ document.querySelectorAll('#sbMenu [data-ng]').forEach(b=>b.classList.toggle('on',!!NG[NGS[+b.dataset.ng][1]]));
 document.querySelectorAll('#sbMenu [data-ngr]').forEach(i=>{ i.value=Math.round(NG[i.dataset.ngr]*100); });
 document.querySelectorAll('#sbMenu [data-ngv]').forEach(s=>{ s.textContent=Math.round(NG[s.dataset.ngv]*100)+'%'; }); }
{ const oS=sbStart; sbStart=function(){ oS(); ngUI(); ngSync(); }; }
{ const oS=sbSync; sbSync=function(){ oS(); ngUI(); ngSync(); }; }
