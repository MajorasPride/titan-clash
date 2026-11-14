/* =====================================================================
   SANDBOX 33 (Nov 14, 2026, T052, part 1): WORLDROOT'S OWN MOVES
   His answer Q055: "Yes, rebuild his moves". WORLDROOT gets a full kit of his own that fits the tree-shepherd
   kit body from T050 (roots, branches, bark plates, slow heavy reach). The old archived kit (it "blocked the
   camera and never punched") is not reused, except the root-slam idea, which fits the new body.
   Our own design. Sandbox only: the game file is not touched.
   Two stances (switch = the stance button, 8 energy):
   - ROOTWALKER (walks, normal speed for him): L L L branch swat, branch swat, twin-branch hammer (knocks down)
     · M root sweep (long low sweep, trips) · H standing = trunk slam, moving = uproot charge
     · Special = root snare (roots grab the rival's feet) · 1 Thorn Rain · 2 Bark Shell · 3 Grove Rise
   - DEEP ROOT (plants his feet: slow, takes 12% less damage, hits 20% harder, energy charges 1.7x faster):
     L L L vine lash, vine lash, vine pull (drags them in) · M root spikes (a line of roots bursts forward)
     · H root quake (ring around him) · Special = future sight (counter: the next hit misses, he steps
     behind the attacker and roots them) · 1 Vine Pull · 2 Sap Mend (heals, can be broken) · 3 Grove Rise
   - Energy: DEEP ROOT is his charging stance; Grove Rise gives energy while he stands in it.
   - Ultimate RAGNAROK BLOOM (once, below 25%): roots race out in rings and hold the rival, a great tree bursts
     up under them, then blossoms fall and heal him a little.
   - CPU: keeps mid range (his reach), roots in when the rival is far and charges, walks out of DEEP ROOT
     when the rival gets close, uses Bark Shell against beams and big wind-ups, future sight when rushed.
   All numbers are in WR_TUNE so they are easy to change at the T057 review.
   ===================================================================== */
var LW_ARMS_ONLY=[];   // moves that use the arms for hurt-limb weakness but not for limb hits (read by 34-limb-weakness.js)
const WR_GREEN=0x7dffb0, WR_BARK=0x7a5a3a, WR_LEAF=0x6bd06b, WR_PINK=0xffb3d9;
const WR_TUNE={reachL:16, reachM:20, dmgL:8, dmgL3:13, dmgM:10, slam:19, charge:16, quake:17, spikes:12, vine:6.5, vine3:9,
 snareStun:1.0, snareDmg:8, barkT:3.2, barkCut:.5, groveT:6, groveR:22, groveEn:7, groveHeal:.006, mend:.07, sightT:1.4, ult:46};

V8STAT.worldroot={hp:8,atk:3,def:7,mob:2,en:7};
{ const s=V8STAT.worldroot, sp=statSpd(s), base=ROSTER.find(d=>d.id==='infernoth')||ROSTER[0];
  const D=Object.assign({},base,typeof KB_WORLDROOT!=='undefined'?KB_WORLDROOT:{id:'worldroot',name:'WORLDROOT',type:'kaiju',kbody:'tree',glow:WR_GREEN,css:'#9dffb0'},{baseScale:1.08});
  D.stances=[ST('ROOTWALKER',{speed:sp,power:1.05,grab:false,jump:16,J:'wbranch',M:'wsweep',K:'wheavy',L:'wsnare'}),
             ST('DEEP ROOT',{speed:sp*.45,power:1.2,armor:.88,grab:false,jump:0,regen:1.7,J:'wvine',M:'wspikes',K:'wquake',L:'wsight'})];
  D.core=true; D.hp=statHp(s); D.forms=[D.stances[0],D.stances[1]]; D.st=[5,Math.max(1,Math.round(s.mob/2)),Math.max(1,Math.round(s.def/2))];
  if(typeof KB!=='undefined') KB.wr=D; WR_DEF=D; }
