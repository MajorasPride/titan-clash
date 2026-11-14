// T056 Neon City kit, part 2 (Sandbox 34). Run: node sandbox/tools/neon_city_kit.js
// Makes 3 more Neon City building types (each with INTACT, DAMAGED, RUBBLE and pre-broken CHUNKS + hitboxes)
// and the Japanese street pieces (torii, shrine, stone lantern, lantern string, kei cars, bridge, dam),
// in the same format as the Blender city kit (Sandbox 26): per material key, non-indexed triangles,
// positions int16 x50, base64. Writes sandbox/src/35-neon-city-data.js, which adds them to CITYKIT.
// Our own designs, built from simple shapes in code (three.js r128, MIT). Low-poly; toon colours and
// black outlines come from the kit's own material and outline code.
const THREE=require('../../game/three.min.js'); const fs=require('fs'), path=require('path');
let seed=56; const rnd=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }, R=(a,b)=>a+(b-a)*rnd();

// a "part" = one shape with one material key. Building = list of parts.
function P(geo,key,x,y,z,ry,rx,rz){ geo=geo.index?geo.toNonIndexed():geo; const m=new THREE.Matrix4().compose(new THREE.Vector3(x||0,y||0,z||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(1,1,1)); geo.applyMatrix4(m); geo.computeBoundingBox(); return {geo,key}; }
const box=(w,h,d,key,x,y,z,ry,rx,rz)=>P(new THREE.BoxGeometry(w,h,d),key,x,(y||0)+h/2*(rx||rz?0:1),z,ry,rx,rz);   // y = bottom (unless tilted: centre)
const cyl=(r0,r1,h,key,x,y,z,seg)=>P(new THREE.CylinderGeometry(r0,r1,h,seg||8),key,x,y+h/2,z);
// frustum roof with flared eaves: square bottom w0 x d0, top w1 x d1
const roof=(w0,d0,w1,d1,h,key,x,y,z)=>{ const g=new THREE.CylinderGeometry(Math.SQRT1_2,Math.SQRT1_2,1,4,1); g.rotateY(Math.PI/4); const p=g.attributes.position;
 for(let i=0;i<p.count;i++){ const top=p.getY(i)>0; p.setX(i,p.getX(i)*(top?w1:w0)); p.setZ(i,p.getZ(i)*(top?d1:d0)); p.setY(i,top?h:0); } return P(g,key,x,y,z); };

function bbox(parts){ const b=new THREE.Box3(); for(const p of parts) b.union(p.geo.boundingBox); return b; }
const hb=b=>{ const c=b.getCenter(new THREE.Vector3()), s=b.getSize(new THREE.Vector3()); return [c.x,c.y,c.z,s.x,s.y,s.z].map(v=>+v.toFixed(2)); };
function enc(parts,off){ const by={}; for(const p of parts){ const a=p.geo.attributes.position.array; (by[p.key]=by[p.key]||[]).push(a); }
 const out={}; for(const k in by){ const n=by[k].reduce((s,a)=>s+a.length,0), I=new Int16Array(n); let o=0;
  for(const a of by[k]) for(let i=0;i<a.length;i+=3){ I[o++]=Math.round((a[i]-(off?off.x:0))*50); I[o++]=Math.round((a[i+1]-(off?off.y:0))*50); I[o++]=Math.round((a[i+2]-(off?off.z:0))*50); }
  out[k]=Buffer.from(I.buffer).toString('base64'); } return out; }
const clone=p=>({geo:p.geo.clone(),key:p.key});

// windows: a grid of small glowing panes on the front (+z) and sides
function windows(parts,w,d,y0,y1,step,keys,opt){ opt=opt||{}; const cols=Math.max(1,Math.floor((w-1)/ (opt.cw||1.6)));
 for(let y=y0;y+step*.6<=y1;y+=step) for(let i=0;i<cols;i++){ if(rnd()<(opt.off||.25)) continue; const k=keys[(rnd()*keys.length)|0], x=-w/2+(i+.5)*w/cols;
  parts.push(box((opt.ww||.9),step*.5,.12,k,x,y+step*.2,d/2+.04)); if(opt.back) parts.push(box((opt.ww||.9),step*.5,.12,k,x,y+step*.2,-d/2-.04)); }
 if(opt.sides){ const cs=Math.max(1,Math.floor((d-1)/1.8)); for(let y=y0;y+step*.6<=y1;y+=step) for(let i=0;i<cs;i++){ if(rnd()<(opt.off||.25)+.1) continue; const k=keys[(rnd()*keys.length)|0], z=-d/2+(i+.5)*d/cs;
  for(const s of [-1,1]) parts.push(box(.12,step*.5,.9,k,s*(w/2+.04),y+step*.2,z)); } } }

// ---------------- the three new building types ----------------
function stationHall(){ const p=[], W=12.4, D=10.4;
 p.push(box(W,1,D,'concrete',0,0,0));                                   // plinth
 p.push(box(W-.6,6.2,D-.6,'wallC',0,1,0));                              // hall
 p.push(box(W-.4,1.6,.2,'glassD',0,2.4,D/2-.25)); windows(p,W-1.2,D-.6,2.5,5.6,1.6,['winC','winY'],{off:.1,sides:true,cw:1.3});
 p.push(box(W+2.2,.5,D+1.4,'roof',0,7.2,0)); p.push(box(W+2.3,.18,.18,'neonC',0,7.2,D/2+.75)); p.push(box(W+2.3,.18,.18,'neonC',0,7.7,D/2+.75));
 p.push(roof(W+1.6,D+.8,W*.5,D*.25,2.2,'trim',0,7.7,0));                // big low station roof
 for(const x of [-W/2-.6,W/2+.6]) p.push(box(.4,7.2,.4,'metal',x,0,D/2+.4)); // canopy posts
 p.push(box(3,13.5,3,'wallD',W/2-2,1,-D/2+2));                          // clock tower
 p.push(roof(3.6,3.6,.6,.6,2,'roof',W/2-2,14.5,-D/2+2)); p.push(box(2,2,.12,'neonY',W/2-2,11.4,-D/2+3.56)); p.push(box(.12,2,2,'neonY',W/2-.44,11.4,-D/2+2));
 p.push(box(6.4,1.5,.15,'neonP',-1.4,5.3,D/2-.18));                     // station sign panel (text goes on it at runtime)
 p.push(box(W-1,.35,.6,'line',0,1,D/2+.2));                             // platform edge stripe
 return {id:'station_hall',name:'STATION HALL',about:'Neon City train station: big low roof, clock tower, sign panel over the doors.',parts:p}; }

function pagodaShop(){ const p=[], tiers=5; let w=10, y=0;
 p.push(box(11,1,11,'concrete',0,0,0)); y=1;
 for(let t=0;t<tiers;t++){ const h=t===0?5:3.6, s=w;
  p.push(box(s,h,s,t%2?'wallE':'wallA',0,y,0)); windows(p,s,s,y+.6,y+h-.4,h-.8,['winY','winY','winP'],{off:.15,back:true,sides:true,cw:1.4,ww:1});
  p.push(box(s+.14,.35,s+.14,'vermil',0,y+h-.35,0));
  p.push(roof(s+3.2,s+3.2,s*.82,s*.82,1.3,'roof',0,y+h,0)); p.push(box(s+3.3,.16,.16,'lantR',0,y+h+.02,(s+3.2)/2)); p.push(box(.16,.16,s+3.3,'lantR',(s+3.2)/2,y+h+.02,0));
  for(const [x,z] of [[1,1],[-1,1],[1,-1],[-1,-1]]) p.push(box(.45,.7,.45,'lantR',x*(s/2+1.2),y+h-.75,z*(s/2+1.2)));   // corner lanterns
  y+=h+1.3; w*=.8; }
 p.push(cyl(.15,.2,4,'metal',0,y,0)); for(let i=0;i<5;i++) p.push(cyl(.55-.06*i,.55-.06*i,.18,'neonY',0,y+.5+i*.6,0,8));       // spire rings
 return {id:'pagoda_shop',name:'PAGODA SHOP',about:'Five stacked roofs with red lantern trim, shops on every floor.',parts:p}; }

function alleyStack(){ const p=[], W=7.4, D=10.6, F=5; let y=0;
 for(let f=0;f<F;f++){ const h=f===0?4:3.4, inset=f%2?.25:0;
  p.push(box(W-inset*2,h,D-inset*2,['wallB','wallC','wallE','wallA','wallD'][f],0,y,0));
  const k=['neonP','neonY','neonC','neonG','neonV'][(f*2+1)%5];
  p.push(box(W+.6,.18,1.2,k,0,y+h-.9,D/2+.5)); p.push(box(W-1.2,h*.42,.12,f===0?'winY':['winP','winC','winY','winV'][f%4],0,y+.5,D/2+.05)); // awning + shop window
  windows(p,W,D,y+.6,y+h-.4,h-.8,['winY','winC'],{off:.4,sides:true,cw:1.6});
  if(f>0){ p.push(box(1.1,.8,.7,'metal',-W/2+.9,y+.3,D/2+.4)); p.push(box(1,.12,1,'metal',W/2+.5,y,D/2-1)); }   // AC unit + stair landing
  y+=h; }
 p.push(box(.16,y,.16,'metal',W/2+1,0,D/2-1.5)); p.push(box(.16,y,.16,'metal',W/2+1,0,D/2-.5));       // outside stair rails
 p.push(box(W+.3,.6,D+.3,'roof',0,y,0)); p.push(box(1.6,2.4,1.6,'metal',-1.6,y+.6,-2)); p.push(box(3.6,2.2,.2,'neonC',1,y+.6,D/2-.4));
 return {id:'alley_stack',name:'ALLEY STACK',about:'A narrow stack of tiny shops, one per floor, awnings, AC units and an outside stair.',parts:p}; }

// damaged: a bite out of the top corner, scorch, glowing hot edges, slight wreck
function damaged(B){ const b=bbox(B.parts), s=b.getSize(new THREE.Vector3()); const cx=b.max.x-s.x*.38, cy=b.max.y-s.y*.3, cz=b.max.z-s.z*.38;
 const bite=new THREE.Box3(new THREE.Vector3(cx,cy,cz),b.max.clone().addScalar(1)); const out=[];
 for(const p of B.parts){ if(bite.intersectsBox(p.geo.boundingBox)&&p.geo.boundingBox.min.y>cy-1) continue; out.push(clone(p)); }
 for(let i=0;i<5;i++) out.push(box(R(1,2.4),R(.6,1.4),.14,'scorch',R(b.min.x+1,b.max.x-1),R(b.min.y+2,cy),b.max.z+.06));
 for(let i=0;i<4;i++) out.push(box(R(.6,1.6),.2,.2,'hot',R(cx-1,b.max.x-.5),cy+R(-.6,.4),R(cz,b.max.z)));
 out.push(box(s.x*.4,.6,s.z*.4,'concrete',cx-s.x*.05,cy-1.1,cz-s.z*.05));
 return out; }
function rubble(B){ const b=bbox(B.parts), s=b.getSize(new THREE.Vector3()), out=[], H=Math.max(3.5,s.y*.28);
 const keys=['concrete','concrete','wallA','wallC','roof','rebar','scorch','trim'];
 for(let i=0;i<26;i++){ const r=R(0,1), a=R(0,6.28), x=Math.cos(a)*r*s.x*.5, z=Math.sin(a)*r*s.z*.5, w=R(1.2,3.6), h=R(.6,2.2)*(1.2-r*.6);
  out.push(box(w,h,R(1,3),keys[(rnd()*keys.length)|0],x,R(0,H*(1-r)),z,R(0,3),R(-.6,.6),R(-.6,.6))); }
 for(let i=0;i<4;i++) out.push(box(R(.8,2),.18,.18,['neonP','neonC','hot'][i%3],R(-s.x*.3,s.x*.3),R(.5,H*.7),R(-s.z*.3,s.z*.3),R(0,3),0,R(-.8,.8)));
 for(const p of out){ p.geo.computeBoundingBox(); if(p.geo.boundingBox.min.y<0) p.geo.translate(0,-p.geo.boundingBox.min.y,0); p.geo.computeBoundingBox(); }
 return out; }
// chunks: cut the intact building into a 2 x 2 x N grid of real pieces (they keep their windows and neon)
function chunks(B){ const b=bbox(B.parts), s=b.getSize(new THREE.Vector3()), ny=Math.max(2,Math.min(4,Math.round(s.y/7))), cells={};
 for(const p of B.parts){ const c=p.geo.boundingBox.getCenter(new THREE.Vector3()); if(c.y<1.2) continue;
  const k=[c.x<(b.min.x+b.max.x)/2?0:1, Math.min(ny-1,Math.floor((c.y-b.min.y)/s.y*ny)), c.z<(b.min.z+b.max.z)/2?0:1].join(); (cells[k]=cells[k]||[]).push(p); }
 return Object.values(cells).filter(ps=>ps.length>=2).sort((a,b2)=>bbox(b2).max.y-bbox(a).max.y).slice(0,9).map(ps=>{ const bb=bbox(ps), c=bb.getCenter(new THREE.Vector3());
  return {at:[c.x,c.y,c.z].map(v=>+v.toFixed(2)),mesh:enc(ps,c),hitbox:[c.x,c.y,c.z].map(v=>+v.toFixed(2)).concat(hb(bb).slice(3))}; }); }

function building(B){ const dm=damaged(B), rb=rubble(B), bb=bbox(B.parts);
 return {id:B.id,name:B.name,about:B.about,size:hb(bb).slice(3),intact:enc(B.parts),damaged:enc(dm),rubble:enc(rb),hitbox:{intact:hb(bb),damaged:hb(bbox(dm)),rubble:hb(bbox(rb))},chunks:chunks(B),t056:1}; }

// ---------------- street pieces (props) ----------------
function torii(){ const p=[], W=7.5, H=8.5;
 for(const x of [-W/2,W/2]){ p.push(cyl(.38,.46,H,'vermil',x,0,0,8)); p.push(cyl(.55,.55,.7,'roof',x,0,0,8)); }
 p.push(box(W+1.8,.5,.75,'vermil',0,H-.4,0)); p.push(box(W+3,.45,.95,'roof',0,H+.1,0));                         // shimaki + kasagi
 for(const s of [-1,1]) p.push(box(1,.4,.95,'roof',s*(W/2+1.6),H+.25,0,0,0,s*.35));                              // turned-up ends
 p.push(box(W+.6,.42,.5,'vermil',0,H-2.2,0)); p.push(box(.4,1.7,.3,'roof',0,H-2,0)); p.push(box(1.2,1.1,.12,'neonY',0,H-1.9,.18)); // nuki + plaque
 return {id:'torii',name:'TORII GATE',parts:p}; }
function shrine(){ const p=[];
 p.push(box(5.6,.6,5.6,'concrete',0,0,0)); p.push(box(3.8,2.6,3.4,'wallE',0,.6,0)); p.push(box(2.2,1.4,.1,'lantY',0,1,1.72));
 p.push(roof(5.6,5.2,1.2,.6,2.2,'roof',0,3.2,0)); p.push(box(5.7,.22,.22,'vermil',0,3.2,2.6)); p.push(box(1.6,.3,.3,'vermil',0,5.4,0));
 for(const x of [-2.2,2.2]){ p.push(cyl(.08,.08,1.4,'metal',x,2,2.45,6)); p.push(cyl(.42,.42,.85,'lantR',x,2.4,2.45,10)); }
 return {id:'shrine',name:'SMALL SHRINE',parts:p}; }
function stoneLantern(){ const p=[]; p.push(cyl(.75,.9,.5,'concrete',0,0,0,6)); p.push(cyl(.28,.35,1.6,'concrete',0,.5,0,6)); p.push(box(1.3,.3,1.3,'concrete',0,2.1,0));
 p.push(box(.95,.85,.95,'lantY',0,2.4,0)); p.push(roof(1.9,1.9,.3,.3,.9,'concrete',0,3.25,0)); p.push(cyl(.12,.18,.35,'concrete',0,4.15,0,6));
 return {id:'stone_lantern',name:'STONE LANTERN',parts:p}; }
function lanternString(){ const p=[], L=14; for(const x of [-L/2,L/2]) p.push(cyl(.14,.18,6,'metal',x,0,0,6));
 p.push(box(L,.06,.06,'metal',0,5.7,0)); for(let i=0;i<7;i++){ const x=-L/2+1.5+i*(L-3)/6, y=5.6-Math.sin((i+.5)/7*Math.PI)*.9; p.push(cyl(.36,.36,.8,i%3===1?'lantY':'lantR',x,y-.8,0,10)); p.push(box(.5,.08,.5,'roof',x,y-.06,0)); }
 return {id:'lantern_string',name:'LANTERN STRING',parts:p}; }
function keiCar(key,id){ const p=[]; p.push(box(1.6,.75,3.1,key,0,.35,0)); p.push(box(1.5,.85,1.9,key,0,1.1,-.25)); p.push(box(1.52,.6,1.7,'glassD',0,1.2,-.2));
 for(const [x,z] of [[-.78,.95],[.78,.95],[-.78,-1],[.78,-1]]) p.push(box(.2,.6,.6,'tire',x,.05,z)); p.push(box(1.2,.2,.08,'winY',0,.75,1.56)); p.push(box(1.2,.16,.08,'neonP',0,.75,-1.56));
 return {id,name:'KEI CAR',parts:p}; }
function bridge(){ const p=[], L=17, W=11;   // one span, laid end to end across the river
 p.push(box(L,1.1,W,'concrete',0,2.2,0)); p.push(box(L,.06,.22,'line',0,3.31,0)); for(const z of [-W/2+.6,W/2-.6]){ p.push(box(L,.8,.25,'metal',0,3.3,z)); p.push(box(L,.08,.08,'neonC',0,4.1,z)); }
 for(const x of [-L/2+1,L/2-1]){ p.push(box(1.4,2.4,W-1,'concrete',x,0,0)); for(const z of [-W/2+.6,W/2-.6]){ p.push(cyl(.12,.12,4,'metal',x,3.3,z,6)); p.push(box(.6,.3,.6,'winY',x,7.2,z)); } }
 return {id:'bridge_span',name:'BRIDGE SPAN',parts:p}; }
function dam(){ const p=[], W=70, H=30, D=9;
 p.push(box(W,H,D,'concrete',0,0,0)); p.push(box(W+2,1.4,D+2,'trim',0,H,0)); p.push(box(W,1,1.2,'neonY',0,H+1.4,D/2));
 for(let i=0;i<6;i++){ const x=-W/2+7+i*(W-14)/5; p.push(box(5,H*.75,.6,'concrete',x,0,D/2+.3)); p.push(box(3,1.2,.2,'winC',x,H*.62,D/2+.65)); p.push(box(.5,.5,.2,'neonP',x,H-3,D/2+.15)); }
 for(let i=0;i<5;i++){ const x=-W/2+14+i*(W-28)/4; p.push(box(2.6,5,2.6,'wallD',x,H+1.4,0)); p.push(box(1.8,.8,.12,'winY',x,H+3.4,1.35)); }
 p.push(box(26,4,.2,'neonC',0,H-9,D/2+.7));                                       // big sign panel for the dam name (text at runtime)
 return {id:'dam',name:'NEON DAM',parts:p}; }

const B=[stationHall(),pagodaShop(),alleyStack()].map(building);
const props=[torii(),shrine(),stoneLantern(),lanternString(),keiCar('carW','kei_white'),keiCar('carY','kei_yellow'),keiCar('carT','kei_teal'),bridge(),dam()]
 .map(x=>({id:x.id,name:x.name,mesh:enc(x.parts),hitbox:hb(bbox(x.parts)),t056:1}));
const palette={vermil:'#b8321f',lantR:'#ff4a2a',lantY:'#ffcf6a',carW:'#c9c6d6',carY:'#d8b23a',carT:'#2c8f8a',tire:'#0d0c12'};
const js=`/* T056 Neon City kit, part 2 (Sandbox 34), written by sandbox/tools/neon_city_kit.js. Do not edit by hand: re-run the script.
   Adds 3 building types (Station Hall, Pagoda Shop, Alley Stack) and the Japanese street pieces to CITYKIT (Sandbox 26 format).
   Our own designs, made from simple shapes in code. Positions are int16 x50, base64. */
Object.assign(CITYKIT.palette,${JSON.stringify(palette)});
CITYKIT.glow.push('lantR','lantY');
CITYKIT.buildings.push(...${JSON.stringify(B)});
CITYKIT.props.push(...${JSON.stringify(props)});
`;
fs.writeFileSync(path.join(__dirname,'..','src','35-neon-city-data.js'),js);
console.log('buildings',B.map(b=>b.id+' '+b.size.join('x')+' chunks '+b.chunks.length).join(' | '));
console.log('props',props.map(p=>p.id+' '+p.hitbox.slice(3).join('x')).join(' | '));
console.log('size',(js.length/1024).toFixed(0)+' KB');
