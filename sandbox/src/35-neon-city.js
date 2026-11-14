/* =====================================================================
   SANDBOX 34 (Nov 14, 2026, ticket T056): NEON CITY LOOK PASS (Pacific Rim night + Japanese).
   Sandbox only, the game file is not touched. Builds ON TOP of Sandbox 32 (T061 dark night + glowing titans):
   it uses that night and that titan glow as they are and never brightens the scene.
   His words: "city is looking a little bright aint it? I like it more dark", and his 2nd reference: an early-2000s
   night Shinjuku racing-game street (black sky, dark low-poly buildings covered in bright signs, lit lane lines,
   cel-shaded outlines).
   1. DARKER KIT     at night the Sandbox 26 city kit walls, roofs, roads and street pieces are drawn darker
                     (CITY DARKNESS slider). Only while drawing, like T061, so no game code sees changed colours.
                     The signs, windows and lanterns are unlit, so they are what lights the street.
   2. SIGNS          every kit building gets made-up shop signs: vertical kanji / katakana signs, a lit shop sign,
                     roof billboards and, on the station, a station name board. Made-up brands only. On a damaged
                     building they flicker and sputter.
   3. LANE LIGHTS    glowing dashed centre lines and edge lines on the streets near the fight.
   4. 3 NEW BUILDING TYPES  Station Hall, Pagoda Shop, Alley Stack (9 kit types now), each with intact,
                     damaged, rubble and pre-broken chunks + hitboxes (sandbox/tools/neon_city_kit.js).
   5. STREET PIECES  shrines with a torii gate and stone lanterns in the open lots, torii gates, red lantern
                     strings over the narrow streets, parked kei cars. Torii, stone lanterns and kei cars can be
                     picked up and thrown like the other props; shrines and lantern strings get knocked flying
                     when a titan walks through them.
   6. RIVER PIECES   bridges where the streets cross the river (a titan walking through knocks the spans off) and
                     a dam with a lit name board where the river leaves the city.
   7. ⚙ NEON CITY (SANDBOX 34): NEON CITY LOOK ↻ (off = the Sandbox 33 city, for before/after), SIGNS, LANE LIGHTS,
                     STREET PIECES, CITY DARKNESS slider.
   Hooks: render, makeCity, ckPick, updateProps, propsBlast, the ⚙ menu.
   ===================================================================== */
const NC={on:true, signs:true, lanes:true, street:true, dark:.6, objs:[], pieces:[], flick:[], lane:null, stats:{}};

// ---------------- 4. the new building types join the kit (off = Sandbox 33 set) ----------------
{ const oP=ckPick; ckPick=function(h){ if(NC.on) return oP(h); const all=CITYKIT.buildings; CITYKIT.buildings=all.filter(b=>!b.t056);
  try{ return oP(h); } finally{ CITYKIT.buildings=all; } }; }

// ---------------- 1. darker kit at night (only while drawing) ----------------
{ const oR=render; render=function(){ if(!NC.on||!CK.on||typeof ngNight!=='function'||!ngNight()) return oR();
  const k=1-.62*NC.dark, saved=[];
  for(const key in CK.mats){ const m=CK.mats[key]; if(!m||m.userData.glow||!m.color) continue; saved.push([m,m.color.getHex()]); m.color.multiplyScalar(k); }
  try{ return oR(); } finally{ for(const [m,c] of saved) m.color.setHex(c); } }; }

