// Grey-box self-check. Run: node greybox/tools/test.js   (needs Chrome + playwright, as in sandbox/tools)
// It loads the game headless, checks each mechanic once with scripted inputs, then lets the CPU fight itself in every matchup.
const path = require('path');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  let fails = 0;
  const ok = (name, pass, info) => { if (!pass) fails++; console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
  for (const size of [{ width: 1280, height: 720 }, { width: 915, height: 412 }]) {
    const page = await browser.newPage({ viewport: size });
    const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('file://' + path.resolve(__dirname, '../index.html'));
    await page.waitForFunction(() => window.TC && TC.start);
    const tag = size.width + 'x' + size.height + ' ';
    const r = await page.evaluate(() => {
      const out = {}, G = TC.game; TC.auto = false;
      const idle = () => ({ wx: 0, wz: 0 });
      // press(act) = input that presses one button once, then nothing
      const once = act => { let done = false; return () => { if (done) return idle(); done = true; return Object.assign(idle(), { [act]: true }); }; };
      const setup = (a, b, ax, az, bx, bz) => {
        TC.start(a, b, 'training'); TC.inputs = [idle, idle]; TC.step(100);            // past the intro
        G.mode = 'cpu'; const [p, q] = G.f; p.cpu = q.cpu = null;                       // real damage, but nobody thinks
        p.pos.set(ax, 0, az); q.pos.set(bx, 0, bz); p.yaw = Math.atan2(bx - ax, bz - az); q.yaw = p.yaw + Math.PI; TC.step(2);
        return [p, q];
      };
      const seen = (f, n, want) => { let hit = false; for (let i = 0; i < n; i++) { TC.step(1); if (f.state === want) hit = true; } return hit; };
      let p, q, w0;

      // 1 heavy hit launches the rival through buildings (thrown east, down a row of city blocks)
      [p, q] = setup('kaiju', 'gun', 0, 34, 14, 34); w0 = TC.stats.wrecked; TC.inputs[0] = once('heavy');
      const flew = seen(q, 240, 'fly'); TC.step(200);
      out.launch = { flew, wrecked: TC.stats.wrecked - w0, hpLost: Math.round(q.t.hp - q.hp), end: q.state };

      // 2 parry: shield goes up just before the heavy lands
      [p, q] = setup('shield', 'shield', -7, 0, 7, 0); TC.inputs[1] = once('heavy'); TC.step(28);
      TC.inputs[0] = () => ({ wx: 0, wz: 0, block: true }); out.parry = seen(q, 40, 'stagger');

      // 3 grab and throw
      [p, q] = setup('shield', 'gun', -5, 0, 5, 0); TC.inputs[0] = once('grab');
      const held = seen(q, 30, 'held'); out.grab = { held, thrown: seen(q, 60, 'fly') };

      // 4 too heavy to lift = shove
      [p, q] = setup('gun', 'kaiju', -6, 0, 6, 0); TC.inputs[0] = once('grab'); out.shove = seen(q, 40, 'stagger');

      // 5 rip up a building, throw it
      [p, q] = setup('kaiju', 'shield', 0, 0, 60, 0);
      const b = TC.buildings.find(x => x.state < 2 && !x.wall && x.h <= p.t.lift && Math.max(x.w, x.d) <= 26 && Math.abs(x.x) < 100 && Math.abs(x.z) < 100);
      p.pos.set(b.x - b.w / 2 - p.t.r - 2, 0, b.z); q.pos.set(p.pos.x - 50, 0, b.z); TC.step(2); TC.inputs[0] = once('grab'); TC.step(50);
      const carried = !!p.carry; p.pos.set(-20, 0, 0); q.pos.set(20, 0, 0); TC.step(30); TC.inputs[0] = once('light'); const hp0 = q.hp; TC.step(150);   // throw it across the open crossing
      out.building = { carried, thrown: !p.carry, hpLost: Math.round(hp0 - q.hp) };

      // 6 clash: both swing heavy at once
      [p, q] = setup('shield', 'shield', -8, 0, 8, 0); TC.inputs[0] = once('heavy'); TC.inputs[1] = once('heavy');
      let clashed = false; for (let i = 0; i < 60; i++) { TC.step(1); if (G.clash) clashed = true; }
      TC.inputs[0] = () => ({ wx: 0, wz: 0, light: true }); TC.step(200); out.clash = { clashed, winnerP1: q.hp < q.t.hp && p.hp === p.t.hp };

      // 7 ring out into the bay
      [p, q] = setup('kaiju', 'gun', 0, 120, 0, 136); TC.inputs[0] = once('heavy');
      out.ringOut = { out: seen(q, 300, 'out'), wins: p.wins };

      // 8 breath beam
      [p, q] = setup('kaiju', 'shield', -30, 0, 30, 0); p.energy = 100; TC.inputs[0] = once('special'); TC.step(200);
      out.beam = { hpLost: Math.round(q.t.hp - q.hp) };

      // 9 missiles hit the shield bar first (auto-guard)
      [p, q] = setup('gun', 'shield', -40, 0, 40, 0); p.energy = 100; TC.inputs[0] = once('special'); TC.step(260);
      out.missiles = { shieldLost: Math.round(q.t.shield - q.shield) > 0 || q.shieldBroken, hp: q.hp === q.t.hp };

      // 10 no stun-lock: victim pinned against the west wall, attacker never stops; the 4th hit in a row must pop the victim free
      [p, q] = setup('shield', 'gun', -143, 0, -155, 0); TC.inputs[0] = () => ({ wx: -1, wz: 0, light: true });
      out.noStunLock = seen(q, 400, 'fly');

      // 11 pounce and charge (beast)
      [p, q] = setup('beast', 'shield', -40, 0, 20, 0); p.energy = 100; TC.inputs[0] = once('special'); TC.step(120); const a1 = q.t.hp - q.hp;
      [p, q] = setup('beast', 'shield', -30, 0, 10, 0); TC.inputs[0] = once('heavy'); TC.step(160);
      out.beast = { pounce: Math.round(a1), charge: Math.round(q.t.hp - q.hp) };

      // 12 dash costs energy and moves
      [p, q] = setup('shield', 'gun', 0, 0, 60, 0); const x0 = p.pos.x; TC.inputs[0] = () => ({ wx: -1, wz: 0, dash: true }); TC.step(20); out.dash = Math.round(x0 - p.pos.x);

      // 12b limb hits: the fist has to really touch. Same punch, in reach = hit, well out of reach = miss
      const punch = gap => { [p, q] = setup('shield', 'gun', 0, 0, 4.5 + 4.2 + gap, 0); const hp = q.hp; TC.inputs[0] = once('light'); TC.step(60); return q.hp < hp; };
      out.limb = { near: punch(3), far: punch(14) };

      // 13 giants go through the city: a mech walks straight through a building shorter than 3/4 of its height
      [p, q] = setup('shield', 'gun', 0, 0, 0, -60);
      const low = TC.buildings.find(x => x.state < 2 && !x.wall && x.h <= p.t.h * TC.TUNE.crushK - 1 && x.h > 6);
      p.pos.set(low.x - low.w / 2 - p.t.r - 6, 0, low.z); q.pos.set(low.x + 80, 0, low.z); TC.step(2); TC.inputs[0] = () => ({ wx: 1, wz: 0 }); TC.step(150);
      out.walkThrough = { wrecked: low.state === 2, passed: p.pos.x > low.x };

      // 14 GIANT pace: same hit, half speed, so the flight lasts about twice as long in real frames
      const flight = pace => { TC.start('kaiju', 'gun', 'training', 'normal', pace); TC.inputs = [idle, idle]; TC.step(pace === 'giant' ? 220 : 110);
        const [a2, b2] = G.f; a2.pos.set(0, 0, 0); b2.pos.set(14, 0, 0); TC.step(2); TC.inputs[0] = once('heavy'); let n = 0; for (let i = 0; i < 900; i++) { TC.step(1); if (b2.state === 'fly') n++; } return n; };
      out.giant = { arcade: flight('heavy'), giant: flight('giant') };

      // CPU vs CPU: every pair, 60 seconds of game time each
      const names = Object.keys(TC.TYPES); out.cpu = []; let bad = 0;
      for (const a of names) for (const c of names) {
        TC.inputs = [null, null]; TC.start(a, c, 'watch', 'hard', a < c ? 'giant' : 'heavy');
        for (let i = 0; i < 3600 && G.state !== 'matchEnd'; i++) {
          TC.step(1);
          for (const f of G.f) if (![f.pos.x, f.pos.y, f.pos.z, f.hp, f.yaw].every(Number.isFinite) || Math.abs(f.pos.x) > 400 || Math.abs(f.pos.z) > 400) bad++;
        }
        out.cpu.push(a + ' v ' + c + ': r' + G.round + ' ' + G.f[0].wins + '-' + G.f[1].wins + ' hp ' + Math.round(G.f[0].hp) + '/' + Math.round(G.f[1].hp) + ' wrecked ' + TC.stats.wrecked + ' ' + G.state);
      }
      out.bad = bad;
      return out;
    });
    ok(tag + 'no page errors', errors.length === 0, errors.slice(0, 3));
    ok(tag + 'heavy launches through buildings', r.launch.flew && r.launch.wrecked >= 1, r.launch);
    ok(tag + 'parry staggers the attacker', r.parry);
    ok(tag + 'grab then throw', r.grab.held && r.grab.thrown, r.grab);
    ok(tag + 'too heavy = shove', r.shove);
    ok(tag + 'rip up and throw a building', r.building.carried && r.building.thrown && r.building.hpLost > 0, r.building);
    ok(tag + 'clash, masher wins', r.clash.clashed && r.clash.winnerP1, r.clash);
    ok(tag + 'ring out ends the round', r.ringOut.out && r.ringOut.wins === 1, r.ringOut);
    ok(tag + 'breath beam hurts', r.beam.hpLost > 50, r.beam);
    ok(tag + 'missiles drain shield first', r.missiles.shieldLost && r.missiles.hp, r.missiles);
    ok(tag + 'no stun-lock', r.noStunLock);
    ok(tag + 'beast pounce and charge', r.beast.pounce > 0 && r.beast.charge > 0, r.beast);
    ok(tag + 'dash moves', r.dash > 8, r.dash);
    ok(tag + 'limb hits: in reach lands, out of reach misses', r.limb.near && !r.limb.far, r.limb);
    ok(tag + 'titans walk through small buildings', r.walkThrough.wrecked && r.walkThrough.passed, r.walkThrough);
    ok(tag + 'GIANT pace is slower', r.giant.giant > r.giant.arcade * 1.5, r.giant);
    ok(tag + 'CPU fights stay sane (no NaN, nobody leaves the map)', r.bad === 0, r.bad);
    if (size.width === 1280) for (const line of r.cpu) console.log('     ' + line);
    await page.close();
  }
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
