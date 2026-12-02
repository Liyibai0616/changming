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
const shot = async n => { const d = await c.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('./shots/live9-' + n + '.png', Buffer.from(d.data, 'base64')); };

await c.goto(BASE, 4000);
for (let i = 0; i < 60; i++) { await wait(400); if (await c.eval("!!document.querySelector('.announce')")) break; }
await c.eval('localStorage.clear()');
await c.goto(BASE, 4000);
for (let i = 0; i < 60; i++) { await wait(400); if (await c.eval("!!document.querySelector('.announce')")) break; }

// 8/8 + 结局
await c.eval(`Object.assign(S,{lv:3,booked:true,seat:'17',name:'阿深',clues:Object.keys(CLUES),acts:40,actsAt:S.acts,lvAt:Date.now()-3000,start:Date.now()-4000,ended:false}); save(); applyLv();`);
await c.eval("location.hash='#/shop'"); await wait(1800);
await c.eval("typeof showEnding==='function' ? showEnding() : null"); await wait(6000);
console.log('结局层', await c.eval("!!document.querySelector('#endLayer')"), '| 8/8 第五条', await c.eval("!!document.querySelector('.c5')"), '| 批注', await c.eval("!!document.querySelector('.hand')"));
await shot('ending-8of8');
// 保存协议图
await c.eval("document.querySelector('[data-contract]')?.click()"); await wait(3000);
console.log('协议图', await c.eval("!!document.querySelector('#modal img.contract-img')"), '| 尺寸', await c.eval("(()=>{const i=document.querySelector('#modal img.contract-img');return i?i.naturalWidth+'x'+i.naturalHeight:'-'})()"));
await shot('contract');
await c.eval("document.querySelector('#modal [data-x]')?.click()"); await wait(600);

// 离场两次 -> 回首页 有第二天入口
for (let k = 0; k < 2; k++) {
  await c.eval("(()=>{const e=document.querySelector('#endLeave');if(!e)return;(e.firstElementChild||e).click()})()");
  await wait(1800);
  console.log('  离场', k + 1, '| endLayer', await c.eval("!!document.querySelector('#endLayer')"), '| 文案', (await c.eval("document.querySelector('#endLeave')?.innerText.replace(/\\s+/g,' ')||'-'")).slice(0,30));
}
await wait(3000);
console.log('离场后 lv', await c.eval('S.lv'), '| ended', await c.eval('S.ended'), '| hash', await c.eval('location.hash'));
console.log('第二天入口卡', (await c.eval("document.querySelector('.d2entry')?.innerText.replace(/\\s+/g,' ')||'(无)'")).slice(0, 80));
await shot('home-after');

// 进第二天
await c.eval("document.querySelector('.d2entry a, .d2entry')?.click()"); await wait(2000);
console.log('day2 首屏', (await c.eval("document.querySelector('#view').innerText.replace(/\\s+/g,' ')")).slice(0, 70));
await shot('day2-1');
for (let s = 0; s < 2; s++) { await c.eval("document.querySelector('#d2Next')?.click()"); await wait(1600); console.log('  day2 屏', s + 2, (await c.eval("document.querySelector('.d2 h2, .d2 h1, #view h1, #view h2')?.innerText||''"))); }
await shot('day2-3');
console.log('选择按钮', await c.eval("[...document.querySelectorAll('[data-d2]')].map(b=>b.innerText.trim()).join(' / ')"));
await c.eval("document.querySelector('[data-d2=\"off\"]')?.click()"); await wait(2200);
console.log('off 结局', (await c.eval("document.querySelector('#view').innerText.replace(/\\s+/g,' ')")).slice(0, 90));
await shot('day2-off');
console.log('=== RESULT ===');
console.log('4xx', bad.length ? [...new Set(bad)] : '[]');
console.log('ERR', errs.length ? [...new Set(errs)] : '[]');
process.exit(0);