// ---------------- 2. signs on the kit buildings ----------------
const NC_V=['らーめん','居酒屋','カラオケ','怪獣保険','電気街','ロボ修理','寿司','ホテル雷','ゲーム','薬','焼鳥','ネオン横丁','喫茶','銭湯'];
const NC_H=['RAIJIN RAMEN','KAIJU-PROOF INSURANCE','MECHA PARTS 24H','SAKURA KARAOKE','DENKI ELECTRIC','NEON BANK','HOTEL KAMINARI','TITAN TAXI','SHELTER B2 →','PACHI-PACHI','KOI SUSHI','ARCADE 7'];
const NC_COL=['#29e3ff','#ff3fb4','#ffd23f','#3dff9a','#b26bff','#ff4a2a'];
const ncPick=a=>a[(Math.random()*a.length)|0];
function ncSigns(b){ const ck=b.ck, hb=ck.K.hitbox.intact, w=hb[3], h=hb[4], d=hb[5], fz=hb[2]+d/2, cx=hb[0], S=[];
 const add=(geo,mat,x,y,z,ry)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); if(ry) m.rotation.y=ry; m.raycast=()=>{}; m.userData.ncSign=1; S.push(m); return m; };
 if(ck.K.id==='station_hall'){ add(new THREE.PlaneGeometry(6.2,1.4),neonTex('ネオン中央駅 NEON CENTRAL','#29e3ff',false),-1.4,6.05,fz-.84); }
 // vertical kanji sign on a front corner (one or two)
 const nv=h>14?(Math.random()<.5?2:1):(Math.random()<.6?1:0);
 for(let i=0;i<nv;i++){ const sh=Math.min(h*.55,13), side=i?-1:1, col=ncPick(NC_COL);
  add(new THREE.BoxGeometry(.3,sh,sh/4.2),neonTex(ncPick(NC_V),col,true),cx+side*(w/2+.35),Math.max(sh/2+3,h-sh/2-2),fz-sh/8-.2,Math.PI/2); }
 // a lit shop sign over the street-level doors
 if(ck.K.id!=='station_hall'&&Math.random()<.85) add(new THREE.PlaneGeometry(w*.72,w*.72*.31),neonTex(ncPick(NC_H),ncPick(NC_COL),false),cx,Math.min(4.6,h*.35),fz+.12);
 // a roof billboard on taller buildings
 if(h>18&&Math.random()<.55){ const bw=Math.min(w*.9,9), bh=bw*.31, g=add(new THREE.PlaneGeometry(bw,bh),neonTex(ncPick(NC_H),ncPick(NC_COL),false),cx,h+bh/2+.6,hb[2]+d*.2);
  const post=new THREE.Mesh(new THREE.BoxGeometry(bw*.8,.6,.3),CK.line||new THREE.MeshBasicMaterial({color:0x07070b})); post.position.set(cx,h+.3,hb[2]+d*.2); S.push(post); }
 // signs live on the intact model; a copy on the damaged model flickers and sputters
 for(const m of S){ ck.intact.add(m); const c=m.clone(); ck.damaged.add(c); if(c.userData.ncSign) NC.flick.push(c); }
 NC.stats.signs=(NC.stats.signs||0)+S.filter(m=>m.userData.ncSign).length; }

// ---------------- 3. lane lights ----------------
function ncLanes(){ const mat=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:false,toneMapped:false,transparent:true,opacity:.85});
 const segs=[], R=ARENA*.72, dash=3.2, gap=3;
 for(let k=-11;k<=11;k++){ const c=OFF+k*LANE;
  for(let t=-R;t<=R;t+=dash+gap) for(const alongX of [true,false]){ const x=alongX?t:c, z=alongX?c:t; if(Math.hypot(x,z)>R) continue;
   if(inBuilding(x,z,1)||riverDist(x,z)<RIVER.w/2+4) continue; segs.push([x,z,alongX,0]);
   for(const s of [-1,1]){ const ex=alongX?x:x+s*2.9, ez=alongX?z+s*2.9:z; if(!inBuilding(ex,ez,.3)) segs.push([ex,ez,alongX,1]); } } }
 const geo=new THREE.BoxGeometry(1,.06,1), im=new THREE.InstancedMesh(geo,mat,segs.length), o=new THREE.Object3D(), col=new THREE.Color();
 segs.forEach((s,i)=>{ o.position.set(s[0],.14,s[1]); o.scale.set(s[2]?(s[3]?dash+gap:dash):(s[3]?.16:.24),1,s[2]?(s[3]?.16:.24):(s[3]?dash+gap:dash)); o.updateMatrix(); im.setMatrixAt(i,o.matrix);
  im.setColorAt(i,col.set(s[3]?0x6f7fa8:0xffc23a)); });
 im.instanceColor.needsUpdate=true; im.frustumCulled=false; im.raycast=()=>{}; im.userData.ncLane=1; NC.lane=im; NC.stats.lanes=segs.length; return im; }