var WR_DEF;
{ const oG=getDef; getDef=function(id){ return id==='worldroot'&&WR_DEF?WR_DEF:oG(id); }; }
V8REGROW.worldroot=[10,'NEW BRANCHES GROW BACK ON','#9dffb0'];
V8DEFEL.worldroot='grass';
LORE.worldroot={org:'',from:'FROM THE STARS',bio:'The elder tree came down in a storm of seeds. It walks on its roots, sees a few seconds ahead, and every street it crosses is green the next morning.',
 lines:['THE ELDER TREE WALKS: WORLDROOT SEEN OVER NEON CITY','WORLDROOT STIRS. FORESTS ARE GROWING OVERNIGHT','ROOTS THICK AS TRAINS ARE COMING UP THROUGH THE ROADS'],heli:'CHOPPER 7: "IT KNEW WHERE WE WERE GOING BEFORE WE DID."'};
SKILLS.worldroot=[{id:'wthorns',cd:6,cost:15,r:70},{id:'wbark',cd:10,cost:15,r:40},{id:'wgrove',cd:14,cost:30,r:50}];
SKILLS_ST.worldroot=[SKILLS.worldroot,[{id:'wvinegrab',cd:7,cost:15,r:60},{id:'wmend',cd:12,cost:20,r:999},{id:'wgrove',cd:14,cost:30,r:50}]];
ULT_BY_STANCE.worldroot=()=>'RAGNAROK BLOOM';
if(typeof CC_KANJI!=='undefined') CC_KANJI.worldroot='樹';

/* ---------- moves ---------- */
Object.assign(MOVES,{
 wbranch:{name:'Branch Swat',melee:[16,1.1],dur:.55,hitAt:.3,moveMul:.3,anim:'wbranch'},
 whammer:{name:'Twin-Branch Hammer (knocks down)',dur:.85,hitAt:.5,moveMul:.1,anim:'whammer'},
 wsweep:{name:'Root Sweep (trips)',melee:[19,1.6],dur:.7,hitAt:.36,moveMul:.15,anim:'msweep'},
 wheavy:{name:'Heavy',dur:.6},
 wslam:{name:'Trunk Slam',dur:1.0,hitAt:.58,moveMul:0,anim:'whammer'},
 wcharge:{name:'Uproot Charge',dur:1.0,hitAt:.3,moveMul:0,anim:'wcharge'},
 wsnare:{name:'Root Snare',dur:.7,cost:25,cd:6,ranged:1,moveMul:0,anim:'mcast'},
 wvine:{name:'Vine Lash',melee:[24,.8],dur:.5,hitAt:.27,moveMul:.2,anim:'mlash'},
 wvinepull:{name:'Vine Pull (drags them in)',dur:.7,hitAt:.3,moveMul:0,anim:'mgrab'},
 wspikes:{name:'Root Spikes',dur:.8,hitAt:.35,moveMul:0,anim:'mslam'},
 wquake:{name:'Root Quake',dur:1.0,hitAt:.6,moveMul:0,anim:'mslam'},
 wsight:{name:'Future Sight (counter)',dur:.5,cost:20,cd:7,moveMul:0,anim:'wsight',noCharge:true},
 wthorns:{name:'Thorn Rain',dur:.7,ranged:1,moveMul:0,anim:'mcast',noCharge:true},
 wbark:{name:'Bark Shell',dur:.45,moveMul:0,anim:'wbark',noCharge:true},
 wgrove:{name:'Grove Rise',dur:.8,moveMul:0,anim:'mcast',noCharge:true},
 wvinegrab:{name:'Vine Pull',dur:.7,ranged:1,moveMul:0,anim:'mgrab',noCharge:true},
 wmend:{name:'Sap Mend',dur:1.4,moveMul:0,anim:'wsight',noCharge:true},
});
LIGHT.push('wbranch','wvine');
HEAVYSET.wheavy=['wslam','wcharge'];
// Branch hits use the reach check, not the kit-arm limb check: with the game's poses the tree-shepherd arms only sweep
// about 6 units in front of him, which is far too short for his long branches. (Sandbox 33 note, look again at T057.)
LW_ARMS_ONLY.push('wbranch','whammer');
STRINGS['worldroot:0']={ L:{id:'wbranch',c:0}, LL:{id:'wbranch',c:1}, LLL:{id:'whammer',end:1},
 LLM:{id:'wsweep',end:1}, LLH:{id:'wslam',end:1}, LM:{id:'wsweep'}, LH:{id:'wslam',end:1}, M:{id:'wsweep'}, MH:{id:'wslam',end:1} };
