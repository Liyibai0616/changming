import { launch, CDP } from './cdp.mjs';
const wait = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'http://127.0.0.1:8951/changming/';
const errs = [], bad = [];
launch({ width: 1440, height: 900 });
const c = await CDP.connect();
c.on('Runtime.exceptionThrown', e => errs.push((e.exceptionDetails?.exception?.description || e.exceptionDetails?.text || '').split('\n')[0]));
c.on('Network.responseReceived', e => { if (e.response.status >= 400 && !e.response.url.includes('favicon')) bad.push(e.response.status + ' ' + e.response.url.replace(BASE, '')); });
await c.send('Network.enable'); await c.send('Runtime.enable');
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

// 用 ?sw 强制注册 Service Worker（模拟线上）
await c.goto(BASE + '?sw', 3000);
await wait(3000);
const reg = await c.eval("navigator.serviceWorker.getRegistrations().then(r=>r.map(x=>x.active&&x.active.scriptURL||'pending').join('|'))");
console.log('SW 注册:', reg);
await c.goto(BASE + '?sw', 3000);
for (let i = 0; i < 40; i++) { await wait(300); if (await c.eval("!!document.querySelector('.announce')")) break; }
console.log('第二次访问（走 SW）title', await c.eval('document.title'), '| controller', await c.eval("!!navigator.serviceWorker.controller"));
console.log('缓存条目', await c.eval("caches.keys().then(async ks=>{let n=0;for(const k of ks){const c=await caches.open(k);n+=(await c.keys()).length;}return ks.join(',')+' | '+n+' 条'})"));

// 离线重开
await c.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await c.goto(BASE, 3000);
await wait(4000);
const off = await c.eval("({t:document.title, v:(document.querySelector('#view')||{innerHTML:''}).innerHTML.length, css:getComputedStyle(document.body).backgroundColor})").catch(() => null);
console.log('离线打开:', JSON.stringify(off));
await c.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

// s/ 在离线时
await c.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await c.goto(BASE + 's/', 3000); await wait(2500);
console.log('离线 s/:', await c.eval('location.pathname + location.search'));
await c.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

console.log('=== RESULT ===');
console.log('4xx', bad.length ? [...new Set(bad)] : '[]');
console.log('ERR', errs.length ? [...new Set(errs)].slice(0,4) : '[]');
process.exit(0);
