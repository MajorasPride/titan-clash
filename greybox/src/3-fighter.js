/* Titan Clash GREY BOX — 3-fighter.js: the grey stand-in bodies, the state machine, hits, launches, throws, shots. */
'use strict';
const shots = [];
// states that cannot be hit, and states that stand on the ground
const NOHIT = { fly: 1, down: 1, getup: 1, splat: 1, held: 1, hold: 1, ko: 1, out: 1, clash: 1 };
const GROUNDED = { idle: 1, block: 1, attack: 1, hurt: 1, stagger: 1, rec: 1, grab: 1, lift: 1, dash: 1, getup: 1 };

/* ---------- bodies made of plain boxes ---------- */
function bx(parent, w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(boxGeo, mat); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = !LOW; parent.add(m); return m;
}
function grp(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
function makeRig(type, pi) {
  const t = TYPES[type], H = t.h, g = MAT.body[pi], gl = MAT.glow[pi];
  const root = new THREE.Group(), tilt = grp(root, 0, 0, 0), j = { tail: [] };
  const tail = (from, n, y, z, w, h, len) => {
    let p = from;
    for (let i = 0; i < n; i++) { const s = grp(p, 0, i ? 0 : y, i ? -len : z); bx(s, w * (1 - i * .2), h * (1 - i * .2), len, 0, 0, -len / 2, g); j.tail.push(s); p = s;
      j.tips.tail.push([s, 0, 0, -len, w * .55]); j.hurt.push([s, 0, 0, -len / 2, w * .5]); }
  };
  // HITBOXES. tips = the points on a limb that do the hitting [joint, x, y, z, radius]. hurt = the balls a rival's limb has to touch.
  j.tips = { tail: [] }; j.hurt = [];
  if (t.body === 'quad') {                         // four legs, long body, head out front
    const L = H * .55, BH = H * .5, BW = H * .8, BL = H * 1.9, LL = L + BH * .2;
    j.hips = grp(tilt, 0, L, 0); j.torso = grp(j.hips, 0, 0, 0); bx(j.torso, BW, BH, BL, 0, BH / 2, 0, g);
    const leg = (x, z) => { const l = grp(j.hips, x, BH * .2, z); bx(l, BW * .25, LL, BW * .25, 0, -LL / 2, 0, g); return l; };
    j.legL = leg(-BW * .4, BL * .36); j.legR = leg(BW * .4, BL * .36); j.legBL = leg(-BW * .4, -BL * .36); j.legBR = leg(BW * .4, -BL * .36);
    j.head = grp(j.torso, 0, BH * .75, BL * .5); bx(j.head, BW * .62, BH * .75, BL * .3, 0, 0, BL * .12, g);
    bx(j.head, BW * .5, BH * .14, .5, 0, BH * .12, BL * .275, gl);
    bx(j.head, BW * .1, BH * .5, BW * .1, -BW * .24, BH * .55, BL * .1, g); bx(j.head, BW * .1, BH * .5, BW * .1, BW * .24, BH * .55, BL * .1, g);
    bx(j.torso, BW * .3, BH * .12, BL * .5, 0, BH + .2, 0, gl);
    tail(j.torso, 3, BH * .6, -BL * .5, BW * .3, BH * .3, BL * .3);
    j.tips.head = [[j.head, 0, 0, BL * .27, BW * .35]];
    for (const z of [-.33, 0, .33]) j.hurt.push([j.torso, 0, BH / 2, BL * z, BW * .55]);
    j.hurt.push([j.head, 0, 0, BL * .12, BW * .42]);
    for (const l of [j.legL, j.legR, j.legBL, j.legBR]) j.hurt.push([l, 0, -LL / 2, 0, BW * .22]);
  } else {                                         // two legs: mechs and the kaiju
    const k = t.body === 'kaiju', L = H * (k ? .4 : .46), T = H * (k ? .42 : .38), W = H * (k ? .5 : .36), D = H * (k ? .4 : .24), AL = H * (k ? .3 : .4);
    j.hips = grp(tilt, 0, L, 0);
    const leg = x => { const l = grp(j.hips, x, 0, 0); bx(l, W * .32, L, D * .85, 0, -L / 2, 0, g); return l; };
    j.legL = leg(-W * .3); j.legR = leg(W * .3);
    j.torso = grp(j.hips, 0, 0, 0); bx(j.torso, W, T, D, 0, T / 2, 0, g);
    j.head = grp(j.torso, 0, T, k ? D * .25 : 0); bx(j.head, W * (k ? .46 : .36), H * .13, D * (k ? 1.25 : .85), 0, H * .065, k ? D * .3 : 0, g);
    bx(j.head, W * (k ? .4 : .3), H * .03, .5, 0, H * .085, (k ? D * .925 : D * .425) + .05, gl);
    const arm = x => { const a = grp(j.torso, x, T * .9, 0); bx(a, W * .24, AL, W * .24, 0, -AL / 2, 0, g); return a; };
    j.armL = arm(-W * .63); j.armR = arm(W * .63);
    j.tips.armL = [[j.armL, 0, -AL, 0, W * .2], [j.armL, 0, -AL * .5, 0, W * .16]]; j.tips.armR = [[j.armR, 0, -AL, 0, W * .2], [j.armR, 0, -AL * .5, 0, W * .16]];
    j.tips.head = [[j.head, 0, H * .065, k ? D * .9 : D * .4, W * .26]];
    j.hurt.push([j.torso, 0, T * .28, 0, W * .5], [j.torso, 0, T * .75, 0, W * .5], [j.head, 0, H * .065, k ? D * .3 : 0, W * .3], [j.legL, 0, -L * .5, 0, W * .26], [j.legR, 0, -L * .5, 0, W * .26], [j.armL, 0, -AL * .5, 0, W * .18], [j.armR, 0, -AL * .5, 0, W * .18]);
    if (type === 'gun') {
      bx(j.torso, W * .26, W * .26, H * .5, W * .42, T * 1.08, D * .5, g); bx(j.torso, W * .2, W * .2, .5, W * .42, T * 1.08, D * .5 + H * .25, gl);
      bx(j.torso, W * .8, T * .6, D * .6, 0, T * .6, -D * .75, g);
    } else bx(j.torso, W * .4, T * .12, .4, 0, T * .62, D * .5 + .1, gl);
    if (type === 'shield') {
      j.shieldRest = [-W * .8, T * .45, D * .3]; j.shieldUp = [-W * .12, T * .5, D * .95];
      j.shield = grp(j.torso, j.shieldRest[0], j.shieldRest[1], j.shieldRest[2]); bx(j.shield, W * .75, T * 1.15, 1, 0, 0, 0, g); bx(j.shield, W * .5, .6, .3, 0, 0, .6, gl);
    }
    if (k) {
      tail(j.hips, 4, L * .15, -D * .4, W * .42, W * .36, H * .26);
      for (let i = 0; i < 3; i++) bx(j.torso, W * .12, T * .2, D * .25, 0, T * (.35 + .25 * i), -D * .6, gl);
    }
  }
  return { root, tilt, j };
}

function makeFighter(type, pi) {
  const t = TYPES[type];
  const f = Object.assign({ type, t, pi, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, wins: 0, cpu: null, other: null, in: {}, walk: 0, stepSide: 0 }, makeRig(type, pi));
  scene.add(f.root);
  f.ring = new THREE.Mesh(new THREE.RingGeometry(t.r * 1.15, t.r * 1.4, 24), MAT.glow[pi]); f.ring.rotation.x = -Math.PI / 2; scene.add(f.ring);
  f.light = new THREE.PointLight(TEAM[pi], 1.1, 75); f.light.position.y = t.h * .6; f.root.add(f.light);
  f.beam = new THREE.Mesh(boxGeo, MAT.glow[pi]); f.beam.visible = false; scene.add(f.beam);
  return f;
}
function removeFighter(f) { dropCarry(f, true); scene.remove(f.root); scene.remove(f.ring); scene.remove(f.beam); }
function resetFighter(f, x, z, yaw) {
  dropCarry(f, true);
  Object.assign(f, { hp: f.t.hp, shield: f.t.shield, shieldBroken: false, shieldT: 9, energy: 30, state: 'idle', st: 0, move: null, phase: 0, pt: 0,
    chain: 0, chainT: 0, combo: 0, comboT: 0, dashCd: 0, inv: 0, rage: 0, buf: null, bufT: 0, dead: false, out: false, air: false, armorNow: false, crushNow: 0,
    bump: null, hitDone: false, beamDmg: 0, regenT: 0, moveAmt: 0, smashes: 0, wvx: 0, wvz: 0, ploughT: 0, yaw });
  f.pos.set(x, 0, z); f.vel.set(0, 0, 0); f.beam.visible = false; f.tilt.rotation.set(0, 0, 0); f.tilt.position.y = 0; f.root.visible = true;
}
function setState(f, s) {
  if (f.state === 'hold' && f.other.state === 'held') { f.other.state = 'idle'; f.other.st = 0; f.other.pos.y = 0; }   // let go of whoever we held
  f.state = s; f.st = 0; f.beam.visible = false; f.air = false; f.armorNow = false; f.crushNow = 0; f.bump = null; f.hitDone = false;
}
const fwd = f => ({ x: Math.sin(f.yaw), z: Math.cos(f.yaw) });
const distXZ = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
function faceTo(f, o, maxTurn) { f.yaw += clamp(angDiff(f.yaw, Math.atan2(o.pos.x - f.pos.x, o.pos.z - f.pos.z)), -maxTurn, maxTurn); }

/* ---------- one frame of one fighter ---------- */
function updateFighter(f, dt, inp) {
  const t = f.t, o = f.other; f.in = inp; f.st += dt;
  f.dashCd -= dt; f.inv -= dt; if (f.rage > 0) f.rage -= dt;
  if (f.chainT > 0 && (f.chainT -= dt) <= 0) f.chain = 0;
  if (f.comboT > 0 && (f.comboT -= dt) <= 0) f.combo = 0;
  f.bufT -= dt; for (const k of ACTS) if (inp[k]) { f.buf = k; f.bufT = .22; }       // small input buffer so chains feel fair
  f.energy = Math.min(100, f.energy + 2 * dt);
  if (f.state !== 'block') {
    f.shieldT += dt;
    if (f.shieldT > TUNE.shieldDelay) { f.shield = Math.min(t.shield, f.shield + TUNE.shieldRegen * dt); if (f.shieldBroken && f.shield >= t.shield * .5) f.shieldBroken = false; }
  }
  if (game.mode === 'training' && (f.regenT += dt) > 2.5) f.hp = Math.min(t.hp, f.hp + t.hp * .5 * dt);
  f.moveAmt = 0; f.ploughT -= dt;
  if (f.state !== 'idle' && f.state !== 'block') { f.vel.x += f.wvx * .6; f.vel.z += f.wvz * .6; f.wvx = f.wvz = 0; }   // walking speed carries into whatever comes next
  const canDash = inp.dash && f.dashCd <= 0 && f.energy >= TUNE.dashCost;

  switch (f.state) {
    case 'idle':
      walk(f, inp, dt, f.carry ? .7 : 1);
      if (canDash) startDash(f, inp);
      else if (inp.block && !f.shieldBroken && !f.carry) { setState(f, 'block'); f.blockT = 0; }
      else if (f.bufT > 0) {
        const a = f.buf; f.bufT = 0;
        if (f.carry) throwCarry(f);
        else if (a === 'grab') setState(f, 'grab');
        else if (a === 'special') { if (f.energy >= t.special.cost) { f.energy -= t.special.cost; startMove(f, t.special); } else callout(f, 'NO ENERGY'); }
        else if (a === 'heavy') startMove(f, t.heavy);
        else { startMove(f, t.light[f.combo]); f.combo = (f.combo + 1) % 3; f.comboT = 1.1; }
      }
      break;
    case 'block':
      f.blockT += dt; walk(f, inp, dt, .35);
      if (canDash) startDash(f, inp); else if (!inp.block || f.shieldBroken) setState(f, 'idle');
      break;
    case 'dash':
      f.pos.x += f.dx * t.speed * TUNE.dashSpeed * dt; f.pos.z += f.dz * t.speed * TUNE.dashSpeed * dt; f.moveAmt = 1;
      if (f.st > TUNE.dashT) setState(f, 'idle');
      break;
    case 'attack': {
      const mv = f.move;
      if (f.phase === 0) { faceTo(f, o, t.turn * .6 * dt); if (f.st >= mv.wind) { f.phase = 1; f.pt = 0; beginActive(f, mv); } }
      else if (f.phase === 1) { f.pt += dt; if (activeStep(f, mv, dt)) { f.phase = 2; f.pt = 0; f.armorNow = false; f.crushNow = 0; f.air = false; f.beam.visible = false; f.pos.y = 0; } }
      else if ((f.pt += dt) >= mv.rec) setState(f, 'idle');
      break;
    }
    case 'grab': if (f.st >= .18) resolveGrab(f); break;
    case 'hold': {                                  // holding the rival overhead: steer with the stick, then throw
      const len = Math.hypot(inp.wx, inp.wz);
      if (len > .3) f.yaw += clamp(angDiff(f.yaw, Math.atan2(inp.wx, inp.wz)), -5 * dt, 5 * dt);
      const fw = fwd(f); o.pos.set(f.pos.x + fw.x * (t.r + o.t.r * .4), t.h * .8, f.pos.z + fw.z * (t.r + o.t.r * .4)); o.yaw = f.yaw;
      if (f.st > TUNE.holdT) { damage(o, 55, f); launch(o, fw.x, fw.z, 135 / o.t.mass); hitFx(o, .9, f); callout(f, 'THROW'); setState(f, 'rec'); f.recT = .3; }
      break;
    }
    case 'hurt': if (f.st > f.hurtT) setState(f, 'idle'); break;
    case 'stagger': if (f.st > f.stagT) setState(f, 'idle'); break;
    case 'rec': if (f.st > f.recT) setState(f, 'idle'); break;
    case 'lift': if (f.st > .35) setState(f, 'idle'); break;
    case 'getup': if (f.st > .45) setState(f, 'idle'); break;
    case 'down': if (f.st > (t.mass > 1.5 ? 1 : .7)) { if (f.dead) setState(f, 'ko'); else { setState(f, 'getup'); f.inv = .85; } } break;
    case 'splat': if (f.st > .45) { setState(f, 'fly'); f.spin = 0; f.bounced = true; } break;
    case 'out': f.pos.y = Math.max(-t.h, f.pos.y - 14 * dt); break;
    case 'fly': flyStep(f, dt); break;
  }
  if (f.dead && GROUNDED[f.state]) { const fw = fwd(f); launch(f, -fw.x, -fw.z, 60); }      // a K.O. always ends on the floor
  if (GROUNDED[f.state] && !f.air) {
    f.pos.x += f.vel.x * dt; f.pos.z += f.vel.z * dt; const k = Math.max(0, 1 - 7 * dt); f.vel.x *= k; f.vel.z *= k; f.pos.y = 0;
    collideWorld(f, dt);
  }
  f.root.position.copy(f.pos); f.root.rotation.y = f.yaw; f.ring.position.set(f.pos.x, .2, f.pos.z); f.ring.visible = f.state !== 'out';
  if (f.carry) f.carry.m.position.set(f.pos.x, f.pos.y + t.h + f.carry.b.h / 2 + 1, f.pos.z);
}
// Walk with the stick while facing the rival (8-way movement, like a weapon fighter).
function walk(f, inp, dt, mul) {
  faceTo(f, f.other, f.t.turn * dt);
  const wx = inp.wx || 0, wz = inp.wz || 0, len = Math.hypot(wx, wz);
  const fw = fwd(f), back = len > .05 && (wx * fw.x + wz * fw.z) / len < -.3 ? .75 : 1;
  const sp = f.t.speed * mul * back * (f.rage > 0 ? 1.12 : 1) * (f.ploughT > 0 ? TUNE.ploughSlow : 1);
  const k = Math.min(1, TUNE.accel * dt);                   // momentum: a giant does not start or stop on a dime
  f.wvx += (wx * sp - f.wvx) * k; f.wvz += (wz * sp - f.wvz) * k;
  f.pos.x += f.wvx * dt; f.pos.z += f.wvz * dt; f.moveAmt = Math.min(1, Math.hypot(f.wvx, f.wvz) / f.t.speed);
}
function startDash(f, inp) {
  const len = Math.hypot(inp.wx || 0, inp.wz || 0), fw = fwd(f);
  f.dx = len > .2 ? inp.wx / len : -fw.x; f.dz = len > .2 ? inp.wz / len : -fw.z;
  setState(f, 'dash'); f.inv = .18; f.dashCd = TUNE.dashCd; f.energy -= TUNE.dashCost; SFX.whoosh(); dust(f.pos.x, f.pos.z, 3, 2);
}
function startMove(f, mv) { setState(f, 'attack'); f.move = mv; f.phase = 0; f.pt = 0; faceTo(f, f.other, f.t.armor ? .5 : 1.3); }
function collideWorld(f, dt) {
  const A = TUNE.ARENA, r = f.t.r, crush = Math.max(f.crushNow, f.t.crush, f.t.h * TUNE.crushK), p = f.pos;
  for (const b of buildings) {
    if (b.state === 2) continue;
    const hx = b.w / 2 + r, hz = b.d / 2 + r, dx = p.x - b.x, dz = p.z - b.z;
    if (Math.abs(dx) >= hx || Math.abs(dz) >= hz) continue;
    if (!b.wall && b.h <= crush) { wreck(b); f.vel.x *= .5; f.vel.z *= .5; f.wvx *= .4; f.wvz *= .4; f.ploughT = TUNE.ploughT; continue; }   // giants go THROUGH the city
    const px = hx - Math.abs(dx), pz = hz - Math.abs(dz);
    if (px < pz) p.x += Math.sign(dx || 1) * px; else p.z += Math.sign(dz || 1) * pz;
    if (!b.wall && f.moveAmt > .3) hurtBuilding(b, f.t.mass * f.t.mass * 60 * dt);            // lean on a building and it gives way
    f.bump = b;
  }
  p.x = clamp(p.x, -A, A); p.z = clamp(p.z, -A, A - 2);
}

/* ---------- attacks ---------- */
function beginActive(f, mv) {
  const fw = fwd(f), o = f.other;
  if (mv.kind === 'melee') { SFX.whoosh(); f.vel.x += fw.x * 18; f.vel.z += fw.z * 18; f.prevTips = null; f.hitB = []; }
  else if (mv.kind === 'rush') { f.armorNow = true; f.crushNow = mv.crush; SFX.whoosh(); }
  else if (mv.kind === 'shot') fireCannon(f, mv);
  else if (mv.kind === 'volley') f.fired = 0;
  else if (mv.kind === 'beam') { f.beam.visible = true; f.beamDmg = 0; f.beamSfx = 0; }
  else if (mv.kind === 'pounce') {
    f.air = true; f.armorNow = true; f.fromX = f.pos.x; f.fromZ = f.pos.z;
    const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, d = Math.hypot(dx, dz) || 1, go = Math.min(d, 90);
    f.toX = f.pos.x + dx / d * go; f.toZ = f.pos.z + dz / d * go; SFX.whoosh();
  }
}
// Returns true when the active part of the move is over.
function activeStep(f, mv, dt) {
  const o = f.other, t = f.t;
  switch (mv.kind) {
    case 'melee': limbSweep(f, mv); return f.pt >= actT(mv);
    case 'shot': return f.pt >= .05;
    case 'volley':
      while (f.fired < mv.n && f.pt >= f.fired * (mv.dur / mv.n)) fireMissile(f, mv, f.fired++);
      return f.pt >= mv.dur;
    case 'rush': {
      faceTo(f, o, .9 * dt); const fw = fwd(f);
      f.pos.x += fw.x * mv.spd * dt; f.pos.z += fw.z * mv.spd * dt; f.moveAmt = 1;
      if (!f.hitDone && distXZ(f, o) < t.r + o.t.r + 2) { f.hitDone = true; if (applyHit(f, o, mv) !== 'miss') f.pt = Math.max(f.pt, mv.dur - .08); }
      if (f.bump) { hurtBuilding(f.bump, 260); f.bump = null; shake(.4); return true; }     // ran into something too big to crush
      return f.pt >= mv.dur;
    }
    case 'beam': beamStep(f, mv, dt); return f.pt >= mv.dur;
    case 'pounce': {
      const p = Math.min(1, f.pt / mv.dur);
      f.pos.x = f.fromX + (f.toX - f.fromX) * p; f.pos.z = f.fromZ + (f.toZ - f.fromZ) * p; f.pos.y = Math.sin(p * Math.PI) * 16;
      if (p < 1) return false;
      f.pos.y = 0; f.air = false; shake(.5); dust(f.pos.x, f.pos.z, 6, 4); SFX.hit(.6);
      if (distXZ(f, o) <= t.r + o.t.r + 6) applyHit(f, o, mv);
      return true;
    }
  }
  return true;
}
/* LIMB HITS (same rule as the old sandbox Fight Lab): a punch, bite or tail lands only if that limb really sweeps through
   one of the rival's body balls. No more "close enough and facing" cone. Buildings are hit the same way. */
const actT = mv => mv.act || (mv.limb === 'tail' ? .3 : .16);       // seconds the limb stays dangerous
const _tp = new THREE.Vector3(), _hc = new THREE.Vector3(), _sp = new THREE.Vector3();
function limbSweep(f, mv) {
  const o = f.other, tips = f.j.tips[mv.limb] || f.j.tips.head;
  f.root.updateWorldMatrix(true, true); o.root.updateWorldMatrix(true, true);
  const hurt = o.j.hurt.map(h => { h[0].localToWorld(_hc.set(h[1], h[2], h[3])); return [_hc.x, _hc.y, _hc.z, h[4]]; });
  if (!f.prevTips) f.prevTips = tips.map(() => null);
  tips.forEach((tp, i) => {
    tp[0].localToWorld(_tp.set(tp[1], tp[2], tp[3]));
    const pv = f.prevTips[i] || (f.prevTips[i] = _tp.clone());
    for (let s = 1; s <= 4; s++) {                                  // 4 samples along the path since last frame, so fast swings cannot skip through
      _sp.lerpVectors(pv, _tp, s / 4);
      if (!f.hitDone) for (const h of hurt) if (Math.hypot(_sp.x - h[0], _sp.y - h[1], _sp.z - h[2]) < h[3] + tp[4]) { f.hitDone = true; applyHit(f, o, mv); break; }
      for (const b of buildings) {
        if (b.state === 2 || b.wall || f.hitB.includes(b) || _sp.y > b.h + tp[4]) continue;
        if (Math.abs(_sp.x - b.x) < b.w / 2 + tp[4] && Math.abs(_sp.z - b.z) < b.d / 2 + tp[4]) { f.hitB.push(b); hurtBuilding(b, mv.dmg * (mv.heavy ? 4 : 1.5)); }
      }
    }
    pv.copy(_tp);
  });
}
// Debug view (key H or the pause menu): blue balls = where a titan can be hit, red balls = the limb that is hitting right now.
let hitView = false; const hitBalls = [];
function updateHitView() {
  let n = 0; const ball = (x, y, z, r, red) => { let m = hitBalls[n++]; if (!m) { m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ wireframe: true })); scene.add(m); hitBalls.push(m); }
    m.visible = true; m.position.set(x, y, z); m.scale.setScalar(r); m.material.color.set(red ? 0xff3030 : 0x40a0ff); };
  if (hitView && game.f) for (const f of game.f) {
    f.root.updateWorldMatrix(true, true);
    for (const h of f.j.hurt) { h[0].localToWorld(_hc.set(h[1], h[2], h[3])); ball(_hc.x, _hc.y, _hc.z, h[4], false); }
    if (f.state === 'attack' && f.move.kind === 'melee' && f.phase === 1) for (const tp of f.j.tips[f.move.limb] || f.j.tips.head) { tp[0].localToWorld(_tp.set(tp[1], tp[2], tp[3])); ball(_tp.x, _tp.y, _tp.z, tp[4], true); }
  }
  for (; n < hitBalls.length; n++) hitBalls[n].visible = false;
}
function beamStep(f, mv, dt) {
  const o = f.other; faceTo(f, o, .9 * dt);
  const fw = fwd(f), ox = f.pos.x + fw.x * f.t.r, oz = f.pos.z + fw.z * f.t.r, oy = f.t.h * .6;
  let len = mv.len;
  for (let s = 6; s < mv.len; s += 6) {       // the beam stops at the first building it has not burned through yet
    const x = ox + fw.x * s, z = oz + fw.z * s; let hit = null;
    for (const b of buildings) if (b.state < 2 && b.h > oy * .6 && Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2) { hit = b; break; }
    if (hit && !hurtBuilding(hit, mv.dps * 1.6 * dt)) { len = s; break; }
  }
  const rx = o.pos.x - ox, rz = o.pos.z - oz, along = rx * fw.x + rz * fw.z, perp = Math.abs(rx * fw.z - rz * fw.x);
  if (along > 0 && along < len + o.t.r && perp < o.t.r + 2.5 && o.pos.y < oy + 6 && !o.dead && o.inv <= 0 && !NOHIT[o.state]) {
    const facing = Math.abs(angDiff(o.yaw, Math.atan2(-fw.x, -fw.z))) < 1.75;
    if (o.state === 'block' && facing) {
      o.shield -= mv.dps * .45 * dt; o.shieldT = 0; damage(o, mv.dps * .08 * dt, f); o.vel.x += fw.x * 60 * dt; o.vel.z += fw.z * 60 * dt;
      if (o.shield <= 0) guardBreak(o);
    } else {
      const d = mv.dps * dt * (f.rage > 0 ? TUNE.rageMul : 1);
      damage(o, d, f); f.beamDmg += d; o.vel.x += fw.x * 90 * dt; o.vel.z += fw.z * 90 * dt;
      if (!o.t.armor && !o.armorNow && GROUNDED[o.state]) { if (o.state !== 'hurt') { dropCarry(o); setState(o, 'hurt'); } o.st = 0; o.hurtT = .2; }
      if (f.beamDmg >= 150 || o.dead) { f.beamDmg = 0; launch(o, fw.x, fw.z, 95 / o.t.mass); hitFx(o, .8, f); }
    }
    if (Math.random() < .5) sparks(o.pos.x, o.pos.y + o.t.h * .6, o.pos.z, 2, MAT.glow[f.pi], 30);
  }
  f.beam.scale.set(3.5, 3.5, len); f.beam.position.set(ox + fw.x * len / 2, oy, oz + fw.z * len / 2); f.beam.rotation.y = f.yaw;
  if ((f.beamSfx -= dt) <= 0) { f.beamSfx = .22; SFX.beam(); } shake(.12);
}

