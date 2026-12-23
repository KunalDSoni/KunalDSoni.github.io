#!/usr/bin/env node
/* How much a page jumps while it loads: node scripts/layout-shift.cjs <url>
   Opens it at four screen sizes at once, waits for the opening animations, and prints the total shift
   with its three largest causes. Exits 1 if any size reaches 0.02.
   script.js is held back a little, as on a slow connection, so the page always paints before it runs.
   Needs Google Chrome, and puppeteer-core installed outside this repo:
     npm install --prefix ~/.photo-tools puppeteer-core
     NODE_PATH=~/.photo-tools/node_modules node scripts/layout-shift.cjs http://localhost:8124/ */
const puppeteer = require('puppeteer-core');

const LIMIT = 0.02;
const WAIT = 11000;
const SCRIPT_DELAY = 700;
const SIZES = [[390, 844, 3], [768, 1024, 2], [1280, 800, 1], [1440, 900, 2]];

// Runs in the page before anything else
function record() {
  window.__shifts = [];
  const box = r => [r.x, r.y, r.width, r.height].map(Math.round).join(',');
  const name = n => !n ? '(removed)' : n.nodeType === 3 ? `"${n.textContent.trim().slice(0, 20)}"` : n.className || n.nodeName;
  new PerformanceObserver(list => {
    for (const e of list.getEntries()) {
      window.__shifts.push({ at: Math.round(e.startTime), value: e.value,
        moved: e.sources.slice(0, 3).map(s => `${name(s.node)} ${box(s.previousRect)} -> ${box(s.currentRect)}`) });
    }
  }).observe({ type: 'layout-shift', buffered: true });
}

async function measure(browser, url, [width, height, deviceScaleFactor]) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const phone = width < 700;
  await page.setViewport({ width, height, deviceScaleFactor, isMobile: phone, hasTouch: phone });
  await page.evaluateOnNewDocument(record);
  await page.setRequestInterception(true);
  page.on('request', request => {
    const late = new URL(request.url()).pathname.endsWith('/script.js');
    setTimeout(() => request.continue().catch(() => {}), late ? SCRIPT_DELAY : 0);
  });
  const answer = await page.goto(url, { waitUntil: 'load' });
  if (!answer.ok()) throw new Error(`${url} answered ${answer.status()}`);
  await new Promise(done => setTimeout(done, WAIT));
  const shifts = await page.evaluate(() => window.__shifts);
  await context.close();
  return { size: `${width}x${height}`, total: shifts.reduce((sum, s) => sum + s.value, 0),
    worst: shifts.sort((a, b) => b.value - a.value).slice(0, 3) };
}

async function main([url]) {
  if (!url) throw new Error('usage: layout-shift.cjs <url>');
  const browser = await puppeteer.launch({ channel: 'chrome', headless: true });
  try {
    const results = await Promise.all(SIZES.map(size => measure(browser, url, size)));
    for (const { size, total, worst } of results) {
      console.log(`${total < LIMIT ? 'ok  ' : 'FAIL'} ${size} ${total.toFixed(4)}`);
      for (const s of worst) console.log(`       ${s.value.toFixed(4)} at ${s.at}ms  ${s.moved.join('  |  ')}`);
    }
    if (results.some(r => r.total >= LIMIT)) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
