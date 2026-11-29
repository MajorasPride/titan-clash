/* Titan Clash GREY BOX — 4-game.js: CPU brain, arena camera, HUD, rounds, menus, main loop. */
'use strict';
const game = { state: 'menu', prev: null, mode: 'cpu', level: 'normal', pace: 'giant', pick: ['shield', 'kaiju'], round: 1, timer: 99, t: 0, f: [], clash: null, winner: null };
let camKick = 0, flashT = 0, bigT = 0, last = 0;
const cam = { ang: 0, pos: new THREE.Vector3(0, 110, 230), look: new THREE.Vector3(0, 10, 0), tmp: new THREE.Vector3() };
const camFwd = { x: 0, z: -1 }, camRight = { x: 1, z: 0 };   // stick directions on the ground, set by the camera
const $ = id => document.getElementById(id);
const el = { hud: $('hud'), big: $('big'), clash: $('clash'), clashFill: $('clashFill'), timer: $('timer'), menu: $('menu'), pause: $('pause'), touch: $('touch'), pauseBtn: $('pauseBtn'),
  hp: [$('hp0'), $('hp1')], sh: [$('sh0'), $('sh1')], en: [$('en0'), $('en1')], n: [$('n0'), $('n1')], tag: [$('tag0'), $('tag1')], w: [$('w0'), $('w1')] };
const tagT = [0, 0];
const TC = { auto: true, inputs: [null, null] };            // test hooks (see tools/test.js)

function announce(text, dur) { el.big.textContent = text; el.big.classList.add('on'); bigT = dur; }
function callout(f, text) { el.tag[f.pi].textContent = text; tagT[f.pi] = 1.3; }
function show(e, on) { e.classList.toggle('on', !!on); }

/* ---------- CPU brain: decides a few times a second, like a person would ---------- */
function newCpu() { return { t: 0, mx: 0, mz: 0, strafe: 1, act: null, blockT: 0 }; }
function cpuThink(f, dt) {
  const c = f.cpu, o = f.other, L = TUNE.cpu[game.level], inp = { wx: 0, wz: 0, block: false };
  const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d, gap = d - f.t.r - o.t.r;
  if ((c.t -= dt) <= 0) {
    c.t = L.think * rnd(.7, 1.3); c.mx = 0; c.mz = 0; c.act = null; c.blockT = 0;
    const reach = f.t.light[0].reach, sp = f.t.special, hv = f.t.heavy, r = Math.random();
    const toward = k => { c.mx = nx * k - nz * c.strafe * .35; c.mz = nz * k + nx * c.strafe * .35; };
    if (Math.random() < .1) c.strafe = -c.strafe;
    const threat = o.state === 'attack' && ((o.phase === 0 && gap < (o.move.reach || 40) + 6) || (o.move.kind === 'rush' && o.phase < 2 && d < 70));
    const oDown = !!NOHIT[o.state];
    let pk = null; for (const p of pickups) if (Math.hypot(p.x - f.pos.x, p.z - f.pos.z) < 45) pk = p;
    if (f.carry) { if (d < 120 && !oDown) c.act = 'light'; else toward(1); }
    else if (f.state === 'attack' && f.move.kind === 'melee' && !f.move.heavy && r < L.aggro) c.act = 'light';     // keep the chain going
    else if (threat && r < L.block) { if (Math.random() < .3 && f.dashCd <= 0) { c.act = 'dash'; c.mx = -nz * c.strafe; c.mz = nx * c.strafe; } else c.blockT = .45; }
    else if (pk && r < .5) { const px = pk.x - f.pos.x, pz = pk.z - f.pos.z, pl = Math.hypot(px, pz) || 1; c.mx = px / pl; c.mz = pz / pl; }
    else if (oDown) { if (gap > reach + 8) toward(1); else if (r < .3) c.act = 'grab'; }                           // rival is down: maybe rip up a building
    else if (f.type === 'gun' && gap < 20 && r < .5) { toward(-1); if (f.dashCd <= 0 && r < .2) c.act = 'dash'; }  // the gun mech keeps its distance
    else if (gap > reach + 2) {
      const want = sp.kind === 'beam' ? d < 110 : sp.kind === 'volley' ? d > 30 : sp.kind === 'rush' ? d < 70 : d < 85;
      if (f.energy >= sp.cost && want && r < L.aggro * .5) c.act = 'special';
      else if (hv.kind === 'shot' && d > 25 && r < L.aggro * .7) c.act = 'heavy';
      else if (hv.kind === 'rush' && d < 65 && d > 20 && r < L.aggro * .45) c.act = 'heavy';
      else toward(1);
    }
    else if (r > L.aggro) { if (Math.random() < .5) c.blockT = .35; else toward(-1); }
    else if (o.state === 'block' && Math.random() < .6) c.act = 'grab';
    else if (r < L.aggro * .15) c.act = 'grab';
    else if (r < L.aggro * .42 && hv.kind === 'melee') c.act = 'heavy';
    else c.act = 'light';
  }
  inp.wx = c.mx; inp.wz = c.mz;
  if (c.blockT > 0) { c.blockT -= dt; inp.block = true; }
  if (c.act) { inp[c.act] = true; c.act = null; }
  return inp;
}
function inputFor(f, dt) {
  if (TC.inputs[f.pi]) return TC.inputs[f.pi](f);
  if (game.state !== 'fight') return { wx: 0, wz: 0 };
  if (f.cpu) return cpuThink(f, dt);
  if (game.mode === 'training' && f.pi === 1) return { wx: 0, wz: 0 };
  const o = readInput(f.pi, game.mode !== '2p');
  o.wx = camRight.x * o.sx + camFwd.x * o.sy; o.wz = camRight.z * o.sx + camFwd.z * o.sy;
  return o;
}