STRINGS['worldroot:1']={ L:{id:'wvine',c:0}, LL:{id:'wvine',c:1}, LLL:{id:'wvinepull',end:1},
 LLM:{id:'wspikes',end:1}, LLH:{id:'wquake',end:1}, LM:{id:'wspikes'}, LH:{id:'wquake',end:1}, M:{id:'wspikes'}, MH:{id:'wquake',end:1} };

POSES.wbranch=(k,p,e,f,a)=>{ const R=((a&&a.chain)||0)%2===0, w=ez(ph(p,0,.45)), s=ez(ph(p,.45,.65)), arm=lerp(lerp(-.7,-2.4,w),-.9,s), az=lerp(lerp(0,1.1,w),-.6,s);
 if(R){ k.armR=arm; k.azR=az; k.elR=lerp(-.3,-1.1,w)*(1-s); } else { k.armL=arm; k.azL=-az; k.elL=lerp(-.3,-1.1,w)*(1-s); }
 k.twist=(R?1:-1)*lerp(lerp(0,.55,w),-.6,s); k.lean=.25*s; };
POSES.whammer=(k,p,e)=>{ const w=ez(ph(p,0,.55)), s=ez(ph(p,.55,.68)); k.armL=k.armR=lerp(lerp(-.5,-3,w),-.5,s); k.azL=-.25; k.azR=.25; k.elL=k.elR=-.3*(1-s);
 k.lean=lerp(lerp(0,-.4,w),.75,s); k.knL=k.knR=.3*w+.7*s; k.headX=.2*s; };
POSES.wcharge=(k,p,e)=>{ k.lean=.7; k.armL=-.6; k.armR=-1.2; k.azR=-.4; k.azL=.5; k.twist=-.35; k.knL=.6; k.knR=.3; k.legL=-.5*Math.sin(p*18); k.legR=.5*Math.sin(p*18); };
POSES.wsight=(k,p,e)=>{ k.headX=-.3*e; k.armL=k.armR=-1.6*e; k.azL=-1.1*e; k.azR=1.1*e; k.elL=k.elR=-1.2*e; k.lean=-.1*e; };
POSES.wbark=(k,p,e)=>{ k.armL=k.armR=-1.3*e; k.azL=.9*e; k.azR=-.9*e; k.elL=k.elR=-1.9*e; k.lean=.25*e; k.knL=k.knR=.5*e; };