// ---------------- 5 + 6. street and river pieces ----------------
const ncProp=id=>CITYKIT.props.find(p=>p.id===id);
function ncModel(id){ const P=ncProp(id); if(!P) return null; const g=ckModel('nc.'+id,P.mesh,true); g.add(ckHitbox(P.hitbox,0xffb347)); g.traverse(m=>{ if(m.isMesh) m.receiveShadow=true; }); return g; }
function ncFree(x,z,r){ if(Math.hypot(x,z)>ARENA*.86) return false; if(inBuilding(x,z,r)) return false; if(riverDist(x,z)<RIVER.w/2+r+3) return false;
 for(const p of NC.pieces) if(Math.hypot(p.x-x,p.z-z)<p.r+r) return false; return true; }
// breakable decoration: knocked flying when a titan walks through it
function ncPiece(id,x,z,ry,r,h,sc){ const g=ncModel(id); if(!g) return null; g.position.set(x,0,z); g.rotation.y=ry||0; if(sc) g.scale.setScalar(sc); ckAdd(g);
 const p={id,g,x,z,r:r*(sc||1),h:h*(sc||1),broken:false}; NC.pieces.push(p); return p; }
// throwable prop (the game's own pick-up and throw system)
PROP.torii={throwDmg:38,swingDmg:20,mass:1.3}; PROP.lantern={throwDmg:24,swingDmg:14,mass:.7};
function ncThrowable(kind,id,x,z,ry,sc){ const m0=ncModel(id); if(!m0) return null; let g=m0; if(sc){ g=new THREE.Group(); m0.scale.setScalar(sc); g.add(m0); }
 g.position.set(x,0,z); g.rotation.y=ry||0; scene.add(g);
 let body=null; g.traverse(m=>{ if(!body&&m.isMesh&&m.material&&/^car[WYT]$/.test(Object.keys(CK.mats).find(k=>CK.mats[k]===m.material)||'')) body=m; });
 const pr={kind,obj:g,body:body||g.children.find(m=>m.isMesh),state:'idle',vel:V(),spin:V(),hits:0,wreck:false,holder:null,thrower:null,target:null,dmg:0,cx:x,cz:z,hx:0,hz:1,speed:0,cell:0,nc:id};
 props.push(pr); NC.stats[kind]=(NC.stats[kind]||0)+1; return pr; }

function ncStreet(){ NC.stats.shrines=NC.stats.torii=NC.stats.strings=NC.stats.bridges=NC.stats.dam=0;
 // shrines in open lots: shrine + a torii in front + two stone lanterns, facing the arena centre
 const lots=[]; for(let i=-9;i<=9;i++) for(let j=-9;j<=9;j++){ const x=i*LANE, z=j*LANE, r=Math.hypot(x,z); if(r<48||r>ARENA*.82) continue; if(ncFree(x,z,6.5)) lots.push([x,z,r]); }
 lots.sort(()=>Math.random()-.5);
 for(const [x,z] of lots.slice(0,4)){ if(!ncFree(x,z,6)) continue; const ry=Math.atan2(-x,-z), fx=Math.sin(ry), fz=Math.cos(ry);
  ncPiece('shrine',x-fx*2,z-fz*2,ry,3.4,5.6); NC.stats.shrines++;
  ncThrowable('torii','torii',x+fx*5.5,z+fz*5.5,ry,.62);
  for(const s of [-1,1]) ncThrowable('lantern','stone_lantern',x+fx*2.6+fz*s*3.4,z+fz*2.6-fx*s*3.4,ry); }
 // a few more torii gates standing over street crossings near the plaza (scaled down to the street)
 let t=0; for(let k=-4;k<=4&&t<4;k++){ for(const s of [-1,1]){ const x=OFF+k*LANE, z=s*(OFF+2*LANE); if(t>=4||Math.random()<.5) continue;
   if(inBuilding(x,z,1.5)||riverDist(x,z)<RIVER.w/2+5||Math.hypot(x,z)<40) continue; if(ncThrowable('torii','torii',x,z,Math.PI/2,.55)) t++; } }
 // red lantern strings over the narrow streets
 let n=0; for(let tries=0;tries<260&&n<16;tries++){ const k=((Math.random()*16)|0)-8, j=((Math.random()*16)|0)-8, alongX=Math.random()<.5;
  const x=alongX?j*LANE:OFF+k*LANE, z=alongX?OFF+k*LANE:j*LANE, r=Math.hypot(x,z); if(r<36||r>ARENA*.75) continue;
  if(inBuilding(x,z,.5)||riverDist(x,z)<RIVER.w/2+4||NC.pieces.some(p=>Math.hypot(p.x-x,p.z-z)<10)) continue;
  ncPiece('lantern_string',x,z,alongX?Math.PI/2:0,3.6,6,.5); n++; }
 NC.stats.strings=n;
 // parked kei cars along the kerbs
 let c=0; for(let tries=0;tries<200&&c<14;tries++){ const alongX=Math.random()<.5, k=((Math.random()*16)|0)-8, a=rand(-140,140), lane=OFF+k*LANE, s=Math.random()<.5?1:-1;
  const x=alongX?a:lane+s*2.6, z=alongX?lane+s*2.6:a; if(Math.hypot(x,z)>ARENA*.8||Math.hypot(x,z)<36||inBuilding(x,z,.6)||riverDist(x,z)<RIVER.w/2+3) continue;
  if(ncThrowable('car',ncPick(['kei_white','kei_yellow','kei_teal']),x,z,alongX?Math.PI/2:0)) c++; }
 NC.stats.kei=c;
 ncRiverPieces(); }

