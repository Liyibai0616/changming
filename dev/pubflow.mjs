import { launch, CDP } from './cdp.mjs';
import fs from 'node:fs';
const wait = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'http://127.0.0.1:8951/changming/';
const errs = [], bad = [];

launch({ width: 1440, height: 900 });
const c = await CDP.connect();
c.on('Runtime.exceptionThrown', e => errs.push((e.exceptionDetails?.exception?.description || e.exceptionDetails?.text || '').split('\n')[0]));
c.on('Network.responseReceived', e => { if (e.response.status >= 400 && !e.response.url.includes('favicon')) bad.push(e.response.status + ' ' + e.response.url.replace(BASE, '')); });
await c.send('Network.enable');
await c.send('Runtime.enable');
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

const ready = async () => { for (let i = 0; i < 45; i++) { await wait(300); if (await c.eval("!!document.querySelector('.announce')")) return true; } return false; };

// ---------- 1. 主线：lv0 -> lv1 -> lv2 -> 预约 17 号 ----------
await c.goto(BASE, 2000); await ready();
await c.eval('localStorage.clear()');
await c.goto(BASE, 2000); await ready();
console.log('1) 初始 lv', await c.eval('S.lv'), '| title', await c.eval('document.title'));

await c.eval("document.querySelector('.announce').click()"); await wait(400);
await c.eval("document.querySelectorAll('.tagrow .tag')[0]?.click()"); await wait(900);
console.log('   lv after 2 clicks', await c.eval('S.lv'));

await c.eval("location.hash='#/shop'"); await wait(2600);
console.log('2) lv2?', await c.eval('S.lv'), '| 标题', await c.eval("document.querySelector('.ttl')?.innerText||document.title"));

// 相册线索
await c.eval("for(let i=0;i<3;i++) document.querySelector('#gImg').click()"); await wait(900);
console.log('   线索', await c.eval('JSON.stringify(S.clues)'));

// 预约 17 号
await c.eval("location.hash='#/seats'"); await wait(900);
await c.eval("document.querySelector('[data-seat=\"17\"]').click()"); await wait(700);
console.log('   17 号弹窗按钮', await c.eval("document.querySelector('#modal').innerText.replace(/\\s+/g,' ').slice(0,80)"));
await c.eval("document.querySelector('#modal [data-booknow]').click()"); await wait(700);
for (let i = 0; i < 4; i++) {
  const ok = await c.eval("(()=>{const b=document.querySelector('#modal .opt, #modal .opt-yes, #modal [data-q]');if(!b)return 0;b.click();return 1})()");
  await wait(450);
  if (!ok) break;
}
// 姓名
await c.eval("(()=>{const i=document.querySelector('#modal input');if(i){i.value='阿深';i.dispatchEvent(new Event('input',{bubbles:true}));}})()");
await wait(200);
await c.eval("(()=>{const b=[...document.querySelectorAll('#modal button')].find(x=>/确认|预约|就坐|完成|提交/.test(x.innerText));if(b)b.click();})()");
await wait(1500);
console.log('3) 预约结果 booked', await c.eval('S.booked'), '| seat', await c.eval('S.seat'), '| name', await c.eval('JSON.stringify(S.name)'), '| lv', await c.eval('S.lv'));

// ---------- 2. 笔记本支线 ----------
await c.eval("document.querySelector('#modal [data-x]')?.click()"); await wait(400);
await c.eval("location.hash='#/notebook'"); await wait(1200);
console.log('4) 笔记本', await c.eval("document.querySelector('.nbhead b')?.innerText"), '| 封面', await c.eval("document.querySelector('.nbcover img')?.naturalWidth"));
for (let i = 0; i < 9; i++) { await c.eval("document.querySelector('#nbNext').click()"); await wait(260); }
await wait(900);
console.log('   第10页', await c.eval("document.querySelector('.nb-d')?.innerText"), '| 页码', await c.eval("document.querySelector('.nbbar')?.innerText.replace(/\\s+/g,'')"), '| clues', await c.eval('JSON.stringify(S.clues)'));

// ---------- 3. 异化阶段 ----------
await c.eval("location.hash='#/shop'"); await wait(1600);
console.log('5) lv3?', await c.eval('S.lv'), '| body.bad', await c.eval("document.body.classList.contains('bad')"));
const routes = ['#/seats', '#/cctv', '#/me', '#/rules', '#/chat'];
for (const r of routes) {
  await c.eval(`location.hash='${r}'`); await wait(600);
  console.log('   ', r.padEnd(9), '=>', await c.eval('location.hash'), '| len', await c.eval("document.querySelector('#view').innerHTML.length"));
}

// ---------- 4. VR 全流程 ----------
await c.eval("location.hash='#/shop'"); await wait(800);
await c.eval("document.querySelector('[data-booknow]')||document.querySelector('.dock .btn')?.click()");
await wait(500);
let entered = false;
for (let i = 0; i < 6; i++) {
  const hot = await c.eval("(()=>{const b=document.querySelector('#vr .hot, #vr [data-hot], #vr .vr-hot');if(!b)return null;b.click();return b.innerText})()");
  if (hot) console.log('   VR 热区:', String(hot).replace(/\s+/g, ' ').slice(0, 24));
  await wait(2600);
  if (await c.eval('typeof VR!=="undefined" && VR.on')) entered = true;
  if (await c.eval("!!document.querySelector('#endLayer')")) break;
}
console.log('6) 进入 VR', entered, '| 已到结局层', await c.eval("!!document.querySelector('#endLayer')"));

// 手电筒
if (entered && !(await c.eval("!!document.querySelector('#endLayer')"))) {
  const pt = await c.eval("JSON.stringify(VR.hotPt||null)");
  if (pt && pt !== 'null') {
    const p = JSON.parse(pt);
    await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(390 * p.x / 100), y: Math.round(844 * p.y / 100) });
    for (let i = 0; i < 30; i++) { await wait(150); if (await c.eval('VR.revealed')) break; }
    console.log('   手电筒显形', await c.eval('VR.revealed'), '| 目标点', pt);
  }
  for (let i = 0; i < 6; i++) {
    await c.eval("(()=>{const b=document.querySelector('#vr .hot, #vr [data-hot]');if(b)b.click()})()");
    await wait(2600);
    if (await c.eval("!!document.querySelector('#endLayer')")) break;
  }
}

// ---------- 5. 结局 ----------
for (let i = 0; i < 12; i++) { await wait(1000); if (await c.eval("!!document.querySelector('#endLayer')")) break; }
const endOn = await c.eval("!!document.querySelector('#endLayer')");
console.log('7) 结局层', endOn, '| title', await c.eval('document.title'));
if (endOn) {
  console.log('   合同片段', (await c.eval("document.querySelector('.contract')?.innerText.replace(/\\s+/g,' ').slice(0,200)")));
  console.log('   8/8 第五条', await c.eval("!!document.querySelector('.c5')"), '| 手写批注', await c.eval("!!document.querySelector('.hand')"));
  console.log('   第4个入口（保存协议）', await c.eval("[...document.querySelectorAll('#endActs *, .end-acts *')].some(e=>/协议|保存/.test(e.innerText||''))"));
}

console.log('=== RESULT ===');
console.log('4xx/failed', bad.length ? [...new Set(bad)] : '[]');
console.log('ERR', errs.length ? [...new Set(errs)] : '[]');
process.exit(0);