/* ---------- arena camera: side-on, keeps both fighters in view, never flips ---------- */
function updateCamera(rdt) {
  const a = game.f[0], b = game.f[1], mx = (a.pos.x + b.pos.x) / 2, mz = (a.pos.z + b.pos.z) / 2, my = Math.max(a.pos.y, b.pos.y, 0) * .4;
  const lx = b.pos.x - a.pos.x, lz = b.pos.z - a.pos.z, d = Math.hypot(lx, lz);
  if (d > 4) {
    let want = Math.atan2(-lz, lx);                       // sideways to the line between the fighters
    if (Math.cos(want - cam.ang) < 0) want += Math.PI;     // stay on the side we are already on
    cam.ang += clamp(angDiff(cam.ang, want), -1.1 * rdt, 1.1 * rdt);
  }
  const nx = Math.sin(cam.ang), nz = Math.cos(cam.ang), wide = camera.aspect < 1 ? 1 / Math.pow(camera.aspect, .75) : 1;
  const dist = (26 + d * .6) * wide, h = 10 + d * .12 + my;        // low and close, so the titans look big
  cam.pos.lerp(cam.tmp.set(mx + nx * dist, h, mz + nz * dist), 1 - Math.exp(-4 * rdt));
  cam.look.lerp(cam.tmp.set(mx, 14 + my, mz), 1 - Math.exp(-7 * rdt));
  camera.position.copy(cam.pos);
  if (shakeAmt > .01) { camera.position.x += rnd(-1, 1) * shakeAmt * 4; camera.position.y += rnd(-1, 1) * shakeAmt * 4; }
  camera.lookAt(cam.look);
  camKick = Math.max(0, camKick - rdt * 2.5); camera.fov = 50 + camKick * 7; camera.updateProjectionMatrix();
  camFwd.x = -nx; camFwd.z = -nz; camRight.x = -camFwd.z; camRight.z = camFwd.x;
  for (const bl of buildings) {                            // buildings between the camera and the fight turn see-through
    if (bl.state === 2) continue;
    const vx = bl.x - mx, vz = bl.z - mz, along = vx * nx + vz * nz; let want = 1;
    if (along > 3 && along < dist + 30) {
      const lat = Math.abs(vx * nz - vz * nx), cone = (d * .5 + 26) * (1 - along / (dist + 30)) + Math.max(bl.w, bl.d) * .6 + 6;
      if (lat < cone) want = .14;
    }
    if (bl.op === want) continue;
    bl.op += clamp(want - bl.op, -rdt * 4, rdt * 4); bl.mat.opacity = bl.op;
    const tr = bl.op < .99; if (bl.mat.transparent !== tr) { bl.mat.transparent = tr; bl.mat.depthWrite = !tr; bl.mat.needsUpdate = true; }
  }
}