/* ---------- a hit lands ---------- */
function damage(d, amt) {
  if (d.dead) return;
  d.regenT = 0;
  if (game.pace === 'giant') amt *= TUNE.giantDmg;
  if (game.mode === 'training') { d.hp = Math.max(1, d.hp - amt); return; }
  d.hp -= amt;
  if (d.hp <= 0) { d.hp = 0; d.dead = true; slowT = Math.max(slowT, .9); SFX.ko(); }
}
function hitFx(d, w, a) {
  freezeT = Math.max(freezeT, (.05 + .15 * w) * (game.pace === 'fast' ? .6 : game.pace === 'giant' ? 1.6 : 1)); shake(.25 + .6 * w); camKick = Math.max(camKick, w);
  sparks(d.pos.x, d.pos.y + d.t.h * .6, d.pos.z, 6 + 10 * w, a ? MAT.glow[a.pi] : MAT.white, 30 + 30 * w);
  SFX.hit(w); buzz(20 + 60 * w);
  if (w >= TUNE.impactMin) impactF = w > .85 ? 3 : 2;      // impact frames (his Nov 29 ref): 1-3 flash frames on big hits only
}
function guardBreak(d) { d.shield = 0; d.shieldBroken = true; setState(d, 'stagger'); d.stagT = 1.1; callout(d, 'GUARD BREAK'); SFX.crash(.3); shake(.4); }
// a = attacker, d = defender, mv = the move. dir = which way the hit pushes (shots pass their flight direction).
function applyHit(a, d, mv, dir) {
  if (d.dead || d.inv > 0 || NOHIT[d.state] || (d.air && mv.kind === 'melee')) return 'miss';
  const dx = dir ? dir.x : d.pos.x - a.pos.x, dz = dir ? dir.z : d.pos.z - a.pos.z, L = Math.hypot(dx, dz) || 1, nx = dx / L, nz = dz / L;
  const facing = Math.abs(angDiff(d.yaw, Math.atan2(-nx, -nz))) < 1.75;
  const dmg = mv.dmg * (a.rage > 0 ? TUNE.rageMul : 1) * (facing ? 1 : TUNE.backMul), push = (mv.push || 10);
  if (mv.small && d.shield > 0 && !d.shieldBroken && facing) {        // auto-guard: missiles hit the shield bar first, no flinch
    d.shield -= dmg; d.shieldT = 0; sparks(d.pos.x, d.t.h * .6, d.pos.z, 4, MAT.white, 20); SFX.clang();
    if (d.shield <= 0) guardBreak(d);
    return 'block';
  }
  if (d.state === 'block' && facing && !mv.unblockable) {
    if (d.blockT < TUNE.parry && !mv.proj) {                            // PARRY: blocked at the last moment
      setState(a, 'stagger'); a.stagT = .9; d.energy = Math.min(100, d.energy + 15);
      slowT = Math.max(slowT, .25); callout(d, 'PARRY!'); SFX.parry(); sparks(d.pos.x, d.t.h * .7, d.pos.z, 14, MAT.white, 40); shake(.35);
      return 'parry';
    }
    damage(d, dmg * TUNE.blockChip); d.shield -= dmg * TUNE.blockDrain; d.shieldT = 0;
    d.vel.x += nx * push * 1.2; d.vel.z += nz * push * 1.2; d.energy = Math.min(100, d.energy + dmg * .05);
    SFX.clang(); shake(.2); sparks(d.pos.x, d.t.h * .6, d.pos.z, 6, MAT.white, 25); freezeT = Math.max(freezeT, .04);
    if (d.shield <= 0) guardBreak(d);
    return 'block';
  }
  // BRACE + CLASH: two heavy swings meet
  if (mv.heavy && mv.kind === 'melee' && d.state === 'attack' && d.move.heavy && d.move.kind === 'melee' && d.phase < 2 && facing && !game.clash) { startClash(a, d); return 'clash'; }
  damage(d, dmg);
  a.energy = Math.min(100, a.energy + dmg * .09); d.energy = Math.min(100, d.energy + dmg * .05);
  d.chain++; d.chainT = 1.3;
  hitFx(d, mv.launch ? 1 : mv.heavy ? .8 : .3, a);
  if (d.dead) { launch(d, nx, nz, Math.max(80, mv.launch || 0)); return 'hit'; }
  if (d.armorNow) return 'hit';                                          // mid-charge: takes the damage, keeps coming
  if (mv.launch) launch(d, nx, nz, mv.launch / d.t.mass);
  else if (d.chain >= TUNE.stunEvery) { d.chain = 0; launch(d, nx, nz, 48 / d.t.mass); }          // no stun-lock
  else if (d.t.armor && !mv.knock) { d.vel.x += nx * 4; d.vel.z += nz * 4; }                       // big body shrugs off light hits
  else { dropCarry(d); setState(d, 'hurt'); d.hurtT = mv.knock ? .42 : .28; d.vel.x += nx * push * 2.2 / d.t.mass; d.vel.z += nz * push * 2.2 / d.t.mass; }
  return 'hit';
}
// Send a fighter flying. This is the heart of the game: they smash through whatever is in the way.
function launch(d, nx, nz, power) {
  dropCarry(d); setState(d, 'fly');
  d.vel.set(nx * power, 24 + power * .24, nz * power); d.pos.y = Math.max(d.pos.y, 1);
  d.spin = rnd(3, 6) * (Math.random() < .5 ? -1 : 1); d.bounced = false; d.smashes = 0;
  if (power > 60) { slowT = Math.max(slowT, .3); camKick = 1; }
  SFX.whoosh();
}
function flyStep(f, dt) {
  const t = f.t, A = TUNE.ARENA;
  f.vel.y -= TUNE.GRAV * dt; f.pos.x += f.vel.x * dt; f.pos.y += f.vel.y * dt; f.pos.z += f.vel.z * dt;
  const sp = Math.hypot(f.vel.x, f.vel.z);
  for (const b of buildings) {
    if (b.state === 2 || f.pos.y > b.h) continue;
    const hx = b.w / 2 + t.r * .7, hz = b.d / 2 + t.r * .7, dx = f.pos.x - b.x, dz = f.pos.z - b.z;
    if (Math.abs(dx) >= hx || Math.abs(dz) >= hz) continue;
    if (sp < 12) {                                   // barely moving: slide down the wall, do not stick inside it
      const px = hx - Math.abs(dx), pz = hz - Math.abs(dz);
      if (px < pz) f.pos.x += Math.sign(dx || 1) * px; else f.pos.z += Math.sign(dz || 1) * pz;
      continue;
    }
    if (b.wall || (b.h >= 40 && b.state === 0)) {    // WALL SPLAT: too big to go through (the first time)
      if (!b.wall) hurtBuilding(b, b.hp - b.maxhp * .5 + 1);
      damage(f, TUNE.splatDmg); f.pos.x -= f.vel.x / sp * 3; f.pos.z -= f.vel.z / sp * 3;
      f.vel.set(0, 0, 0); setState(f, 'splat'); callout(f.other, 'WALL SPLAT');
      shake(.8); SFX.crash(.8); freezeT = Math.max(freezeT, .08); dust(f.pos.x, f.pos.z, 6, 4);
    } else {                                         // SMASH: straight through it
      wreck(b); damage(f, TUNE.smashDmg); f.vel.x *= .72; f.vel.z *= .72;
      if (++f.smashes === 2) callout(f.other, 'THROUGH THE CITY');
    }
    break;
  }
  if (f.state !== 'fly' || f.pos.y > 0) return;
  f.pos.y = 0;
  if (f.pos.z > A + 3) {                             // landed in the bay
    setState(f, 'out'); f.out = true; sparks(f.pos.x, 2, f.pos.z, 20, MAT.white, 45); SFX.crash(.7); return;
  }
  if (sp > 45 && !f.bounced) { f.bounced = true; f.vel.y = sp * .28; f.vel.x *= .6; f.vel.z *= .6; dust(f.pos.x, f.pos.z, 5, 4); SFX.hit(.5); shake(.4); }
  else { f.vel.set(0, 0, 0); setState(f, 'down'); dust(f.pos.x, f.pos.z, 6, 5); SFX.hit(.6); shake(.3 * t.mass); }
}

