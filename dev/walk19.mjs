import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8931/index.html';
const wait = ms => new Promise(r => setTimeout(r, ms));
launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
async function shot(n){const r=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(r.data,'base64'));}
const click = sel => c.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'NONE';e.click();return 'ok';})()`);
const log = (...a) => console.log(...a);

await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await c.goto(BASE, 1000);
await c.eval(`localStorage.clear()`);
await c.send('Page.reload', { ignoreCache: true });
await wait(1600);
log('== 开局 ==', await c.eval('S.lv'), await c.eval('document.title'));
await shot('z0-open');

// 真实玩家动作：在首页点两下（非链接区域）
await c.eval(`document.querySelector('.announce').click()`); await wait(700);
await c.eval(`document.querySelector('.tagrow').click()`); await wait(1200);
log('点两下后 lv', await c.eval('S.lv'), 'floatcard?', await c.eval("!!document.querySelector('.floatcard')"));
await wait(1500);
await shot('z1-lv1');

// 进店
await c.eval(`location.hash='#/shop'`); await wait(2400);
log('== 进店 ==', 'lv', await c.eval('S.lv'), 'title', await c.eval('document.title'));

// 点相册三次拿线索
for (let i = 0; i < 3; i++) { await click('#gImg'); await wait(700); }
log('相册线索', await c.eval('JSON.stringify(S.clues)'));

// 展开评价
await c.eval(`const b=document.querySelector('#moreRev'); if(b) b.click();`); await wait(1200);
log('评价线索', await c.eval('JSON.stringify(S.clues)'), 'lv', await c.eval('S.lv'));
await shot('z2-corrupt');

// 预约
await c.eval(`location.hash='#/seats'`); await wait(900);
await click('[data-seat="17"]'); await wait(600);
for (let i = 0; i < 5; i++) { await click('#modal .mbtn.primary'); await wait(450); }
log('预约', await c.eval('S.booked'), await c.eval('S.seat'));

// 进 VR
await c.eval(`location.hash='#/shop'`); await wait(900);
await click('[data-vr]'); await wait(4000);
await click('#vrEnter'); await wait(3200);
log('VR idx', await c.eval('VR.idx'));
await click('#vrHot'); await wait(3000);
await click('#vrHot'); await wait(1400);
log('VR idx', await c.eval('VR.idx'), 'hotPt', await c.eval('JSON.stringify(VR.hotPt)'));
const pt = JSON.parse(await c.eval(`JSON.stringify({x:VR.hotPt.x/100*window.innerWidth,y:VR.hotPt.y/100*window.innerHeight})`));
await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y, button: 'none', buttons: 0 });
for (let i = 0; i < 24 && !(await c.eval("!!document.querySelector('#vrHot')")); i++) await wait(400);
await shot('z3-torch');
await click('#vrHot'); await wait(2000);
await shot('z4-booth');
let ended = false;
for (let i = 0; i < 30; i++) {
  await wait(1000);
  if (await c.eval("!!document.querySelector('#shot')")) { await shot('z5-jumpscare'); }
  if (await c.eval("!!document.querySelector('#endLayer')")) { ended = true; log('结局出现于', i + 1, 's'); break; }
}
log('ending?', ended, 'title', await c.eval('document.title'));
await wait(3500);
await shot('z6-ending');
await c.eval(`(()=>{const el=document.querySelector('#endLayer'); el.scrollTop=el.scrollHeight; return 1})()`);
await wait(900);
await shot('z7-ending-bottom');
log('ERR', JSON.stringify(errors));
process.exit(0);