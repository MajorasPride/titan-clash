// CPU vs CPU balance run. Run: node greybox/tools/balance.js [matchesPerPair] [level]
// Prints how often the row fighter beats the column fighter. Goal from the GDD: nobody wins more than 60% overall.
const path = require('path');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const n = +process.argv[2] || 4, level = process.argv[3] || 'hard';
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto('file://' + path.resolve(__dirname, '../index.html'));
  await page.waitForFunction(() => window.TC && TC.start);
  const r = await page.evaluate(([n, level]) => {
    TC.auto = false; const names = Object.keys(TC.TYPES), G = TC.game, out = { names, win: {}, secs: 0, games: 0, ko: 0, ring: 0, time: 0 };
    const big = document.getElementById('big');
    for (let i = 0; i < names.length; i++) for (let j = i; j < names.length; j++) {
      const a = names[i], b = names[j], key = a + ' v ' + b; out.win[key] = [0, 0];
      for (let m = 0; m < n; m++) {
        TC.start(a, b, 'watch', level); let steps = 0, lastState = '';
        while (G.state !== 'matchEnd' && steps < 60 * 400) { TC.step(1); steps++;
          if (G.state === 'roundEnd' && lastState !== 'roundEnd') { const t = big.textContent; if (t === 'K.O.') out.ko++; else if (t === 'RING OUT') out.ring++; else out.time++; }
          lastState = G.state; }
        out.secs += steps / 60; out.games++;
        if (G.f[0].wins > G.f[1].wins) out.win[key][0]++; else if (G.f[1].wins > G.f[0].wins) out.win[key][1]++;
      }
    }
    return out;
  }, [n, level]);
  const tot = {}; for (const k of r.names) tot[k] = [0, 0];
  for (const key in r.win) { const [a, b] = key.split(' v '), [wa, wb] = r.win[key]; console.log(key.padEnd(18), wa + '-' + wb); if (a !== b) { tot[a][0] += wa; tot[a][1] += wa + wb; tot[b][0] += wb; tot[b][1] += wa + wb; } }
  for (const k in tot) console.log(k.padEnd(8), 'wins', Math.round(tot[k][0] / tot[k][1] * 100) + '% of ' + tot[k][1]);
  console.log('avg match', Math.round(r.secs / r.games) + 's', '| rounds ended by K.O.', r.ko, 'ring out', r.ring, 'time', r.time);
  await browser.close();
})();