/* ---------- grabs, throws, ripping up buildings ---------- */
function resolveGrab(f) {
  const o = f.other, t = f.t, d = distXZ(f, o), ang = Math.abs(angDiff(f.yaw, Math.atan2(o.pos.x - f.pos.x, o.pos.z - f.pos.z)));
  if (d <= t.r + o.t.r + 5 && ang < 1.1 && !NOHIT[o.state] && o.inv <= 0 && !o.dead && !o.air && !o.armorNow && o.state !== 'dash') {
    dropCarry(o);
    if (o.t.mass > t.mass * 1.45) {                  // too heavy to lift: shove them instead
      const fw = fwd(f); damage(o, 40); o.vel.x += fw.x * 45; o.vel.z += fw.z * 45;
      if (!o.dead) { setState(o, 'stagger'); o.stagT = .5; }
      hitFx(o, .5, f); callout(f, 'SHOVE'); setState(f, 'rec'); f.recT = .3;
    } else { setState(o, 'held'); setState(f, 'hold'); SFX.hit(.4); }      // a grab beats a block
    return;
  }
  let best = null, bd = 8;                           // no rival in reach: rip up the nearest small building
  for (const b of buildings) {
    if (b.state === 2 || b.wall || b.h > t.lift || Math.max(b.w, b.d) > 26) continue;
    const ex = Math.max(Math.abs(f.pos.x - b.x) - b.w / 2, 0), ez = Math.max(Math.abs(f.pos.z - b.z) - b.d / 2, 0), e = Math.hypot(ex, ez) - t.r;
    if (e < bd) { bd = e; best = b; }
  }
  if (best) {
    best.state = 2; stats.wrecked++; best.mat.opacity = 1; best.mat.transparent = false; best.mat.depthWrite = true; best.mesh.rotation.set(0, 0, 0);
    f.carry = { m: best.mesh, b: best }; dust(best.x, best.z, 8, best.w * .5); debris(best.x, 2, best.z, 6, best.w * .5, 20);
    SFX.crash(.5); shake(.3); setState(f, 'lift'); callout(f, 'GOT ONE');
    return;
  }
  setState(f, 'rec'); f.recT = .4;
}
function dropCarry(f, quiet) {
  if (!f.carry) return;
  const m = f.carry.m; f.carry = null; m.visible = false;
  if (!quiet) { debris(m.position.x, m.position.y, m.position.z, 8, 4, 25); SFX.crash(.4); }
}
function throwCarry(f) {
  const c = f.carry, b = c.b, o = f.other; f.carry = null;
  const y0 = f.t.h + b.h / 2 + 1, dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, d = Math.hypot(dx, dz) || 1, T = .5 + d / 160;
  shots.push({ kind: 'building', m: c.m, x: f.pos.x, y: y0, z: f.pos.z, vx: dx / T, vz: dz / T, vy: (o.t.h * .5 - y0 + .5 * TUNE.GRAV * T * T) / T,
    owner: f, mv: { kind: 'shot', dmg: 150 * clamp(b.h / 14, .7, 1.5), launch: 85, proj: true, heavy: true }, life: 4, r: Math.max(b.w, b.d) * .5, grav: true });
  setState(f, 'rec'); f.recT = .35; SFX.whoosh();
}

