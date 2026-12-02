import { launch, CDP, OUT } from './cdp.mjs';
const wait = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'http://127.0.0.1:8951/changming/';

launch({ width: 1440, height: 900 });
const c = await CDP.connect();
const errs = [], bad = [], warn = [];
c.on('Runtime.exceptionThrown', e => errs.push((e.exceptionDetails?.exception?.description || e.exceptionDetails?.text || '').split('\n')[0]));
c.on('Runtime.consoleAPICalled', e => { if (e.type === 'error' || e.type === 'warning') warn.push(e.type + ': ' + (e.args || []).map(a => a.value ?? a.description ?? '').join(' ').slice(0, 160)); });
c.on('Network.responseReceived', e => { if (e.response.status >= 400) bad.push(e.response.status + ' ' + e.response.url.replace(BASE, '')); });
c.on('Network.loadingFailed', e => bad.push('FAILED ' + (e.errorText || '') + ' ' + (e.requestId || '')));
await c.send('Network.enable');
await c.send('Runtime.enable');
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

await c.goto(BASE, 2500);
for (let i = 0; i < 40; i++) { await wait(400); if (await c.eval("!!document.querySelector('.announce')")) break; }

console.log('--- 基础 ---');
console.log('title', await c.eval('document.title'));
console.log('#view 长度', await c.eval("document.querySelector('#view').innerHTML.length"));
console.log('封面 naturalWidth', await c.eval("document.querySelector('#gImg')?.naturalWidth"));
console.log('scrollWidth/innerWidth', await c.eval('document.documentElement.scrollWidth'), await c.eval('innerWidth'));
console.log('SW 是否注册', await c.eval("!!navigator.serviceWorker && !!navigator.serviceWorker.controller"));
console.log('SW 注册数', await c.eval("navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then(r=>r.length) : 0"));

console.log('--- 各路由 ---');
for (const r of ['#/seats', '#/cctv', '#/me', '#/rules', '#/chat', '#/shop', '#/notebook']) {
  await c.eval(`location.hash='${r}'`);
  await wait(700);
  const txt = await c.eval("(document.querySelector('#view').innerText||'').replace(/\\s+/g,' ').slice(0,60)");
  const sw = await c.eval('document.documentElement.scrollWidth');
  console.log(r.padEnd(11), '| len', String(await c.eval("document.querySelector('#view').innerHTML.length")).padStart(5), '| sw', sw, '|', txt);
}

console.log('--- 图片全部加载情况 ---');
const imgs = await c.eval(`JSON.stringify([...document.querySelectorAll('img')].map(i=>({s:i.getAttribute('src'),w:i.naturalWidth})))`);
const list = JSON.parse(imgs);
console.log('img 数量', list.length, '| 破图', list.filter(i => !i.w).map(i => i.s));

console.log('--- 分享链接 ---');
console.log('shareHref 逻辑', await c.eval("typeof location.origin"));

console.log('--- s/ 分享入口 ---');
await c.goto(BASE + 's/index.html?from=测试#/shop', 1500);
await wait(1200);
console.log('s/ 跳转后 url', (await c.eval('location.href')).replace(BASE, ''));
console.log('s/ 跳转后 title', await c.eval('document.title'));

console.log('=== RESULT ===');
console.log('4xx/failed', bad.length ? bad : '[]');
console.log('warn', warn.length ? [...new Set(warn)].slice(0, 8) : '[]');
console.log('ERR', errs.length ? errs : '[]');
process.exit(0);