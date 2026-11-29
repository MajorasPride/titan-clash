/* Titan Clash GREY BOX — 2-world.js: the scene, the grey city, breakable buildings, debris, pickups, rain. */
'use strict';
let renderer, scene, camera, sun, hemi, boxGeo, rain;
const buildings = [], parts = [], pickups = [], falling = [];
const MAT = {};
const TEAM = [0x37d6ff, 0xff7a2e];                    // player 1 glow, player 2 glow
const LOW = matchMedia('(pointer:coarse)').matches;   // phones: fewer effects, no shadows
const stats = { wrecked: 0 };
let shakeAmt = 0, slowT = 0, freezeT = 0;
function shake(a) { shakeAmt = Math.max(shakeAmt, a); }

function initWorld() {
  renderer = new THREE.WebGLRenderer({ antialias: !LOW, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1.5 : 2));
  renderer.shadowMap.enabled = !LOW; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('game').appendChild(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x12161d); scene.fog = new THREE.Fog(0x12161d, 140, 560);
  camera = new THREE.PerspectiveCamera(50, 1, 1, 1500);
  hemi = new THREE.HemisphereLight(0x93a6c2, 0x22262e, .8); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xdfe8ff, .85); sun.position.set(-130, 230, 90);
  sun.castShadow = !LOW; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -230; sc.right = 230; sc.top = 230; sc.bottom = -230; sc.near = 10; sc.far = 700;
  scene.add(sun);
  boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const L = c => new THREE.MeshLambertMaterial({ color: c }), B = c => new THREE.MeshBasicMaterial({ color: c });
  MAT.body = [L(0xa9afb8), L(0x7b8089)];   // both grey: player 1 lighter, player 2 darker
  MAT.glow = [B(TEAM[0]), B(TEAM[1])];
  MAT.chunk = L(0x5d626b); MAT.dust = B(0x8d929b); MAT.white = B(0xffffff); MAT.rubble = L(0x383c43);
  MAT.pick = { hp: B(0x45e06a), energy: B(0x4d8dff), rage: B(0xff3b3b) };

  const A = TUNE.ARENA;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), L(0x3b4048));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const grid = new THREE.GridHelper(A * 2, 31, 0x5a606b, 0x4a4f59); grid.position.y = .06; scene.add(grid);  // one square = 10 units
  const bay = new THREE.Mesh(new THREE.PlaneGeometry(900, 300), B(0x16222e));   // south edge: the bay = ring out
  bay.rotation.x = -Math.PI / 2; bay.position.set(0, .1, A + 152); scene.add(bay);
  const wall = new THREE.Mesh(boxGeo, L(0x555a63)); wall.scale.set(A * 2 + 60, 3, 3); wall.position.set(0, 1.5, A + 1); scene.add(wall);

  // debris / spark pool
  for (let i = 0; i < (LOW ? 150 : 320); i++) {
    const m = new THREE.Mesh(boxGeo, MAT.chunk); m.visible = false; scene.add(m);
    parts.push({ m, vx: 0, vy: 0, vz: 0, life: 0, grav: 1, sx: 0, sy: 0, sz: 0 });
  }
  // rain
  const n = LOW ? 250 : 700, pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) { const x = rnd(-200, 200), y = rnd(0, 160), z = rnd(-200, 200); pos.set([x, y, z, x + .6, y - 5, z], i * 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x9fb0c8, transparent: true, opacity: .28 }));
  rain.frustumCulled = false; scene.add(rain);

  buildCity();
  addEventListener('resize', onResize); onResize();
}
function onResize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
}