/* ---------- cannon shots, missiles, thrown buildings ---------- */
function fireCannon(f, mv) {
  const o = f.other, fw = fwd(f), dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, d = Math.hypot(dx, dz) || 1;
  const aimed = Math.abs(angDiff(f.yaw, Math.atan2(dx, dz))) < .7, nx = aimed ? dx / d : fw.x, nz = aimed ? dz / d : fw.z;
  const m = new THREE.Mesh(boxGeo, MAT.glow[f.pi]); m.scale.set(2, 2, 5); scene.add(m);
  shots.push({ kind: 'cannon', m, x: f.pos.x + nx * f.t.r, y: f.t.h * .7, z: f.pos.z + nz * f.t.r, vx: nx * mv.spd, vy: 0, vz: nz * mv.spd,
    owner: f, mv: { kind: 'shot', dmg: mv.dmg, launch: mv.launch, proj: true, heavy: true }, life: 2, r: 2 });
  f.vel.x -= fw.x * 20; f.vel.z -= fw.z * 20; SFX.shot(); shake(.2);
}
function fireMissile(f, mv, i) {
  const fw = fwd(f), side = i % 2 ? 1 : -1;
  const m = new THREE.Mesh(boxGeo, MAT.glow[f.pi]); m.scale.set(1, 1, 3); scene.add(m);
  shots.push({ kind: 'missile', m, x: f.pos.x + fw.z * side * 3, y: f.t.h, z: f.pos.z - fw.x * side * 3, vx: fw.x * 20 + fw.z * side * 18, vy: 30, vz: fw.z * 20 - fw.x * side * 18,
    owner: f, mv: { kind: 'shot', dmg: mv.dmg, small: true, proj: true, push: 6 }, life: 3.5, r: 1.5, spd: mv.spd, home: true });
  SFX.whoosh();
}
function clearShots() { for (const s of shots) scene.remove(s.m); shots.length = 0; }
function updateShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i], o = s.owner.other; s.life -= dt;
    if (s.home) {
      const tx = o.pos.x - s.x, ty = o.pos.y + o.t.h * .5 - s.y, tz = o.pos.z - s.z, L = Math.hypot(tx, ty, tz) || 1, k = Math.min(1, 2.4 * dt);
      s.vx += (tx / L * s.spd - s.vx) * k; s.vy += (ty / L * s.spd - s.vy) * k; s.vz += (tz / L * s.spd - s.vz) * k;
    }
    if (s.grav) s.vy -= TUNE.GRAV * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.m.position.set(s.x, s.y, s.z);
    if (s.kind === 'building') s.m.rotation.x += 3 * dt; else s.m.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz);
    let dead = s.life <= 0 || s.y <= 0;
    if (!dead && Math.hypot(s.x - o.pos.x, s.z - o.pos.z) < s.r + o.t.r && s.y < o.pos.y + o.t.h + 3 && s.y > o.pos.y - 2)
      dead = applyHit(s.owner, o, s.mv, { x: s.vx, z: s.vz }) !== 'miss';
    if (!dead) for (const b of buildings) {
      if (b.state < 2 && s.y < b.h && Math.abs(s.x - b.x) < b.w / 2 + s.r * .5 && Math.abs(s.z - b.z) < b.d / 2 + s.r * .5) { hurtBuilding(b, s.kind === 'building' ? 500 : s.mv.dmg * 2.5); dead = true; break; }
    }
    if (!dead) continue;
    if (s.kind === 'building') { debris(s.x, Math.max(2, s.y), s.z, 12, 5, 35); dust(s.x, s.z, 6, 5); SFX.crash(.6); shake(.4); }
    else sparks(s.x, s.y, s.z, 6, MAT.glow[s.owner.pi], 25);
    scene.remove(s.m); shots.splice(i, 1);
  }
}

