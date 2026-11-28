import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'https://liyibai0616.github.io/changming/';
const wait = ms => new Promise(r => setTimeout(r, ms));
launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
async function shot(n){const r=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUT}/live-${n}.png`,Buffer.from(r.data,'base64'));}
const click = sel => c.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'NONE';e.click();return 'ok';})()`);
const txt = sel => c.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent?.replace(/\\s+/g,' ').trim().slice(0,100)||''`);
const L = (...a) => console.log(...a);

await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await c.goto(BASE, 1000);
await c.eval(`localStorage.clear()`);
await c.send('Page.reload', { ignoreCache: true });
for (let i=0;i<30;i++){ await wait(500); const ok = await c.eval('typeof S'); if (ok==='object') break; }
L('=== 1. 冷启动 ===', 'lv', await c.eval('S.lv'), '|', await c.eval('document.title'));
await shot('f-01-home');

// 点两下 -> lv1
await c.eval(`document.querySelector('.announce').click()`); await wait(600);
await c.eval(`document.querySelector('.tagrow').click()`); await wait(1400);
L('=== 2. 点两下 ===', 'lv', await c.eval('S.lv'), '浮动卡', await c.eval("!!document.querySelector('.floatcard')"));
await shot('f-02-lv1');

// 进店 -> lv2
await c.eval(`location.hash='#/shop'`); await wait(2600);
L('=== 3. 进店 ===', 'lv', await c.eval('S.lv'), '| 标题:', (await txt('.detail-body h1')));
await shot('f-03-shop-lv2');

// 相册连点
for (let i = 0; i < 3; i++) { await click('#gImg'); await wait(600); }
L('相册后线索', await c.eval('JSON.stringify(S.clues)'));
await shot('f-04-photo-ghost');

// 评价展开
await c.eval(`document.querySelector('#moreRev')?.click()`); await wait(1200);
L('=== 4. 线索够了 ===', 'lv', await c.eval('S.lv'), 'clues', await c.eval('JSON.stringify(S.clues)'));
await shot('f-05-corrupt');

// 预约
await c.eval(`location.hash='#/seats'`); await wait(900);
await click('[data-seat="17"]'); await wait(500);
await click('#modal [data-booknow]'); await wait(600);
for (let i = 0; i < 4; i++) { await click('#modal .mbtn.primary'); await wait(500); }
L('预约弹窗:', await txt('#modal h4'));
await shot('f-06-booked');
await c.eval(`(()=>{const i=document.querySelector('#bkName'); if(i) i.value='阿深'; return 1})()`);
await click('#bkOk'); await wait(800);
L('已预约', await c.eval('S.booked'), '场地', await c.eval('S.seat'), '名字', await c.eval('S.name'));

// 我的页
await c.eval(`location.hash='#/me'`); await wait(800);
L('我的页:', await txt('.mine-hd .info b'));
await shot('f-07-me');

// VR
await c.eval(`location.hash='#/shop'`); await wait(900);
await click('[data-vr]'); await wait(4000);
await shot('f-08-vr-loading');
await click('#vrEnter'); await wait(3200);
await shot('f-09-vr-street');
await click('#vrHot'); await wait(3200);
await shot('f-10-vr-corridor');
await click('#vrHot'); await wait(1600);
const pt = JSON.parse(await c.eval(`JSON.stringify({x:VR.hotPt.x/100*window.innerWidth,y:VR.hotPt.y/100*window.innerHeight})`));
await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y, button: 'none', buttons: 0 });
for (let i = 0; i < 24 && !(await c.eval('VR.revealed')); i++) await wait(400);
await wait(2600);
L('手电筒显形', await c.eval('VR.revealed'));
await shot('f-11-vr-torch');
await click('#vrHot'); await wait(2200);
await shot('f-12-vr-booth');
let ended = false;
for (let i = 0; i < 32; i++) {
  await wait(1000);
  if (await c.eval("!!document.querySelector('#shot')")) await shot('f-13-jumpscare');
  if (await c.eval("!!document.querySelector('#endLayer')")) { ended = true; L('结局出现', i + 1, 's'); break; }
}
L('=== 5. 结局 ===', ended, '|', await c.eval('document.title'));
await wait(4000);
L('乙方:', await txt('.contract .row:nth-child(2) span'));
await shot('f-14-ending');

// 分享
await c.eval(`document.querySelector('[data-share]').click()`); await wait(900);
L('分享标题:', await txt('#modal h4'));
await shot('f-15-share');
await c.eval(`document.querySelector('#modal .x')?.click()`); await wait(500);

// 打赏
await c.eval(`document.querySelector('[data-tip]').click()`); await wait(900);
L('打赏标题:', await txt('#modal h4'));
await shot('f-16-tip');
await c.eval(`document.querySelector('#modal .x')?.click()`); await wait(500);

// 离场
await c.eval(`(()=>{const el=document.querySelector('#endLayer'); el.scrollTop=el.scrollHeight; return 1})()`);
await wait(600);
await c.eval(`document.querySelector('#endLeave').firstElementChild.click()`); await wait(900);
L('离场1:', await txt('#endLeave'));
await c.eval(`document.querySelector('#endLeave').firstElementChild.click()`); await wait(3600);
L('=== 6. 离场后 ===', 'endLayer', await c.eval("!!document.querySelector('#endLayer')"), 'lv', await c.eval('S.lv'), 'ended', await c.eval('S.ended'), 'hash', await c.eval('location.hash'));
await shot('f-17-after-leave');
L('ERR', JSON.stringify(errors));
process.exit(0);