const WR={groves:[],roots:[],seen:0};
const leaf=(at,n,sp)=>{ burst(at,WR_LEAF,n,sp); burst(at,WR_BARK,Math.ceil(n/2),sp*.7); };
const wrFwd=(f,d)=>({x:f.pos.x+Math.sin(f.yaw)*d, z:f.pos.z+Math.cos(f.yaw)*d});
function wrRoots(x,z,n,sp,h){ for(let i=0;i<n;i++) later(i*.03,()=>pillar(x+rand(-sp,sp),z+rand(-sp,sp),rand(.6,1.4),i%3?WR_BARK:WR_LEAF,.7,rand(h*.6,h))); }
Object.assign(V8MOVE,{
 wbranch(f,a,dt,pm,o){ const p=a.t/a.dur; a.act=p>.4&&p<.66; if(once(a,'w',.28)) Snd.whoosh();
  if(p>=.52&&!a._bh){ if(coneHit(f,a,o,WR_TUNE.reachL,1.1,WR_TUNE.dmgL*pm,10,0,'clang')) leaf(o.chest(),12,13); } },
 whammer(f,a,dt,pm,o){ const p=a.t/a.dur; a.act=p>.5&&p<.7; if(once(a,'w',.4)) Snd.tone('sawtooth',90,50,.35,.08);
  if(p>=.6&&!a._bh){ if(coneHit(f,a,o,WR_TUNE.reachL+1,1.0,WR_TUNE.dmgL3*pm,30,22,'clang')){ o.stun=Math.max(o.stun,.7); leaf(o.chest(),20,16); game.shake=Math.max(game.shake,.7); } }
  if(once(a,'g',.62*a.dur)){ const q=wrFwd(f,12); dust(q.x,q.z,5,6); } },
 wsweep(f,a,dt,pm,o){ const p=a.t/a.dur; a.act=p>.42&&p<.66; if(once(a,'w',.3)){ Snd.whoosh(); ring(f.pos.x,1,f.pos.z,WR_TUNE.reachM,WR_LEAF,.35); }
  if(p>=.5&&!a._bh&&o.pos.y<5){ if(coneHit(f,a,o,WR_TUNE.reachM,1.8,WR_TUNE.dmgM*pm,12,5,'slash')){ o.stun=Math.max(o.stun,.6); toast(o.isPlayer?'ROOTS TRIP YOU!':`${o.def.name} TRIPS ON THE ROOTS!`,'#9dffb0',600); } } },
 wslam(f,a,dt,pm,o){ if(once(a,'s',a.hitAt)){ const q=wrFwd(f,12); aoe(f,o,q.x,q.z,14,WR_TUNE.slam*pm,24,22,WR_LEAF); wrRoots(q.x,q.z,7,5,16); game.shake=Math.max(game.shake,1.1); Snd.boom(); Snd.crumble&&Snd.crumble(); } },
 wcharge(f,a,dt,pm,o){ const p=a.t/a.dur;
  if(once(a,'d',0)){ if(canHit(o)) f.yaw=Math.atan2(o.pos.x-f.pos.x,o.pos.z-f.pos.z); Snd.tone('sawtooth',70,45,.6,.09); }
  if(p>.2&&p<.75){ f.kb.x=Math.sin(f.yaw)*46; f.kb.z=Math.cos(f.yaw)*46; if(Math.random()<dt*20) dust(f.pos.x,f.pos.z,3,2);
   if(!a._bh&&canHit(o)&&dist2(f,o)<8+o.radius()*1.2){ a._bh=1; const dx=o.pos.x-f.pos.x, dz=o.pos.z-f.pos.z; o.takeHit(f,WR_TUNE.charge*pm,55,14,false,{x:dx,z:dz}); leaf(o.chest(),18,16); game.shake=Math.max(game.shake,.9); Snd.boom(); a.t=Math.max(a.t,.75*a.dur); } }
  else if(p>=.75) f.kb.multiplyScalar(.85); },
 wsnare(f,a,dt,pm,o){ if(once(a,'r',.35)){ const near=canHit(o)&&dist2(f,o)<75; const x=near?o.pos.x:wrFwd(f,26).x, z=near?o.pos.z:wrFwd(f,26).z; wrRoots(x,z,9,4,14); ring(x,.4,z,9,WR_LEAF,.5); Snd.crumble&&Snd.crumble();
   if(near&&o.pos.y<6){ o.takeHit(f,WR_TUNE.snareDmg*pm,0,0,false,{x:o.pos.x-f.pos.x+.01,z:o.pos.z-f.pos.z}); o.stun=Math.max(o.stun,WR_TUNE.snareStun); o.kb.multiplyScalar(0); WR.roots.push({o,t:WR_TUNE.snareStun,x:o.pos.x,z:o.pos.z});
    toast(o.isPlayer?'ROOTS HOLD YOUR FEET!':'ROOTED!','#9dffb0',700); } } },
 wvine(f,a,dt,pm,o){ const p=a.t/a.dur, c=a.chain||0; a.act=p>.4&&p<.62; if(once(a,'w',.25)) Snd.tone('sawtooth',300,120,.14,.05);
  if(p>=.5&&!a._bh){ if(coneHit(f,a,o,26,.8,WR_TUNE.vine*pm,8,0,'slash')) burst(o.chest(),WR_LEAF,10,12); } },
 wvinepull(f,a,dt,pm,o){ if(once(a,'g',.22)) wrPull(f,o,28,WR_TUNE.vine3*pm); },
 wvinegrab(f,a,dt,pm,o){ if(once(a,'g',.25)) wrPull(f,o,60,6*pm); },
 wspikes(f,a,dt,pm,o){ for(let i=0;i<4;i++) if(once(a,'s'+i,a.hitAt+i*.08)){ const q=wrFwd(f,9+i*8); wrRoots(q.x,q.z,4,2.5,12+i*2); dust(q.x,q.z,3,3);
   if(!a._bh&&canHit(o)&&Math.hypot(o.pos.x-q.x,o.pos.z-q.z)<6+o.radius()*.6&&o.pos.y<8){ a._bh=1; o.takeHit(f,WR_TUNE.spikes*pm,10,26,false,{x:Math.sin(f.yaw),z:Math.cos(f.yaw)}); leaf(o.chest(),14,14); } if(i===0) Snd.crumble&&Snd.crumble(); } },
 wquake(f,a,dt,pm,o){ if(once(a,'q',a.hitAt)){ aoe(f,o,f.pos.x,f.pos.z,24,WR_TUNE.quake*pm,30,24,WR_LEAF); for(let i=0;i<10;i++){ const an=i/10*Math.PI*2; wrRoots(f.pos.x+Math.sin(an)*16,f.pos.z+Math.cos(an)*16,2,2,13); }
   ring(f.pos.x,.4,f.pos.z,26,WR_BARK,.5); game.shake=Math.max(game.shake,1.2); Snd.boom(); } },
 wsight(f,a,dt,pm,o){ if(once(a,'s',.1)){ f.wrSight=game.time+WR_TUNE.sightT; ring(f.pos.x,f.chest().y,f.pos.z,10,WR_GREEN,.5); Snd.tone('sine',400,1200,.4,.06); if(f.isPlayer) toast('FUTURE SIGHT: THE NEXT HIT WILL MISS','#9dffb0',800); } },
 wthorns(f,a,dt,pm,o){ if(once(a,'t',.3)){ const near=canHit(o)&&dist2(f,o)<80; const x=near?o.pos.x:wrFwd(f,30).x, z=near?o.pos.z:wrFwd(f,30).z;
   for(let i=0;i<5;i++) strike(x+rand(-6,6),z+rand(-6,6),5,5*pm,4,f,o,WR_LEAF,.15+i*.12,6); Snd.tone('triangle',700,300,.3,.05); } },
 wbark(f,a,dt,pm,o){ if(once(a,'b',.1)){ f.wrBark=game.time+WR_TUNE.barkT; leaf(f.chest(),24,10); Snd.tone('square',120,80,.3,.08); toast(f.isPlayer?'BARK SHELL: HALF DAMAGE, NO FLINCH':'WORLDROOT HARDENS ITS BARK','#c9a26b',800); } },
 wgrove(f,a,dt,pm,o){ if(once(a,'g',.35)){ const r=WR_TUNE.groveR*f.scale, m=mesh(new THREE.CircleGeometry(r,40),new THREE.MeshBasicMaterial({color:WR_LEAF,transparent:true,opacity:.28,depthWrite:false}),f.pos.x,.12,f.pos.z,scene,true);
   m.rotation.x=-Math.PI/2; WR.groves.push({f,x:f.pos.x,z:f.pos.z,r,t:WR_TUNE.groveT,m}); wrRoots(f.pos.x,f.pos.z,10,r*.7,10); News.add('A FOREST JUST GREW IN THE MIDDLE OF THE STREET!',false,'grove',8); } },
 wmend(f,a,dt,pm,o){ if(a.t<1.2){ if(a._hp0==null) a._hp0=f.hp; if(f.hp<a._hp0-1){ a.t=a.dur; if(f.isPlayer) toast('SAP MEND BROKEN','#ff8080',700); return; }
   f.hp=Math.min(f.def.hp,f.hp+f.def.hp*WR_TUNE.mend*dt/1.2); a._hp0=f.hp; if(Math.random()<dt*25) burst(f.chest(),Math.random()<.5?WR_GREEN:0xffe28a,2,6); } },
});
function wrPull(f,o,range,dmg){ const d=dist2(f,o), ang=Math.abs(angDiff(f.yaw,Math.atan2(o.pos.x-f.pos.x,o.pos.z-f.pos.z))), hit=canHit(o)&&d<range&&ang<.7;
 const to=hit?o.chest():f.chest().add(V(Math.sin(f.yaw)*range*.7,0,Math.cos(f.yaw)*range*.7)); WR.vines.push({f,o,hit,to,t:0,m:null}); Snd.whoosh();
 if(hit){ o.takeHit(f,dmg,0,0,false,{x:f.pos.x-o.pos.x,z:f.pos.z-o.pos.z}); o.stun=Math.max(o.stun,.5); toast(o.isPlayer?'VINES DRAG YOU IN!':'PULLED IN!','#9dffb0',700); } }
