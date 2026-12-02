import { launch, CDP } from './cdp.mjs';
import fs from 'node:fs';
const wait = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'http://127.0.0.1:8951/changming/';
const errs = [], bad = [];
launch({ width: 1440, height: 900 });
const c = await CDP.connect();
c.on('Runtime.exceptionThrown', e => errs.push((e.exceptionDetails?.exception?.description || e.exceptionDetails?.text || '').split('\n')[0]));
c.on('Network.responseReceived', e => { if (e.response.status >= 400 && !e.response.url.includes('favicon')) bad.push(e.response.status + ' ' + e.response.url.replace(BASE, '')); });
await c.send('Network.enable'); await c.send('Runtime.enable'); await c.send('Page.enable');
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
const shot = async n => { const d = await c.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('./shots/pub-' + n + '.png', Buffer.from(d.data, 'base64')); };

await c.goto(BASE, 2500); await c.eval('localStorage.clear()'); await c.goto(BASE, 3000);
for (let i = 0; i < 40; i++) { await wait(300); if (await c.eval("!!document.querySelector('.announce')")) break; }
console.log('线索键:', await c.eval('Object.keys(CLUES).join(",")'));
await c.eval(`Object.assign(S,{lv:3,booked:true,seat:'17',name:'阿深',clues:Object.keys(CLUES),acts:40,actsAt:S.acts,lvAt:Date.now()-3000,start:Date.now()-4000,ended:false}); save(); applyLv();`);
await c.eval("location.hash='#/shop'"); await wait(1500);
console.log('clues', await c.eval('S.clues.length'), '| allClues', await c.eval('typeof allClues==="function"?allClues():null'));
// 直接用结局
await c.eval("typeof showEnding==='function' ? showEnding() : null"); await wait(5000);
const on = await c.eval("!!document.querySelector('#endLayer')");
console.log('结局层', on);
if (on) {
  await wait(3000);
  console.log('第五条 .c5', await c.eval("!!document.querySelector('.c5')"), '| .hand', await c.eval("!!document.querySelector('.hand')"));
  console.log('第五条文字', await c.eval("document.querySelector('.c5')?.innerText.replace(/\\s+/g,' ')||''"));
  console.log('批注文字', await c.eval("document.querySelector('.hand')?.innerText.replace(/\\s+/g,' ')||''"));
  await shot('ending-8of8');
  await c.eval("document.querySelector('[data-contract]').click()"); await wait(3000);
  console.log('弹窗 html 片段', (await c.eval("document.querySelector('#modal').innerHTML")).slice(0, 400));
  await shot('contract-8of8');
}
console.log('=== RESULT ==='); console.log('4xx', bad.length?[...new Set(bad)]:'[]'); console.log('ERR', errs.length?[...new Set(errs)]:'[]');
process.exit(0);
