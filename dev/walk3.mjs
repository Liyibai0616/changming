import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });

const BASE = 'http://127.0.0.1:8931/index.html';
const p = launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
c.on('Runtime.consoleAPICalled', e => { if (e.type === 'error') errors.push('console: ' + e.args.map(a => a.value ?? a.description).join(' ')); });

const wait = ms => new Promise(r => setTimeout(r, ms));
async function shot(name) {
  const r = await c.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, 'base64'));
}
const click = sel => c.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'NONE';e.click();return 'ok';})()`);

await c.goto(BASE, 1400);
await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify({lv:3,acts:20,name:'林深',from:'',booked:true,seat:'17',chat:4,lvAt:Date.now(),actsAt:0,start:Date.now()-200000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:['seat','rule','review','photo'],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}))`);
await c.goto(BASE + '#/shop', 1500);
await c.send('Page.reload', { ignoreCache: true });
await wait(2000);
await shot('e1-lv3-shop');
console.log('lv=', await c.eval('S.lv'));

// 滚动查看寻人启事
await c.eval('window.scrollTo(0,3000)'); await wait(600);
await shot('e2-missing');
await c.eval('window.scrollTo(0,0)'); await wait(300);

// 进入 VR
await click('[data-vr]'); await wait(1200);
await shot('f1-vr-loading');
await wait(3200);
await shot('f2-vr-99');
console.log('vr enter on?', await c.eval("document.querySelector('#vrEnter')?.classList.contains('on')"));

const ent = await click('#vrEnter'); await wait(1400);
console.log('enter click:', ent);
await shot('f3-vr-scene0');

// 场景0 → 热区
await wait(3600);
await shot('f4-vr-scene0-hot');
console.log('hot0:', await c.eval("document.querySelector('#vrHot')?.textContent||'none'"));
await click('#vrHot'); await wait(1600);
await shot('f5-vr-scene1');
console.log('cap1:', await c.eval("document.querySelector('#vrCap')?.textContent||''"));

await wait(3200);
await click('#vrHot'); await wait(1600);
await shot('f6-vr-scene2-torch');
console.log('torch?', await c.eval("!!document.querySelector('#vrTorch')"));

// 移动手电筒到热点 (78%,40%)
const W = 430, H = 900;
await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: W * 0.78, y: H * 0.40 });
await wait(1800);
await shot('f7-vr-torch-reveal');
console.log('revealed:', await c.eval('VR.revealed'), 'hold:', await c.eval('VR.torchHold'));

fs.writeFileSync('./errors.json', JSON.stringify(errors, null, 1));
console.log('ERRORS:', JSON.stringify(errors));
process.exit(0);