/* ---------- HUD ---------- */
function updateHUD() {
  for (const f of game.f) {
    const i = f.pi;
    el.hp[i].style.width = (f.hp / f.t.hp * 100) + '%'; el.sh[i].style.width = (Math.max(0, f.shield) / f.t.shield * 100) + '%'; el.en[i].style.width = f.energy + '%';
    el.sh[i].parentNode.classList.toggle('broken', f.shieldBroken);
  }
  el.timer.textContent = game.mode === 'training' ? '∞' : Math.max(0, Math.ceil(game.timer));
  show(el.clash, !!game.clash); if (game.clash) el.clashFill.style.width = (50 + game.clash.bal * 50) + '%';
}
function setPips() { for (const f of game.f) el.w[f.pi].innerHTML = Array.from({ length: TUNE.WINS }, (_, k) => '<b class="' + (k < f.wins ? 'on' : '') + '"></b>').join(''); }

/* ---------- match and round flow ---------- */
function startMatch() {
  audioInit();
  for (const f of game.f) removeFighter(f);
  clearShots(); clearPickups(); buildCity();
  game.f = [makeFighter(game.pick[0], 0), makeFighter(game.pick[1], 1)];
  game.f[0].other = game.f[1]; game.f[1].other = game.f[0];
  if (game.mode === 'cpu' || game.mode === 'watch') game.f[1].cpu = newCpu();
  if (game.mode === 'watch') game.f[0].cpu = newCpu();
  const who = ['P1', game.mode === '2p' ? 'P2' : game.mode === 'training' ? 'DUMMY' : 'CPU']; if (game.mode === 'watch') who[0] = 'CPU';
  for (const f of game.f) el.n[f.pi].textContent = who[f.pi] + ' · ' + f.t.name;
  game.round = 1; cam.ang = 0; startRound();
  show(el.menu, false); show(el.pause, false); show(el.hud, true); show(el.pauseBtn, true); show(el.touch, touch.on);
}
function startRound() {
  resetFighter(game.f[0], -26, 0, Math.PI / 2); resetFighter(game.f[1], 26, 0, -Math.PI / 2);
  sndPitch = game.pace === 'giant' ? .7 : 1;
  clearShots(); clearPickups(); game.clash = null; game.timer = TUNE.ROUND_TIME; game.state = 'intro'; game.t = 0; slowT = 0; freezeT = 0;
  const r = Math.min(2, game.round - 1);                   // the storm builds each round
  rain.material.opacity = [.18, .3, .45][r]; scene.fog.far = [560, 500, 430][r];
  setPips(); announce(game.mode === 'training' ? 'TRAINING' : 'ROUND ' + game.round, 1.3);
}
function checkEnd(dt) {
  const [a, b] = game.f;
  if (game.mode === 'training') { for (const f of game.f) if (f.out) resetFighter(f, f.pi ? 38 : -38, 0, f.pi ? -Math.PI / 2 : Math.PI / 2); return; }
  game.timer -= dt * Math.min(1, TUNE.PACE[game.pace]);     // GIANT pace: the clock runs at giant speed too
  let loser = null, why = '';
  if (a.out || b.out) { loser = a.out ? a : b; why = 'RING OUT'; }
  else if (a.dead || b.dead) { loser = a.dead ? a : b; why = 'K.O.'; }
  else if (game.timer <= 0) { loser = a.hp / a.t.hp < b.hp / b.t.hp ? a : b; why = 'TIME'; }
  if (!why) return;
  game.state = 'roundEnd'; game.t = 0; game.winner = loser.other; game.winner.wins++; setPips(); announce(why, 2.2); SFX.bell();
}
function nextRound() {
  const w = game.winner;
  if (w.wins < TUNE.WINS) { game.round++; startRound(); return; }
  game.state = 'matchEnd';
  $('pauseTitle').textContent = el.n[w.pi].textContent.split(' · ')[0] + ' wins';
  $('pauseInfo').textContent = stats.wrecked + ' buildings wrecked. Was it fun? Tell Claude what to keep, change or cut.';
  $('resumeBtn').style.display = 'none'; $('rematchBtn').textContent = 'Rematch'; show(el.pause, true);
}
function togglePause() {
  if (game.state === 'paused') { game.state = game.prev; show(el.pause, false); return; }
  if (!['intro', 'fight', 'roundEnd'].includes(game.state)) return;
  game.prev = game.state; game.state = 'paused';
  $('pauseTitle').textContent = 'Paused'; $('pauseInfo').textContent = ''; $('resumeBtn').style.display = ''; $('rematchBtn').textContent = 'Restart match'; show(el.pause, true);
}
function toMenu() {
  game.state = 'menu'; show(el.pause, false); show(el.hud, false); show(el.pauseBtn, false); show(el.touch, false); show(el.clash, false); show(el.menu, true);
}

