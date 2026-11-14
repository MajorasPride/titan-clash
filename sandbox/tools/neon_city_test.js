// Neon City look pass check (T056, Sandbox 34): node sandbox/tools/neon_city_test.js outdir [phone]
// before/after pictures (NEON CITY LOOK off / on, same camera), 9 kit building types, signs, lane lights, street and
// river pieces, no new lights (the city is lit by its own neon only), darker kit walls, breakables, throwing a torii,
// damage swap keeps working, the menu, page errors.
const {chromium}=require('/opt/npm-tools/node_modules/playwright'); const path=require('path');
(async()=>{ const out=process.argv[2]||'.'; const phone=process.argv[3]==='phone'; const pre=phone?'phone-':'';
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const ctx=await browser.newContext(phone?{viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:960,height:540},deviceScaleFactor:1});
 const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(String(e.message).slice(0,300)));
 await page.goto('file://'+path.resolve(__dirname,'..','titan-clash-sandbox.html'));
 const ready=async()=>{ for(let w=0;w<80;w++){ await page.waitForTimeout(250); if(await page.evaluate(()=>typeof game!=='undefined'&&!!(game.p&&game.e&&game.state==='fight'))) break; } await page.waitForTimeout(900); };
 await ready(); let pass=true; const chk=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) pass=false; };
 // fixed camera so before / after match
 await page.evaluate(()=>{ window.__P=new THREE.Vector3(30,26,62); window.__T=new THREE.Vector3(0,6,0); const o=render; render=function(){ if(window.__P){ camera.position.copy(__P); camera.lookAt(__T); camera.updateMatrixWorld(); } return o(); }; });
 const mean=async()=>{ const b=(await page.screenshot()).toString('base64'); return page.evaluate(async b=>{ const im=new Image(); im.src='data:image/png;base64,'+b; await im.decode(); const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d'); g.drawImage(im,0,0); const d=g.getImageData(0,0,c.width,c.height).data; let s=0; for(let i=0;i<d.length;i+=4) s+=(d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722); return s/(d.length/4); },b); };
 const lights=()=>page.evaluate(()=>{ let n=0; scene.traverse(o=>{ if(o.isLight) n++; }); return n; });
 // before: Sandbox 33 city (NEON CITY LOOK off)
 await page.evaluate(()=>{ NC.on=false; sbStart(); }); await ready(); await page.waitForTimeout(600);
 const L0=await lights(); await page.screenshot({path:path.join(out,pre+'before.png')}); const m0=await mean();
 const off=await page.evaluate(()=>({types:[...new Set(city.filter(b=>b.ck).map(b=>b.ck.K.id))].length,signs:NC.stats.signs||0}));
 chk(off.types<=6&&off.signs===0,'LOOK off = Sandbox 33 city ('+off.types+' kit types, no new signs)');
 // after
 await page.evaluate(()=>{ NC.on=true; sbStart(); }); await ready(); await page.waitForTimeout(600);
 const L1=await lights(); await page.screenshot({path:path.join(out,pre+'after.png')}); const m1=await mean();
 const st=await page.evaluate(()=>NC.stats); console.log(JSON.stringify(st));
 chk(st.types>=7,'new building types in the city ('+st.types+' kit types; kit has '+(await page.evaluate(()=>CITYKIT.buildings.length))+')');
 chk(st.signs>20,'made-up shop and kanji signs on the kit buildings ('+st.signs+')');
 chk(st.lanes>200,'lane lights on the streets ('+st.lanes+' pieces)');
 chk(st.shrines>=1&&st.torii>=1&&st.lantern>=2&&st.strings>=4&&st.kei>=4,'street pieces: shrines '+st.shrines+', torii '+st.torii+', stone lanterns '+st.lantern+', lantern strings '+st.strings+', kei cars '+st.kei);
 chk(st.bridges>=1&&st.dam===1,'river pieces: '+st.bridges+' bridges, dam '+st.dam);
 chk(L1===L0,'no new lights: the city is lit by its own neon only ('+L0+' -> '+L1+')');
 // the darkening on its own (same city, same frame): dark 0 vs default
 await page.evaluate(()=>{ NC.signs=false; NC.lanes=false; ncSync3d(); NC.dark=0; }); await page.waitForTimeout(500); const d0=await mean();
 await page.evaluate(()=>{ NC.dark=.6; }); await page.waitForTimeout(500); const d1=await mean();
 await page.evaluate(()=>{ NC.signs=true; NC.lanes=true; ncSync3d(); });
 chk(d1<d0,'kit walls drawn darker at night (mean '+d0.toFixed(1)+' -> '+d1.toFixed(1)+', signs hidden)');
 console.log('info picture brightness before '+m0.toFixed(1)+' after '+m1.toFixed(1)+' (after includes the new signs)');
 chk(m1<=m0*1.15,'whole picture no brighter than the Sandbox 33 night (within 15%)');
 await page.evaluate(()=>{ window.__P=null; });
 // breakables: walk the dummy through a shrine and a lantern string
 const br=await page.evaluate(async()=>{ const r={}; for(const id of ['shrine','lantern_string','bridge_span']){ const p=NC.pieces.find(q=>q.id===id&&!q.broken); if(!p){ r[id]='none'; continue; }
   game.e.pos.set(p.x,0,p.z); await new Promise(s=>setTimeout(s,400)); r[id]=p.broken; } return r; });
 chk(Object.values(br).every(v=>v===true||v==='none')&&br.shrine===true,'titans knock street pieces flying '+JSON.stringify(br));
 // pick up and throw a torii (VALOR can grab)
 await page.evaluate(()=>{ SB.me='valor'; SB.opp='infernoth'; SB.dummy='stand'; sbStart(); }); await ready();
 const th=await page.evaluate(async()=>{ const p=game.p, pr=props.find(q=>q.kind==='torii'&&q.state==='idle'); if(!pr) return 'no torii';
   p.pos.set(pr.obj.position.x+2,0,pr.obj.position.z); const g=p.tryGrab(); const held=p.held===pr; p.throwHeld(1); await new Promise(s=>setTimeout(s,300)); return {g,held,state:pr.state}; });
 chk(th&&th.held&&(th.state==='fly'||th.state==='idle'||th.state==='gone'),'torii can be picked up and thrown '+JSON.stringify(th));
 // a hit building swaps to damaged and its signs flicker
 const dm=await page.evaluate(async()=>{ const b=city.find(q=>q.ck&&q.alive&&q.ck.K.t056); if(!b) return 'no new-type building'; b.hp=b.hpMax*.5; bStage(b,1,0); await new Promise(s=>setTimeout(s,300));
   const fl=b.ck.damaged.children.filter(c=>c.userData.ncSign).length; crumble(b,1,0); return {id:b.ck.K.id,damaged:b.ck.stage===1,flickerSigns:fl,down:!b.alive}; });
 chk(dm&&dm.damaged&&dm.down,'new building type: damaged -> rubble works '+JSON.stringify(dm));
 // the menu
 const mn=await page.evaluate(()=>{ sbMenuOpen(true); const b=[...document.querySelectorAll('#sbMenu [data-nc]')].map(x=>x.textContent); const r=!!document.querySelector('#sbMenu [data-ncr]'); sbMenuOpen(false); return {b,r}; });
 chk(mn.b.length===4&&mn.r,'⚙ NEON CITY section: '+mn.b.join(', ')+' + CITY DARKNESS');
 await page.waitForTimeout(800); await page.screenshot({path:path.join(out,pre+'fight.png')});
 chk(errs.length===0,'no page errors '+JSON.stringify(errs));
 console.log(pass?'PASS':'FAIL'); await browser.close(); process.exit(pass?0:1); })();
