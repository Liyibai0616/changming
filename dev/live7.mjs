import { launch, CDP } from './cdp.mjs';
import fs from 'node:fs';
const wait = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'https://liyibai0616.github.io/changming/';
const errs = [], bad = [];
launch({ width: 1440, height: 900 });
const c = await CDP.connect();
c.on('Runtime.exceptionThrown', e => errs.push((e.exceptionDetails?.exception?.description || e.exceptionDetails?.text || '').split('\n')[0]));
c.on('Network.responseReceived', e => { if (e.response.status >= 400 && !e.response.url.includes('favicon')) bad.push(e.response.status + ' ' + e.response.url.replace(BASE, '')); });
await c.send('Network.enable'); await c.send('Runtime.enable'); await c.send('Page.enable');
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
const shot = async n => { const d = await c.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('./shots/live7-' + n + '.png', Buffer.from(d.data, 'base64')); };

await c.goto(BASE, 4000);
for (let i = 0; i < 60; i++) { await wait(400); if (await c.eval("!!document.querySelector('.announce')")) break; }
console.log('首页 title', await c.eval('document.title'));
console.log('#view', await c.eval("document.querySelector('#view').innerHTML.length"), '| 封面', await c.eval("document.querySelector('#gImg')?.naturalWidth"), '| sw', await c.eval('document.documentElement.scrollWidth'));
console.log('SW 已接管', await c.eval("!!navigator.serviceWorker.controller"));
await shot('home');

for (const r of ['#/seats', '#/cctv', '#/me', '#/rules', '#/chat', '#/shop', '#/notebook']) {
  await c.eval(`location.hash='${r}'`); await wait(600);
  console.log(' ', r.padEnd(10), 'len', String(await c.eval("document.querySelector('#view').innerHTML.length")).padStart(5), 'sw', await c.eval('document.documentElement.scrollWidth'));
}
// 图片破图检查（遍历所有页面后）
const imgs = JSON.parse(await c.eval(`JSON.stringify([...document.querySelectorAll('img')].map(i=>({s:i.getAttribute('src'),w:i.naturalWidth})))`));
console.log('img', imgs.length, '| 破图', imgs.filter(i => !i.w).map(i => i.s));
await shot('notebook');

// ?from= 注入
await c.goto(BASE + '?from=%E5%B0%8F%E6%BB%A1#/shop', 4000); await wait(2500);
console.log('?from= ->', await c.eval('typeof S!=="undefined" ? JSON.stringify(S.from) : "-"'));
await c.eval("location.hash='#/shop'"); await wait(1500);
const rev = await c.eval("document.body.innerText.includes('小满')");
console.log('评价区含 from 名字', rev);

// s/ 中性分享页
await c.goto(BASE + 's/?from=%E5%B0%8F%E6%BB%A1', 4000); await wait(2500);
console.log('s/ → url', (await c.eval('location.pathname + location.search')).replace('/changming',''), '| title', await c.eval('document.title'));
console.log('=== RESULT ===');
console.log('4xx', bad.length ? [...new Set(bad)] : '[]');
console.log('ERR', errs.length ? [...new Set(errs)] : '[]');
process.exit(0);