WR.vines=[];

/* ---------- ultimate: RAGNAROK BLOOM ---------- */
{ const oU=v8UltUpdate; v8UltUpdate=function(f,a,dt,pm,o){ oU(f,a,dt,pm,o); if(f.def.id!=='worldroot') return;
  for(let i=0;i<4;i++) if(once(a,'r'+i,.3+i*.22)){ const R=12+i*12; ring(f.pos.x,.5,f.pos.z,R,i%2?WR_BARK:WR_LEAF,.6); for(let j=0;j<8;j++){ const an=j/8*Math.PI*2+i*.4; wrRoots(f.pos.x+Math.sin(an)*R,f.pos.z+Math.cos(an)*R,1,1,10); } Snd.crumble&&Snd.crumble(); }
  if(a.t>.4&&a.t<1.45&&canHit(o)){ o.stun=Math.max(o.stun,.3); o.kb.multiplyScalar(.8); if(Math.random()<dt*12) burst(o.pos.clone().setY(2),WR_LEAF,2,6); }
  if(once(a,'tree',1.45)){ const x=o.pos.x, z=o.pos.z; pillar(x,z,7,WR_BARK,1.4,90); pillar(x,z,12,WR_LEAF,1.1,60); ring(x,3,z,30,WR_GREEN,.8); aoe(f,o,x,z,16,WR_TUNE.ult*pm,40,44,WR_LEAF,40);
   flashScreen('#9dffb0'); game.shake=1.6; Snd.boom(); News.add('A TREE TALLER THAN THE TOWERS JUST BURST OUT OF THE ROAD!',true,'bloom',8); }
  if(a.t>1.9&&a.t<3){ if(Math.random()<dt*30){ const p=V(f.pos.x+rand(-30,30),rand(20,40),f.pos.z+rand(-30,30)); burst(p,WR_PINK,3,4); } f.hp=Math.min(f.def.hp,f.hp+f.def.hp*.05*dt/1.1); } }; }