/* ---------- the city ---------- */
function addBuilding(x, z, w, d, h, shade, wall) {
  const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(shade, shade, shade * 1.06) });
  const mesh = new THREE.Mesh(boxGeo, mat); mesh.scale.set(w, h, d); mesh.position.set(x, h / 2, z);
  mesh.castShadow = !LOW; mesh.receiveShadow = !LOW; scene.add(mesh);
  const maxhp = 40 + h * 8;
  buildings.push({ x, z, w, d, h, hp: maxhp, maxhp, state: 0, mesh, mat, wall: !!wall, rub: null, op: 1 });   // state 0 whole, 1 damaged, 2 gone
}
// Same city every time (fixed seed). Cells are 34 wide; the two centre avenues and the crossing stay open.
function buildCity() {
  for (const b of buildings) { scene.remove(b.mesh); if (b.rub) scene.remove(b.rub); }
  buildings.length = 0; falling.length = 0; stats.wrecked = 0;
  const R = seeded(7), C = 34, A = TUNE.ARENA;
  for (let gx = -4; gx <= 4; gx++) for (let gz = -4; gz <= 4; gz++) {
    if (gx === 0 || gz === 0 || (Math.abs(gx) <= 1 && Math.abs(gz) <= 1)) continue;
    const cx = gx * C, cz = gz * C, far = Math.max(Math.abs(gx), Math.abs(gz)) / 4, shade = .34 + R() * .16;
    if (gz === 4) { addBuilding(cx, cz, 24, 16, 7 + R() * 4, shade); continue; }             // docks: low warehouses by the bay
    if (R() < .35) {                                                                           // two small ones (easy to lift)
      addBuilding(cx - 7, cz + (R() - .5) * 8, 10 + R() * 3, 10 + R() * 4, 8 + R() * 8, shade);
      addBuilding(cx + 7, cz + (R() - .5) * 8, 10 + R() * 3, 10 + R() * 4, 9 + R() * 12, shade * .9);
    } else {
      const h = far < .5 ? 10 + R() * 14 : 14 + R() * 20 + far * R() * 34;
      addBuilding(cx, cz, 13 + R() * 9, 13 + R() * 9, h, shade);
    }
  }
  // three sides are a wall of skyline blocks that never break (wall splats). The fourth side is the bay.
  for (let i = -5; i <= 5; i++) {
    const p = i * 32;
    addBuilding(p, -A - 13, 30, 22, 60 + R() * 40, .22 + R() * .06, true);
    addBuilding(-A - 13, p, 22, 30, 60 + R() * 40, .22 + R() * .06, true);
    addBuilding(A + 13, p, 22, 30, 60 + R() * 40, .22 + R() * .06, true);
  }
}
function hurtBuilding(b, amt) {
  if (b.state === 2 || b.wall) return false;
  b.hp -= amt;
  if (b.hp <= 0) { wreck(b); return true; }
  if (b.state === 0 && b.hp < b.maxhp * .55) {
    b.state = 1; b.mesh.rotation.z = rnd(-.05, .05); b.mesh.rotation.x = rnd(-.05, .05); b.mat.color.multiplyScalar(.72);
    debris(b.x, b.h * .7, b.z, 6, b.w * .5, 20); SFX.crash(.35);
  }
  return false;
}
function wreck(b, quiet) {
  if (b.state === 2) return;
  b.state = 2; stats.wrecked++;                      // gone for collisions right away; the collapse itself takes time (updateFalling)
  b.rub = new THREE.Mesh(boxGeo, MAT.rubble); b.rub.scale.set(b.w * 1.1, 1.4, b.d * 1.1); b.rub.position.set(b.x, .7, b.z); b.rub.receiveShadow = !LOW; scene.add(b.rub);
  if (quiet) { b.mesh.visible = false; return; }
  b.fallT = 0; b.fallDur = 1 + b.h * .025; b.tiltX = rnd(-.25, .25); b.tiltZ = rnd(-.25, .25); b.puff = 0; falling.push(b);
  debris(b.x, b.h * .6, b.z, clamp(b.h / 4, 4, 10), b.w * .6, 22 + b.h * .3);
  SFX.crash(clamp(b.h / 40, .4, 1)); shake(clamp(b.h / 60, .25, .8));
}
// A wrecked building sinks into its own dust and leans as it goes, instead of popping out of existence.
function updateFalling(dt) {
  for (let i = falling.length - 1; i >= 0; i--) {
    const b = falling[i]; b.fallT += dt; const p = Math.min(1, b.fallT / b.fallDur), e = p * p, h = Math.max(.5, b.h * (1 - e));
    b.mesh.scale.y = h; b.mesh.position.y = h / 2; b.mesh.rotation.x = b.tiltX * e; b.mesh.rotation.z = b.tiltZ * e;
    if ((b.puff -= dt) <= 0) { b.puff = .12; dust(b.x, b.z, 3, b.w * .6); debris(b.x, h, b.z, 2, b.w * .5, 14); shake(.06); }
    if (p >= 1) { b.mesh.visible = false; falling.splice(i, 1); dust(b.x, b.z, 6, b.w * .7); }
  }
}
function pointFree(x, z, r) {
  for (const b of buildings) if (b.state < 2 && Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r) return false;
  return true;
}

