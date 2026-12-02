import { launch, CDP } from './cdp.mjs';
import fs from 'node:fs';
const wait = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'https://liyibai0616.github.io/changming/';
const errs = [], bad = {};
launch({ width: 1440, height: 900 });
const c = await CDP.connect();
c.on('Runtime.exceptionThrown', e => errs.push((e.exceptionDetails?.exception?.description || e.exceptionDetails?.text || '').split('\n')[0]));
c.on('Network.responseReceived', e => { if (e.response.status >= 400) bad[e.response.url] = e.response.status; });
await c.send('Network.enable'); await c.send('Runtime.enable'); await c.send('Page.enable');
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
const shot = async n => { const d = await c.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('./shots/live10-' + n + '.png', Buffer.from(d.data, 'base64')); };

await c.goto(BASE, 5000);
for (let i = 0; i < 60; i++) { await wait(400); if (await c.eval("!!document.querySelector('.announce')")) break; }
await shot('home');

// 逐页截图
const go = async (h, n) => { await c.eval(`location.hash='${h}'`); await wait(1400); await shot(n); };
await go('#/seats', 'seats'); await go('#/cctv', 'cctv'); await go('#/me', 'me'); await go('#/rules', 'rules'); await go('#/chat', 'chat'); await go('#/shop', 'shop'); await go('#/notebook', 'notebook');

// 桌面端
await c.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await c.goto(BASE, 5000);
for (let i = 0; i < 60; i++) { await wait(400); if (await c.eval("!!document.querySelector('.announce')")) break; }
console.log('桌面 scrollWidth', await c.eval('document.documentElement.scrollWidth'), '| innerWidth', await c.eval('innerWidth'));
await shot('desktop-home');
await go('#/shop', 'desktop-shop');
await go('#/notebook', 'desktop-notebook');

console.log('=== RESULT ===');
console.log('4xx', Object.keys(bad).length ? Object.entries(bad).map(([u,s]) => s + ' ' + u.replace(BASE,'')).slice(0,6) : '[]');
console.log('ERR', errs.length ? [...new Set(errs)] : '[]');
process.exit(0);
