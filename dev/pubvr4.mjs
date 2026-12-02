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

await c.goto(BASE, 2500);
await c.eval('localStorage.clear()');
await c.goto(BASE, 3000);
for (let i = 0; i < 40; i++) { await wait(300); if (await c.eval("!!document.querySelector('.announce')")) break; }
await c.eval(`Object.assign(S,{lv:3,booked:true,seat:'17',name:'阿深',acts:40,actsAt:S.acts,lvAt:Date.now()-3000,start:Date.now()-4000,ended:false}); save(); applyLv();`);
await c.eval("location.hash='#/shop'"); await wait(2000);
await c.eval("document.querySelector('[data-vr]').click()");

// 等「进入」按钮真正可用（进度 99% + 图片预加载完成）
let readyEnter = false;
for (let i = 0; i < 60; i++) { await wait(400); if (await c.eval("!!document.querySelector('#vrEnter.on')")) { readyEnter = true; break; } }
console.log('进入按钮可用:', readyEnter, '| 副标', await c.eval("document.querySelector('#vrSub')?.innerText"));
await shot('vr-loading');
await c.eval("document.querySelector('#vrEnter').click()"); await wait(1500);
console.log('点击后 idx', await c.eval('VR.idx'), '| 场景图', await c.eval("document.querySelector('#sc0 img')?.naturalWidth"));

for (let step = 0; step < 14; step++) {
  if (!(await c.eval('VR.on'))) break;
  if (await c.eval("!!document.querySelector('#endLayer')")) break;
  const idx = await c.eval('VR.idx');
  // 等热区出现
  let hotTxt = '';
  for (let i = 0; i < 20; i++) {
    hotTxt = await c.eval("document.querySelector('#vrHot')?.innerText||''");
    if (hotTxt) break;
    if (idx === 2 && await c.eval('VR.revealed')) break;
    await wait(400);
  }
  console.log('  幕', idx, '| 热区', JSON.stringify(hotTxt), '| revealed', await c.eval('VR.revealed'), '| cap', await c.eval("document.querySelector('#vrCap')?.innerText||''"));

  if (idx === 2 && !(await c.eval('VR.revealed'))) {
    let found = false;
    outer: for (let gy = 12; gy <= 88; gy += 6) {
      for (let gx = 12; gx <= 88; gx += 6) {
        await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(390 * gx / 100), y: Math.round(844 * gy / 100) });
        await wait(80);
        if (await c.eval('VR.revealed')) { console.log('     >>> 手电筒在', gx + '%,' + gy + '% 显形'); found = true; break outer; }
      }
    }
    if (!found) console.log('     >>> 未显形');
    await shot('vr-torch');
    for (let i = 0; i < 20; i++) { await wait(300); if (await c.eval("document.querySelector('#vrHot')?.innerText")) break; }
  }

  const clicked = await c.eval("(()=>{const b=document.querySelector('#vrHot');if(!b)return 0;b.click();return 1})()");
  if (!clicked) { await wait(1200); continue; }
  await wait(3400);
  if (idx === 1) await shot('vr-corridor');
  if (idx === 3) await shot('vr-booth');
}

for (let i = 0; i < 25; i++) { await wait(1000); if (await c.eval("!!document.querySelector('#endLayer')")) break; }
const endOn = await c.eval("!!document.querySelector('#endLayer')");
console.log('结局层', endOn, '| title', await c.eval('document.title'));
if (endOn) {
  await wait(3500);
  await shot('ending');
  console.log('合同', (await c.eval("(document.querySelector('.contract')||document.querySelector('.agree')||{innerText:''}).innerText.replace(/\\s+/g,' ')" )).slice(0, 340));
  console.log('8/8 第五条', await c.eval("!!document.querySelector('.c5')"), '| 手写批注', await c.eval("!!document.querySelector('.hand')"));
  console.log('结局按钮', await c.eval("[...document.querySelectorAll('#endActs a,#endActs button,.end a,.end button')].map(b=>b.innerText.trim()).filter(Boolean).join(' / ')"));
  const con = await c.eval("(()=>{const b=document.querySelector('[data-contract]');if(!b)return 'no';b.click();return 'ok'})()");
  await wait(2000);
  console.log('保存协议', con, '| 弹窗 canvas', await c.eval("!!document.querySelector('#modal canvas')"), '| 弹窗文案', (await c.eval("document.querySelector('#modal')?.innerText.replace(/\\s+/g,' ')||''")).slice(0,90));
  await shot('contract');
  await c.eval("document.querySelector('#modal [data-x]')?.click()"); await wait(600);
  // 离场
  for (let k = 0; k < 3; k++) {
    const host = await c.eval("(()=>{const e=document.querySelector('#endLeave');if(!e)return null;return e.firstElementChild? 'span':'self'})()");
    await c.eval("(()=>{const e=document.querySelector('#endLeave');if(!e)return;(e.firstElementChild||e).click()})()");
    await wait(1600);
    console.log('  离场点击', k + 1, '| 文案', (await c.eval("document.querySelector('#endLeave')?.innerText.replace(/\\s+/g,' ')||'(已离开)'")).slice(0,40), '| endLayer', await c.eval("!!document.querySelector('#endLayer')"));
    if (!(await c.eval("!!document.querySelector('#endLayer')"))) break;
  }
  await wait(2500);
  console.log('离场后 lv', await c.eval('S.lv'), '| ended', await c.eval('S.ended'), '| hash', await c.eval('location.hash'));
}
console.log('=== RESULT ===');
console.log('4xx', bad.length ? [...new Set(bad)] : '[]');
console.log('ERR', errs.length ? [...new Set(errs)] : '[]');
process.exit(0);