/* ---------- brace + clash ---------- */
function startClash(a, b) {
  for (const f of [a, b]) { dropCarry(f); setState(f, 'clash'); }
  game.clash = { a, b, t: 1.7, bal: 0 }; announce('CLASH!', 1.1); SFX.clang(); shake(.6);
}
function updateClash(dt) {
  const c = game.clash; c.t -= dt;
  for (const [f, s] of [[c.a, 1], [c.b, -1]]) {
    if (f.cpu) c.bal += s * TUNE.cpu[game.level].mash * .09 * dt * rnd(.6, 1.4);
    else if (f.in.light || f.in.heavy || f.in.special || f.in.grab) c.bal += s * .13;
  }
  const mx = (c.a.pos.x + c.b.pos.x) / 2, mz = (c.a.pos.z + c.b.pos.z) / 2;
  if (Math.random() < .6) sparks(mx, c.a.t.h * .6, mz, 2, MAT.white, 30);
  shake(.12);
  if (c.t > 0 && Math.abs(c.bal) < 1) return;
  const w = c.bal >= 0 ? c.a : c.b, l = w.other, dx = l.pos.x - w.pos.x, dz = l.pos.z - w.pos.z, L = Math.hypot(dx, dz) || 1;
  game.clash = null; setState(w, 'rec'); w.recT = .25; w.energy = Math.min(100, w.energy + 25);
  setState(l, 'idle'); damage(l, 110); launch(l, dx / L, dz / L, 110 / l.t.mass); hitFx(l, 1, w); callout(w, 'CLASH WON');
}