/* ---------- Bark Shell + Future Sight: on getting hit ---------- */
{ const oH=FP.takeHit; FP.takeHit=function(src,dmg,kb,launch,cont,dir){ const me=this;
  if(me.def&&me.def.id==='worldroot'){
   if(me.wrSight&&game.time<me.wrSight&&src&&src.def&&src!==me&&!cont&&dmg>0){ me.wrSight=0; wrCounter(me,src); return; }
   if(me.wrBark&&game.time<me.wrBark){ dmg*=WR_TUNE.barkCut; kb=(kb||0)*.4; launch=(launch||0)*.3; const s0=me.stun, r=oH.call(me,src,dmg,kb,launch,cont,dir); me.stun=Math.min(me.stun,s0); if(!cont) burst(me.chest(),0xc9a26b,6,8); return r; } }
  return oH.call(me,src,dmg,kb,launch,cont,dir); }; }
function wrCounter(f,src){ const bx=src.pos.x-Math.sin(src.yaw)*12, bz=src.pos.z-Math.cos(src.yaw)*12; burst(f.chest(),WR_GREEN,30,16);
 f.pos.x=bx; f.pos.z=bz; f.yaw=Math.atan2(src.pos.x-bx,src.pos.z-bz); f.inv=Math.max(f.inv||0,.5); burst(f.chest(),WR_GREEN,30,16); wrRoots(src.pos.x,src.pos.z,8,3,14);
 src.stun=Math.max(src.stun,.9); if(src.atk&&src.atk.id!=='ultimate') src.atk=null; src.kb.multiplyScalar(0); WR.roots.push({o:src,t:.9,x:src.pos.x,z:src.pos.z});
 Snd.tone('sine',1200,300,.35,.08); banner('FUTURE SIGHT!',700); News.add('WORLDROOT SAW IT COMING!',false,'fsight',6); }