function ncRiverPieces(){ if(!RIVER.kind||!RIVER.pts.length) return;
 // bridges: where a street crosses the river (two spans end to end, along the street)
 const done=[];
 for(let k=-10;k<=10;k++) for(const alongX of [false,true]){ const c=OFF+k*LANE; let best=null, bd=1e9;
  for(const p of RIVER.pts){ const d=Math.abs((alongX?p[1]:p[0])-c); if(d<bd&&Math.hypot(p[0],p[1])<ARENA*.8){ bd=d; best=p; } }
  if(!best||bd>3) continue; const x=alongX?best[0]:c, z=alongX?c:best[1];
  if(done.some(q=>Math.hypot(q[0]-x,q[1]-z)<40)||done.length>=4) continue; done.push([x,z]);
  const ry=alongX?0:Math.PI/2, ux=alongX?1:0, uz=alongX?0:1;
  for(const s of [-1,1]) ncPiece('bridge_span',x+ux*s*8.5,z+uz*s*8.5,ry,7,7.5); }
 NC.stats.bridges=done.length;
 // the dam: where the river leaves the city, across the river
 const P=RIVER.pts; let i=P.findIndex(p=>Math.hypot(p[0],p[1])<ARENA+30); if(i<1) return; const p=P[i], q=P[Math.min(P.length-1,i+2)];
 const dir=Math.atan2(q[0]-p[0],q[1]-p[1]), g=ncModel('dam'); if(!g) return; g.position.set(p[0],0,p[1]); g.rotation.y=dir; ckAdd(g);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(25,3.8),neonTex('ネオンダム  NEON DAM','#29e3ff',false)); sign.position.set(0,23,5.32); g.add(sign);
 NC.stats.dam=1; }

// knock a decoration flying (it tumbles, lands and later sinks away, like the kit chunks)
function ncBreak(p,dx,dz,power){ if(p.broken) return; p.broken=true; power=power||1; const l=Math.hypot(dx,dz)||1;
 CK.objs.splice(CK.objs.indexOf(p.g),1); p.g.position.y+=.3;
 CK.flying.push({m:p.g,v:new THREE.Vector3(dx/l*rand(6,12)*power,rand(5,11)*power,dz/l*rand(6,12)*power),spin:new THREE.Vector3(rand(-3,3),rand(-2,2),rand(-3,3)),half:p.h*.25,life:12,rest:0});
 dust(p.x,p.z,p.r,2); Snd.crunch(); }
{ const oU=updateProps; updateProps=function(dt){ oU(dt); if(!NC.pieces.length||!game.p) return;
  for(const f of [game.p,game.e]){ if(!f||f.hidden||f.dead) continue; const R=f.radius();
   for(const p of NC.pieces){ if(p.broken||f.pos.y>p.h) continue; const dx=p.x-f.pos.x, dz=p.z-f.pos.z; if(Math.hypot(dx,dz)<R+p.r) ncBreak(p,dx,dz,f.kb&&f.kb.length()>12?1.6:1); } }
  // throwable street pieces (torii, stone lanterns) tip over when walked into
  for(const pr of props){ if(!pr.nc||pr.kind==='car'||pr.state!=='idle'||pr._ncDown) continue; const o=pr.obj.position;
   for(const f of [game.p,game.e]){ if(!f||f.hidden) continue; if(Math.hypot(f.pos.x-o.x,f.pos.z-o.z)<f.radius()+1.2&&f.pos.y<3&&f.moveAmt>.2){ pr._ncDown=1; pr.obj.rotation.z=Math.PI/2*(Math.random()<.5?1:-1); pr.obj.position.y=.4; Snd.crunch(); dust(o.x,o.z,1.5,1); } } } }; }
{ const oB=propsBlast; propsBlast=function(x,y,z,r){ oB(x,y,z,r); for(const p of NC.pieces){ if(p.broken) continue; const dx=p.x-x, dz=p.z-z; if(Math.hypot(dx,dz)<r+p.r&&y<p.h+r) ncBreak(p,dx,dz,1.4); } }; }
// signs on damaged buildings flicker and sputter
{ const oF=updateFX; updateFX=function(dt){ oF(dt); for(const m of NC.flick){ if(Math.random()<dt*9) m.visible=NC.signs&&Math.random()<.55; } }; }