/* ---------- one step of the fight ---------- */
function separate(a, b) {                                   // two bodies cannot stand in the same spot; the lighter one gives way
  if (!GROUNDED[a.state] || !GROUNDED[b.state] || a.air || b.air) return;
  const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = a.t.r + b.t.r; if (d >= min) return;
  const nx = d > .01 ? dx / d : 1, nz = d > .01 ? dz / d : 0, push = min - d, wa = b.t.mass / (a.t.mass + b.t.mass);
  a.pos.x -= nx * push * wa; a.pos.z -= nz * push * wa; b.pos.x += nx * push * (1 - wa); b.pos.z += nz * push * (1 - wa);
  a.root.position.copy(a.pos); b.root.position.copy(b.pos);
}
function simulate(dt) {
  const fdt = dt * TUNE.PACE[game.pace], [a, b] = game.f;
  game.t += dt;
  if (game.state === 'intro' && game.t > 1.5) { game.state = 'fight'; announce('FIGHT!', .8); SFX.bell(); }
  const ia = inputFor(a, fdt), ib = inputFor(b, fdt); a.in = ia; b.in = ib;
  if (game.clash) updateClash(fdt);
  updateFighter(a, fdt, ia); updateFighter(b, fdt, ib); separate(a, b);
  updateShots(fdt); updateFalling(fdt);
  if (game.state === 'fight' && game.pace !== 'giant') updatePickups(fdt, game.f);     // no arcade pickups at GIANT pace
  pose(a, fdt); pose(b, fdt);
  if (game.state === 'fight') {
    checkEnd(dt);
    if (game.round > 1 && Math.random() < dt * .08 * game.round) { flashT = .18; SFX.thunder(); }     // lightning in the later rounds
  } else if (game.state === 'roundEnd' && game.t > 3.2) nextRound();
}
function tick(rdt) {
  if (game.state === 'paused' || game.state === 'matchEnd') return;
  if (bigT > 0 && (bigT -= rdt) <= 0) el.big.classList.remove('on');
  for (let i = 0; i < 2; i++) if (tagT[i] > 0 && (tagT[i] -= rdt) <= 0) el.tag[i].textContent = '';
  shakeAmt = Math.max(0, shakeAmt - rdt * 2.2);
  if (flashT > 0) flashT -= rdt; hemi.intensity = flashT > 0 ? 2.4 : .8;
  if (game.state === 'menu') {                              // slow fly-around behind the menu
    cam.ang += rdt * .08; camera.position.set(Math.sin(cam.ang) * 250, 120, Math.cos(cam.ang) * 250); camera.lookAt(0, 10, 0);
    updateParts(rdt); updateRain(rdt, 0, 0); endFrameInput(); return;
  }
  if (slowT > 0) slowT -= rdt;
  const dt = rdt * (slowT > 0 ? .3 : 1);
  const fl = document.getElementById('flash'); fl.style.opacity = impactF > 0 ? 1 : 0; if (impactF > 0) { fl.style.mixBlendMode = impactF % 2 ? 'difference' : 'normal'; impactF--; }   // negative, white, negative
  if (freezeT > 0) freezeT -= rdt; else { simulate(dt); endFrameInput(); }       // hit-stop: the world holds still for a beat
  updateParts(dt * Math.min(1, TUNE.PACE[game.pace])); updateRain(rdt, cam.look.x, cam.look.z); updateCamera(rdt); updateHUD(); updateHitView();     // debris falls at giant speed too
}
function frame(now) {
  requestAnimationFrame(frame);
  const rdt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (TC.auto) tick(rdt);
  renderer.render(scene, camera);
}