/* ---------- every frame: groves, held roots, vines, bark look ---------- */
function wrTick(dt){ if(game.mode!=='match') return;
 for(let i=WR.groves.length-1;i>=0;i--){ const G=WR.groves[i], f=G.f, o=f.opp; G.t-=dt; G.m.material.opacity=Math.min(.28,G.t*.2);
  if(!f.dead&&Math.hypot(f.pos.x-G.x,f.pos.z-G.z)<G.r){ f.energy=Math.min(100,f.energy+WR_TUNE.groveEn*dt); f.hp=Math.min(f.def.hp,f.hp+f.def.hp*WR_TUNE.groveHeal*dt); if(Math.random()<dt*6) burst(f.pos.clone().setY(2),WR_GREEN,1,4); }
  if(o&&canHit(o)&&Math.hypot(o.pos.x-G.x,o.pos.z-G.z)<G.r&&o.pos.y<6) o.slowT=Math.max(o.slowT||0,.3);
  if(G.t<=0){ scene.remove(G.m); G.m.geometry.dispose(); WR.groves.splice(i,1); } }
 for(let i=WR.roots.length-1;i>=0;i--){ const R=WR.roots[i]; R.t-=dt; if(!R.o.dead&&R.t>0){ R.o.pos.x+=(R.x-R.o.pos.x)*Math.min(1,dt*10); R.o.pos.z+=(R.z-R.o.pos.z)*Math.min(1,dt*10); } else WR.roots.splice(i,1); }
 for(let i=WR.vines.length-1;i>=0;i--){ const W=WR.vines[i], f=W.f, o=W.o; W.t+=dt; const from=f.chest().add(V(Math.sin(f.yaw)*3,0,Math.cos(f.yaw)*3)), to=W.hit?o.chest():W.to;
  if(W.m){ scene.remove(W.m); W.m.geometry.dispose(); } const mid=from.clone().lerp(to,.5), len=from.distanceTo(to);
  W.m=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,len,6),glowM(WR_LEAF,1.4)); W.m.position.copy(mid); W.m.lookAt(to); W.m.rotateX(Math.PI/2); scene.add(W.m);
  if(W.hit&&W.t<.4){ const dx=f.pos.x-o.pos.x, dz=f.pos.z-o.pos.z, d=Math.hypot(dx,dz)||1; if(d>12){ o.kb.x=dx/d*90; o.kb.z=dz/d*90; } o.stun=Math.max(o.stun,.2); }
  if(W.t>(W.hit?.45:.3)){ scene.remove(W.m); W.m.geometry.dispose(); WR.vines.splice(i,1); } }
 for(const f of [game.p,game.e]){ if(!f||f.def.id!=='worldroot') continue;
  if(f.wrBark&&game.time<f.wrBark&&Math.random()<dt*4) burst(f.chest(),0xc9a26b,1,3);
  if(f.wrSight&&game.time<f.wrSight&&Math.random()<dt*14) burst(f.chest().add(V(rand(-4,4),rand(-3,5),rand(-4,4))),WR_GREEN,1,2); } }
{ const o=updateHUD; updateHUD=function(dt){ o(dt); try{ if(!game.paused) wrTick(game.state==='fight'?dt*(game.timeScale||1):0); }catch(e){ console.error(e); } }; }
{ const oC=v8Clear; v8Clear=function(){ oC(); for(const G of WR.groves) scene.remove(G.m); for(const W of WR.vines) if(W.m) scene.remove(W.m); WR.groves=[]; WR.vines=[]; WR.roots=[]; }; }

/* ---------- CPU behaviour ---------- */
{ const oA=v8AI; v8AI=function(f,inp,dt){ oA(f,inp,dt); if(f.def.id!=='worldroot'||(f.isPlayer&&!f.pilot)) return; if(f===game.e&&typeof SB!=='undefined'&&SB.dummy!=='fight') return;
  if(game.state!=='fight'||f.stun>0||f.dead) return; const o=f.opp; if(!o) return; const d=dist2(f,o), st=f.stIdx||0, oa=o.atk, OM=oa&&MOVES[oa.id];
  const threat=oa&&(OM&&(OM.ranged||OM.cost>=25)||oa.id==='ultimate');
  if(!f.atk&&!(f.tfCd>0)){
   if(st===0&&d>55&&f.energy>20&&Math.random()<dt*.6) v8Stance(f);                  // far away: root in and charge up
   else if(st===1&&d<20&&Math.random()<dt*1.2) v8Stance(f);                          // they got close: walk out and brawl
  }
  if(!f.atk){ withSkills(f,()=>{ if(st===0&&threat&&!(f.cds.sk2>0)&&Math.random()<dt*3) useSkill(f,2);    // Bark Shell against beams and big moves
    if(st===1&&oa&&d<22&&!(f.cds[f.F.L]>0)&&f.energy>=20&&Math.random()<dt*2.5) v8Fire(f,f.F.L,true);      // future sight when rushed
    if(st===1&&f.hp<f.def.hp*.6&&d>40&&!(f.cds.sk2>0)&&Math.random()<dt*.6) useSkill(f,2); }); }       // sap mend when safe
  if(!f.atk&&st===0&&d>14&&d<WR_TUNE.reachL+2) inp.mx=inp.mz=0; }; }                 // keep mid range: his arms are long