/* ---------- debris, sparks, dust (one shared pool of boxes) ---------- */
let partI = 0;
function spawnPart(mat, x, y, z, vx, vy, vz, size, life, grav) {
  const p = parts[partI = (partI + 1) % parts.length];
  p.m.material = mat; p.m.visible = true; p.m.position.set(x, y, z); p.m.scale.set(size, size * rnd(.5, 1.2), size * rnd(.6, 1.2));
  p.m.rotation.set(rnd(3), rnd(3), rnd(3));
  p.vx = vx; p.vy = vy; p.vz = vz; p.life = life; p.grav = grav; p.s = size;
}
function debris(x, y, z, n, spread, power) {
  for (let i = 0; i < n; i++) spawnPart(MAT.chunk, x + rnd(-spread, spread), Math.max(1, y + rnd(-y * .5, y * .4)), z + rnd(-spread, spread),
    rnd(-power, power) * .6, rnd(.2, 1) * power, rnd(-power, power) * .6, rnd(1.2, 3.6), rnd(1.5, 3), 1);
}
function dust(x, z, n, spread) {
  for (let i = 0; i < n; i++) spawnPart(MAT.dust, x + rnd(-spread, spread), rnd(.5, 3), z + rnd(-spread, spread), rnd(-6, 6), rnd(3, 9), rnd(-6, 6), rnd(1.5, 3.5), rnd(.5, 1.1), -.02);
}
function sparks(x, y, z, n, mat, power) {
  for (let i = 0; i < n; i++) spawnPart(mat, x, y, z, rnd(-power, power), rnd(-.2, 1) * power, rnd(-power, power), rnd(.4, .9), rnd(.25, .5), .6);
}
function updateParts(dt) {
  for (const p of parts) {
    if (p.life <= 0) continue;
    p.life -= dt; if (p.life <= 0) { p.m.visible = false; continue; }
    p.vy -= TUNE.GRAV * p.grav * dt;
    const m = p.m; m.position.x += p.vx * dt; m.position.y += p.vy * dt; m.position.z += p.vz * dt;
    m.rotation.x += dt * 3; m.rotation.z += dt * 2;
    if (m.position.y < p.s * .3) { m.position.y = p.s * .3; p.vy *= -.3; p.vx *= .6; p.vz *= .6; }
    if (p.life < .3) m.scale.multiplyScalar(Math.max(.01, 1 - dt * 5));
  }
}
function updateRain(dt, cx, cz) {
  const a = rain.geometry.attributes.position, v = a.array, fall = 170 * dt;
  for (let i = 0; i < v.length; i += 6) {
    v[i + 1] -= fall; v[i + 4] -= fall;
    if (v[i + 4] < 0) { const x = cx + rnd(-200, 200), z = cz + rnd(-200, 200), y = rnd(120, 170); v[i] = x; v[i + 1] = y; v[i + 2] = z; v[i + 3] = x + .6; v[i + 4] = y - 5; v[i + 5] = z; }
  }
  a.needsUpdate = true;
}

/* ---------- pickups: green = health, blue = energy, red = rage ---------- */
let pickupT = 6;
function clearPickups() { for (const p of pickups) scene.remove(p.m); pickups.length = 0; pickupT = 6; }
function updatePickups(dt, fighters) {
  pickupT -= dt;
  if (pickupT <= 0 && pickups.length < 2) {
    pickupT = rnd(TUNE.pickupEvery[0], TUNE.pickupEvery[1]);
    for (let i = 0; i < 20; i++) {
      const x = rnd(-110, 110), z = rnd(-110, 100);
      if (!pointFree(x, z, 7)) continue;
      const kind = ['hp', 'energy', 'rage'][Math.floor(rnd(3))];
      const m = new THREE.Mesh(boxGeo, MAT.pick[kind]); m.scale.set(4, 4, 4); m.position.set(x, 5, z); scene.add(m);
      pickups.push({ kind, m, x, z }); break;
    }
  }
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i]; p.m.rotation.y += dt * 2; p.m.position.y = 5 + Math.sin(performance.now() / 300 + i) * 1.2;
    for (const f of fighters) {
      if (f.dead || f.pos.y > 6 || Math.hypot(f.pos.x - p.x, f.pos.z - p.z) > f.t.r + 4) continue;
      if (p.kind === 'hp') f.hp = Math.min(f.t.hp, f.hp + f.t.hp * .15);
      else if (p.kind === 'energy') f.energy = 100;
      else { f.rage = TUNE.rageT; callout(f, 'RAGE!'); }
      SFX.pickup(); sparks(p.x, 6, p.z, 10, MAT.pick[p.kind], 20);
      scene.remove(p.m); pickups.splice(i, 1); break;
    }
  }
}