/* ---------- menus ---------- */
function optionRow(rowId, items, get, set) {
  const row = $(rowId);
  const draw = () => { row.innerHTML = ''; for (const [val, label, sub] of items) {
    const b = document.createElement('button'); b.className = 'opt' + (get() === val ? ' sel' : ''); b.innerHTML = label + (sub ? '<small>' + sub + '</small>' : '');
    b.onclick = () => { set(val); draw(); savePrefs(); refreshMenu(); }; row.appendChild(b);
  } };
  draw(); return draw;
}
function refreshMenu() {
  $('p1label').textContent = game.mode === '2p' ? 'Player 2' : game.mode === 'training' ? 'Dummy' : 'Rival (CPU)';
  $('levelRow').style.opacity = game.mode === 'cpu' || game.mode === 'watch' ? 1 : .35;
}
function savePrefs() { try { localStorage.setItem('tc-greybox-2', JSON.stringify({ pick: game.pick, mode: game.mode, level: game.level, pace: game.pace })); } catch (e) { } }
function initMenu() {
  try { const s = JSON.parse(localStorage.getItem('tc-greybox-2') || 'null'); if (s && TYPES[s.pick[0]] && TYPES[s.pick[1]]) Object.assign(game, s); } catch (e) { }
  const fighters = Object.keys(TYPES).map(k => [k, TYPES[k].name, TYPES[k].blurb]);
  optionRow('p0row', fighters, () => game.pick[0], v => game.pick[0] = v);
  optionRow('p1row', fighters, () => game.pick[1], v => game.pick[1] = v);
  optionRow('modeRow', [['cpu', 'VS CPU'], ['2p', '2 players', 'One keyboard or two gamepads'], ['training', 'Training', 'Dummy stands still'], ['watch', 'Watch', 'CPU vs CPU']], () => game.mode, v => game.mode = v);
  optionRow('levelRow', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], () => game.level, v => game.level = v);
  optionRow('paceRow', [['giant', 'Giant', 'Slow and realistic. Feel the weight'], ['heavy', 'Arcade', 'Quicker and snappier'], ['fast', 'Fast', 'Quickest']], () => game.pace, v => game.pace = v);
  refreshMenu();
  $('startBtn').onclick = startMatch;
  $('resumeBtn').onclick = togglePause;
  $('rematchBtn').onclick = startMatch;
  $('menuBtn').onclick = toMenu;
  $('soundBtn').onclick = e => { soundOn = !soundOn; e.target.textContent = 'Sound: ' + (soundOn ? 'on' : 'off'); };
  el.pauseBtn.onclick = togglePause;
  addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') togglePause(); if (e.code === 'KeyH') $('hitBtn').click(); });
  $('hitBtn').onclick = () => { hitView = !hitView; $('hitBtn').textContent = 'Hitboxes: ' + (hitView ? 'on' : 'off'); };
}
function initTouch() {
  const zone = $('stickZone'), stick = $('stick'), knob = stick.firstElementChild; let id = null, ox = 0, oy = 0;
  const useTouch = () => { if (!touch.on) { touch.on = true; if (game.state !== 'menu') show(el.touch, true); } };
  if (LOW) touch.on = true;
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') useTouch(); audioInit(); });
  zone.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; ox = e.clientX; oy = e.clientY; stick.style.display = 'block'; stick.style.left = ox + 'px'; stick.style.top = oy + 'px'; zone.setPointerCapture(id); });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    let dx = (e.clientX - ox) / 48, dy = (e.clientY - oy) / 48; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    touch.sx = dx; touch.sy = -dy; knob.style.transform = 'translate(' + dx * 32 + 'px,' + dy * 32 + 'px)';
  });
  const up = e => { if (e.pointerId !== id) return; id = null; touch.sx = touch.sy = 0; stick.style.display = 'none'; knob.style.transform = ''; };
  zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
  for (const b of document.querySelectorAll('.tb')) {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('dn'); if (k === 'block') touch.block = true; else touch.hit[k] = true; });
    const off = () => { b.classList.remove('dn'); if (k === 'block') touch.block = false; };
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
  }
}

/* ---------- start ---------- */
initWorld(); initMenu(); initTouch();
Object.assign(TC, { game, TUNE, TYPES, buildings, stats, shots, pickups,
  start(p0, p1, mode, level, pace) { game.pick = [p0, p1]; game.mode = mode || 'watch'; game.level = level || 'normal'; game.pace = pace || 'heavy'; startMatch(); },   // tests default to ARCADE pace so step counts stay short
  step(n, dt) { dt = dt || 1 / 60; for (let i = 0; i < n; i++) tick(dt); } });
window.TC = TC;
requestAnimationFrame(frame);