// ---------------- build it with the city ----------------
function ncClear(){ NC.pieces=[]; NC.flick=[]; NC.stats={}; if(NC.lane){ scene.remove(NC.lane); NC.lane.geometry.dispose(); NC.lane=null; } }
{ const o=makeCity; makeCity=function(){ ncClear(); o(); if(!NC.on||!CK.on) return;
  try{ for(const b of city) if(b.ck) ncSigns(b); ncSync3d(); }catch(e){ console.warn('neon signs',e); }
  try{ scene.add(ncLanes()); }catch(e){ console.warn('lane lights',e); }
  try{ if(NC.street) ncStreet(); }catch(e){ console.warn('street pieces',e); }
  NC.stats.types=[...new Set(city.filter(b=>b.ck).map(b=>b.ck.K.id))].length; ncSync3d(); }; }
function ncSync3d(){ scene.traverse(o=>{ if(o.userData&&o.userData.ncSign) o.visible=NC.signs; }); if(NC.lane) NC.lane.visible=NC.lanes; }

// ---------------- 7. ⚙ NEON CITY (SANDBOX 34) ----------------
const NCS=[['NEON CITY LOOK ↻','on',1],['SIGNS','signs'],['LANE LIGHTS','lanes'],['STREET PIECES ↻','street',1]];
function ncUI(){ const m=el('sbMenu'); if(!m||m.querySelector('[data-nc]')) return; const kit=el('sbKit'); if(!kit) return;
 const d=document.createElement('div'); d.className='sec';
 d.innerHTML=`<div class="lbl">NEON CITY (SANDBOX 34) — Japanese night city: signs, lane lights, shrines, torii, lanterns, bridges, dam (NIGHT)</div>
  <div class="row">${NCS.map((c,i)=>`<button data-nc="${i}">${c[0]}</button>`).join('')}</div>
  <div class="lbl" style="margin-top:6px">CITY DARKNESS <span data-ncv="dark"></span></div><input data-ncr="dark" type="range" min="0" max="100" step="5" style="width:100%">`;
 kit.closest('.sec').parentNode.insertBefore(d,kit.closest('.sec'));
 d.querySelector('input').addEventListener('input',e=>{ NC.dark=e.target.value/100; ncSyncUI(); });
 d.addEventListener('pointerdown',e=>{ const b=e.target.closest('button'); if(!b) return; e.preventDefault(); e.stopPropagation();
  const c=NCS[+b.dataset.nc]; NC[c[1]]=!NC[c[1]]; toast(c[0].replace(' ↻','')+': '+(NC[c[1]]?'ON':'OFF'),'#ff4a2a',800);
  if(c[2]){ sbStart(); sbMenuOpen(true); } else ncSync3d(); ncSyncUI(); }); }
function ncSyncUI(){ document.querySelectorAll('#sbMenu [data-nc]').forEach(b=>b.classList.toggle('on',!!NC[NCS[+b.dataset.nc][1]]));
 document.querySelectorAll('#sbMenu [data-ncr]').forEach(i=>{ i.value=Math.round(NC.dark*100); });
 document.querySelectorAll('#sbMenu [data-ncv]').forEach(s=>{ s.textContent=Math.round(NC.dark*100)+'%'; }); }
{ const oS=sbStart; sbStart=function(){ oS(); ncUI(); ncSyncUI(); }; }
{ const oS=sbSync; sbSync=function(){ oS(); ncUI(); ncSyncUI(); }; }
