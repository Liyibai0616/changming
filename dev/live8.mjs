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
const shot = async n => { const d = await c.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('./shots/live8-' + n + '.png', Buffer.from(d.data, 'base64')); };

await c.goto(BASE, 4000);
for (let i = 0; i < 60; i++) { await wait(400); if (await c.eval("!!document.querySelector('.announce')")) break; }
await c.eval('localStorage.clear()');
await c.goto(BASE, 4000);
for (let i = 0; i < 60; i++) { await wait(400); if (await c.eval("!!document.querySelector('.announce')")) break; }
console.log('lv0', await c.eval('S.lv'));

// 主线：两下点击 -> lv1
await c.eval("document.querySelector('.announce').click()"); await wait(500);
await c.eval("document.querySelectorAll('.tagrow .tag')[0]?.click()"); await wait(900);
console.log('lv after clicks', await c.eval('S.lv'));
// 进店铺
await c.eval("location.hash='#/shop'"); await wait(3000);
console.log('lv2', await c.eval('S.lv'), '| bad', await c.eval("document.body.classList.contains('bad')"));
await shot('shop');
// 相册
await c.eval("for(let i=0;i<3;i++) document.querySelector('#gImg').click()"); await wait(1000);
await shot('photo');
// 评价
await c.eval("document.querySelector('#moreRev')?.click()"); await wait(800);
// 监控
await c.eval("location.hash='#/cctv'"); await wait(1000); await shot('cctv');
await c.eval("for(let i=0;i<3;i++){const b=document.querySelector('#camNext')||document.querySelector('[data-cam]');if(b)b.click();}"); await wait(900);
// 须知
await c.eval("location.hash='#/rules'"); await wait(900); await shot('rules');
await c.eval("document.querySelector('.rule:nth-child(3)')?.click()"); await wait(600);
// 客服
await c.eval("location.hash='#/chat'"); await wait(900);
for (let i = 0; i < 5; i++) {
  await c.eval("(()=>{const i=document.querySelector('#chatIn');if(!i)return; i.value='在吗';const b=document.querySelector('#chatSend');if(b)b.click();})()");
  await wait(1100);
}
console.log('clues after crawl', await c.eval('JSON.stringify(S.clues)'));
// 寻人启事
await c.eval("location.hash='#/shop'"); await wait(1500);
await c.eval("document.querySelector('.missing')?.click()"); await wait(1800);
console.log('clues after missing', await c.eval('JSON.stringify(S.clues)'));
// 笔记本
await c.eval("location.hash='#/notebook'"); await wait(1500);
for (let i = 0; i < 9; i++) { await c.eval("document.querySelector('#nbNext')?.click()"); await wait(300); }
await wait(1200);
console.log('笔记本后 clues', await c.eval('S.clues.length'), '| 第10页', await c.eval("document.querySelector('.nb-d')?.innerText"));
await shot('notebook');
console.log('全部线索?', await c.eval('S.clues.length'), '/', await c.eval('Object.keys(CLUES).length'));

// 预约 17
await c.eval("location.hash='#/seats'"); await wait(1200); await shot('seats');
await c.eval("document.querySelector('[data-seat=\"17\"]')?.click()"); await wait(900);
await c.eval("document.querySelector('#modal [data-booknow]')?.click()"); await wait(900);
for (let q = 0; q < 4; q++) { await c.eval("document.querySelector('#modal [data-ans]')?.click()"); await wait(800); }
await c.eval("(()=>{const i=document.querySelector('#bkName');if(i){i.value='阿深';i.dispatchEvent(new Event('input',{bubbles:true}));}})()"); await wait(200);
await c.eval("document.querySelector('#bkOk')?.click()"); await wait(1500);
console.log('预约', await c.eval('S.booked'), await c.eval('S.seat'), await c.eval('JSON.stringify(S.name)'), '| lv', await c.eval('S.lv'));
await shot('booked');
console.log('=== RESULT ===');
console.log('4xx', bad.length ? [...new Set(bad)] : '[]');
console.log('ERR', errs.length ? [...new Set(errs)] : '[]');
process.exit(0);