/* ---------- poses: everything is a few joint angles, eased ---------- */
function footstep(f) { SFX.step(f.t.mass); shake(.06 * f.t.mass * f.t.mass); dust(f.pos.x, f.pos.z, f.t.mass > 1.5 ? 3 : 1, 3); }
function ease(j, x, y, k) { if (!j) return; j.rotation.x += (x - j.rotation.x) * k; j.rotation.y += (y - j.rotation.y) * k; }
function wrapPi(a) { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; }
function pose(f, dt) {
  const j = f.j, t = f.t, s = f.state, kai = t.body === 'kaiju', hitting = s === 'attack' && f.phase === 1;
  const k = Math.min(1, dt * 16), kf = Math.min(1, dt * 34);
  let legA = 0, legB = 0, armL = 0, armR = 0, tx = kai ? .28 : 0, ty = 0, head = 0, tailY = Math.sin(game.t * 1.5 + f.pi) * .15, tailX = 0, bob = 0, spinY = 0, shieldUp = 0;
  if (f.moveAmt > .05 && (s === 'idle' || s === 'block')) {
    f.walk += dt * t.speed * f.moveAmt * 7.2 / t.h; const sw = Math.sin(f.walk);
    legA = sw * .6; legB = -sw * .6; armL = -sw * .35; armR = sw * .35; bob = Math.abs(Math.cos(f.walk)) * t.h * .02;
    const side = sw > 0 ? 1 : -1; if (side !== f.stepSide) { f.stepSide = side; footstep(f); }
  }
  if (s === 'block') { armL = -1.3; armR = kai ? -1.3 : -.6; tx -= .12; shieldUp = 1; }
  else if (s === 'attack') {
    const mv = f.move, p = f.phase, w = p === 0 ? clamp(f.st / mv.wind, 0, 1) : 1;
    if (mv.kind === 'melee') {
      const o = f.other, aim = clamp(Math.atan2(o.t.h * (o.t.body === 'quad' ? .8 : .62) - t.h * .8, Math.max(4, distXZ(f, o))), -1, .5);   // punch down at small rivals, up at big ones
      if (mv.limb === 'armR') { tx += p === 1 ? .25 : 0; armR = p === 0 ? .9 * w : p === 1 ? -1.57 - aim - tx : -.6; ty = p === 0 ? .5 * w : p === 1 ? -.6 : -.2; }     // shoulder goes back on the wind-up, then drives through the centre line
      else if (mv.limb === 'armL') { tx += p === 1 ? .25 : 0; armL = p === 0 ? .9 * w : p === 1 ? -1.57 - aim - tx : -.6; ty = p === 0 ? -.5 * w : p === 1 ? .6 : .2; }
      else if (mv.limb === 'head') { tx += p === 0 ? -.3 * w : p === 1 ? .6 : .2; head = p === 0 ? -.4 * w : p === 1 ? .5 : 0; }
      else if (mv.limb === 'tail') { spinY = p === 0 ? -1.1 * w : p === 1 ? -1.1 + (TAU + 1.1) * clamp(f.pt / actT(mv), 0, 1) : 0; tailX = .1; }   // full-body tail sweep
    } else if (mv.kind === 'rush') { tx += p === 0 ? -.2 * w : .55; armL = armR = p === 0 ? .5 : -.9; if (p === 1) { legA = Math.sin(game.t * 30) * .8; legB = -legA; } }
    else if (mv.kind === 'shot' || mv.kind === 'volley') { armR = -1.5; tx -= p === 0 ? .1 : .2; }
    else if (mv.kind === 'beam') { tx += p === 0 ? -.25 * w : .35; head = p === 0 ? -.3 * w : .2; armL = armR = .4; tailX = .3; }
    else if (mv.kind === 'pounce') { tx += p === 1 ? .5 : -.2 * w; legA = p === 1 ? -.8 : .3; legB = p === 1 ? .8 : .3; }
  }
  else if (s === 'hurt') { tx -= .45; armL = armR = .5; }
  else if (s === 'stagger') { tx += .35 + Math.sin(game.t * 9) * .1; armL = armR = .2; head = .4; }
  else if (s === 'grab') { armL = armR = -1.4; tx += .3; }
  else if (s === 'lift' || s === 'hold') { armL = armR = -2.8; tx -= .1; }
  else if (s === 'clash') { armL = armR = -1.4; tx += .35 + Math.sin(game.t * 40) * .03; }
  else if (s === 'dash') tx += .4;
  if (f.carry && s !== 'lift') armL = armR = -2.8;

  const ka = hitting ? kf : k;
  ease(j.legL, legA, 0, k); ease(j.legR, legB, 0, k); ease(j.legBL, legB, 0, k); ease(j.legBR, legA, 0, k);
  ease(j.torso, tx, ty, ka); ease(j.armL, armL, 0, ka); ease(j.armR, armR, 0, ka); ease(j.head, head, 0, ka);
  for (let i = 0; i < j.tail.length; i++) ease(j.tail[i], tailX * (i ? 1 : .5), tailY * (1 + i * .3), k);
  if (j.shield) { const a = j.shieldRest, b = j.shieldUp, p = j.shield.position; p.x += ((shieldUp ? b[0] : a[0]) - p.x) * k; p.y += ((shieldUp ? b[1] : a[1]) - p.y) * k; p.z += ((shieldUp ? b[2] : a[2]) - p.z) * k; }

  // whole body: tumble in the air, lie flat when down
  const tl = f.tilt, lying = s === 'down' || s === 'ko' || s === 'held' || s === 'out';
  if (s === 'fly') { tl.rotation.x += f.spin * dt; tl.position.y += (t.h * .35 - tl.position.y) * k; }
  else {
    tl.rotation.x = wrapPi(tl.rotation.x); tl.rotation.x += ((lying ? -Math.PI / 2 : 0) - tl.rotation.x) * k;
    tl.position.y += ((lying ? t.r * .6 : bob) - tl.position.y) * k;
  }
  if (s === 'attack' && f.move.limb === 'tail' && f.phase < 2) tl.rotation.y = wrapPi(spinY); else tl.rotation.y += (0 - tl.rotation.y) * k;
  f.light.intensity = f.rage > 0 ? 2.2 : 1.1;
}
