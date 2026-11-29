/* Titan Clash GREY BOX — 1-core.js: tuning tables, input, sound.
   Every number that changes how the game feels lives in TUNE or TYPES, so it is easy to tweak. */
'use strict';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
function seeded(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

const TUNE = {
  ARENA: 155,              // half the width of the city square
  GRAV: 130,
  ROUND_TIME: 99, WINS: 2, // best of 3
  PACE: { giant: .5, heavy: 1, fast: 1.45 },   // how fast time runs. GIANT = everything at half speed, so mass reads as huge
  giantDmg: 1.3,           // GIANT pace only: hits do more, so slow fights do not drag
  crushK: .75,             // every titan walks straight through buildings up to this share of its own height
  ploughSlow: .45, ploughT: .4,   // ...but ploughing through one slows it for a moment
  accel: 5,                // walking has momentum: how fast a titan reaches full speed (lower = heavier)
  impactMin: .6,           // hits this heavy (0..1) get impact frames: the screen flips to negative for 2-3 frames
  holdT: .9,               // seconds a grabbed rival is held overhead before the throw
  parry: 0.2,              // block this soon before a hit lands = parry
  blockChip: 0.2,          // share of damage that still gets through a block
  blockDrain: 0.7,         // share of damage taken off the shield bar
  shieldRegen: 22, shieldDelay: 2,
  stunEvery: 4,            // no stun-lock: the 4th hit in a row pops the victim free
  dashT: 0.22, dashCd: 1.1, dashCost: 8, dashSpeed: 3.2,
  smashDmg: 35,            // damage for being thrown THROUGH a building
  splatDmg: 80,            // damage for a wall splat (tall or border building)
  backMul: 1.3,            // hits from behind do more: get around the slow ones
  rageMul: 1.4, rageT: 8,
  pickupEvery: [9, 13],
  cpu: {
    easy:   { think: 0.32, block: 0.15, aggro: 0.45, mash: 5 },
    normal: { think: 0.20, block: 0.35, aggro: 0.65, mash: 7 },
    hard:   { think: 0.11, block: 0.60, aggro: 0.85, mash: 9.5 }
  }
};

// A melee move: damage, reach, wind-up time, recovery time, extras.
// reach is only what the CPU believes it can reach. What really lands is decided by the limb itself (limbSweep in 3-fighter.js).
function M(dmg, reach, wind, rec, o) { return Object.assign({ kind: 'melee', dmg, reach, wind, rec, limb: 'armR', push: 10 }, o); }

/* The 4 grey stand-ins (plain names on purpose: the real roster picks G1-G3 are still open).
   h = height, r = body radius, mass = how hard it is to throw, lift = tallest building it can pick up,
   crush = tallest building it flattens just by walking, armor = light hits do not make it flinch. */
const TYPES = {
  shield: { name: 'SHIELD MECH', blurb: 'All-rounder. Big shield, parry, shield bash.', body: 'biped',
    h: 20, r: 4.5, speed: 25, turn: 7, hp: 1200, mass: 1, shield: 170, lift: 16, crush: 0, armor: false,
    light: [M(34, 7, .13, .2), M(34, 7, .13, .2, { limb: 'armL' }), M(50, 7, .18, .3, { push: 28, knock: true })],
    heavy: M(125, 8, .5, .5, { launch: 100, heavy: true }),
    special: { kind: 'rush', name: 'SHIELD BASH', cost: 30, wind: .22, dur: .45, spd: 75, dmg: 125, launch: 115, rec: .4, crush: 22 } },
  gun: { name: 'GUN MECH', blurb: 'Missiles and cannon from range. Weak up close.', body: 'biped',
    h: 19, r: 4.2, speed: 28, turn: 7, hp: 950, mass: .9, shield: 90, lift: 14, crush: 0, armor: false,
    light: [M(22, 6, .12, .2), M(22, 6, .12, .2, { limb: 'armL' }), M(32, 6, .17, .3, { push: 30, knock: true })],
    heavy: { kind: 'shot', name: 'CANNON', wind: .4, rec: .45, spd: 150, dmg: 95, launch: 70, heavy: true },
    special: { kind: 'volley', name: 'MISSILES', cost: 30, wind: .2, n: 6, dur: .5, spd: 62, dmg: 30, rec: .3 } },
  kaiju: { name: 'KAIJU', blurb: 'Huge, slow, devastating. Shrugs off light hits.', body: 'kaiju',
    h: 31, r: 7, speed: 15, turn: 3.2, hp: 1250, mass: 1.9, shield: 110, lift: 30, crush: 14, armor: true,
    light: [M(36, 12, .28, .32), M(36, 12, .28, .32, { limb: 'armL' }), M(56, 12, .34, .42, { push: 40, knock: true, limb: 'head' })],
    heavy: M(115, 26, .85, .7, { launch: 125, heavy: true, limb: 'tail' }),
    special: { kind: 'beam', name: 'BREATH BEAM', cost: 50, wind: .55, dur: 1.3, dps: 190, len: 130, rec: .5 } },
  beast: { name: 'BEAST', blurb: 'Fast charger. Pounces and carries you through walls.', body: 'quad',
    h: 13, r: 6, speed: 33, turn: 6, hp: 1100, mass: 1.3, shield: 80, lift: 12, crush: 8, armor: false,
    light: [M(26, 11, .11, .18, { limb: 'head' }), M(26, 11, .11, .18, { limb: 'head' }), M(40, 12, .16, .3, { push: 34, knock: true, limb: 'head' })],
    heavy: { kind: 'rush', name: 'CHARGE', wind: .35, dur: .5, spd: 80, dmg: 85, launch: 110, rec: .5, crush: 24, heavy: true },
    special: { kind: 'pounce', name: 'POUNCE', cost: 30, wind: .2, dur: .55, dmg: 100, launch: 85, rec: .4 } }
};

/* ---------- input: keyboard, gamepad, touch ---------- */
const keys = {}, keyHit = {};
addEventListener('keydown', e => {
  if (!keys[e.code]) keyHit[e.code] = true;
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const KEYMAP = [
  { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], light: ['KeyJ'], heavy: ['KeyK'], special: ['KeyL'], grab: ['KeyU', 'KeyI'], dash: ['Space'], block: ['ShiftLeft', 'KeyH'] },
  // player 2: numpad, or , . / M N and right Shift on laptops with no numpad
  { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], light: ['Numpad1', 'Comma'], heavy: ['Numpad3', 'Numpad2', 'Period'], special: ['Numpad0', 'Slash'], grab: ['Numpad4', 'KeyM'], dash: ['Numpad6', 'ShiftRight'], block: ['Numpad5', 'KeyN'] }
];
const ACTS = ['light', 'heavy', 'special', 'grab'];
const touch = { on: false, sx: 0, sy: 0, hit: {}, block: false };
const padPrev = [{}, {}];
const PADMAP = { light: [2], heavy: [3, 1], special: [0], grab: [5], dash: [6, 7], block: [4] };

// Returns this frame's input for player p. solo = one human, so the arrow keys also move player 1.
function readInput(p, solo) {
  const k = KEYMAP[p], any = a => a.some(c => keys[c]), hit = a => a.some(c => keyHit[c]);
  const axis = m => (any(m.right) ? 1 : 0) - (any(m.left) ? 1 : 0);
  const axisY = m => (any(m.up) ? 1 : 0) - (any(m.down) ? 1 : 0);
  const o = { sx: axis(k), sy: axisY(k), light: hit(k.light), heavy: hit(k.heavy), special: hit(k.special), grab: hit(k.grab), dash: hit(k.dash), block: any(k.block) };
  if (solo && p === 0) { o.sx += axis(KEYMAP[1]); o.sy += axisY(KEYMAP[1]); }
  const gp = navigator.getGamepads ? navigator.getGamepads()[p] : null;
  if (gp && gp.connected) {
    const dz = v => Math.abs(v) > .25 ? v : 0, prev = padPrev[p];
    o.sx += dz(gp.axes[0] || 0); o.sy -= dz(gp.axes[1] || 0);
    for (const act in PADMAP) for (const i of PADMAP[act]) {
      const down = !!(gp.buttons[i] && gp.buttons[i].pressed);
      if (act === 'block') o.block = o.block || down; else if (down && !prev[i]) o[act] = true;
      prev[i] = down;
    }
  }
  if (p === 0 && touch.on) {
    o.sx += touch.sx; o.sy += touch.sy;
    for (const a of ['light', 'heavy', 'special', 'grab', 'dash']) if (touch.hit[a]) o[a] = true;
    o.block = o.block || touch.block;
  }
  const len = Math.hypot(o.sx, o.sy); if (len > 1) { o.sx /= len; o.sy /= len; }
  return o;
}
function endFrameInput() { for (const k in keyHit) delete keyHit[k]; touch.hit = {}; }

/* ---------- sound: everything is made in code, no files ---------- */
let AC = null, noiseBuf = null, master = null, soundOn = true;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination);
    const n = AC.sampleRate; noiseBuf = AC.createBuffer(1, n, n);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { AC = null; }
}
let impactF = 0;           // impact frames left to show
let sndPitch = 1;          // GIANT pace plays every sound lower and longer
function tone(f0, f1, dur, vol, type) {
  if (!AC || !soundOn) return;
  f0 *= sndPitch; f1 *= sndPitch; dur /= sndPitch;
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol, freq) {
  if (!AC || !soundOn) return;
  freq *= sndPitch; dur /= sndPitch;
  const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; s.playbackRate.value = .6 + Math.random() * .6;
  f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * .2), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * .4, dur + .05);
}
const SFX = {
  step: m => tone(70 / m, 28, .18, .22 * m),
  hit: w => { tone(120, 35, .2 + .15 * w, .5 + .3 * w); noise(.12 + .1 * w, .3 + .3 * w, 900); },
  crash: s => { noise(.5 + .4 * s, .45 + .3 * s, 1400); tone(60, 25, .5, .45 * s); },
  clang: () => { tone(880, 420, .18, .25, 'square'); noise(.08, .25, 4000); },
  whoosh: () => noise(.18, .12, 2400),
  parry: () => tone(1400, 700, .25, .3, 'triangle'),
  beam: () => tone(95, 60, .3, .22, 'sawtooth'),
  shot: () => { noise(.2, .4, 3000); tone(200, 50, .2, .3, 'square'); },
  pickup: () => tone(500, 1000, .15, .2, 'triangle'),
  ko: () => { tone(200, 20, 1.2, .6); noise(1, .5, 800); },
  bell: () => tone(660, 650, .5, .25, 'triangle'),
  thunder: () => noise(1.6, .45, 500)
};
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
