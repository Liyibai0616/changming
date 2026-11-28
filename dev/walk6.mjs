import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8931/index.html';
const p = launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
const wait = ms => new Promise(r => setTimeout(r, ms));
async function shot(n){const r=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(r.data,'base64'));}
const click = sel => c.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'NONE';e.click();return 'ok';})()`);

await c.goto(BASE, 1000);
await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify({lv:3,acts:20,name:'林深',from:'阿墨',booked:true,seat:'17',chat:4,lvAt:Date.now(),actsAt:0,start:Date.now()-200000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:['seat','rule','review','photo'],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}))`);
await c.goto(BASE + '#/shop', 1000);
await c.send('Page.reload', { ignoreCache: true });
await wait(1800);
await click('[data-vr]'); await wait(4200);
await click('#vrEnter'); await wait(3400);
await click('#vrHot'); await wait(3200);      // street -> corridor
await click('#vrHot'); await wait(1500);      // corridor -> hall
// 手电筒：用页面自己算出的热点坐标来移动鼠标
const pt = await c.eval(`JSON.stringify({x:VR.hotPt.x/100*window.innerWidth,y:VR.hotPt.y/100*window.innerHeight})`);
const { x: hx, y: hy } = JSON.parse(pt);
console.log('hotPt', pt);
await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: hx, y: hy, button: 'none', buttons: 0 });
await wait(3400);
console.log('revealed', await c.eval('VR.revealed'), 'hot?', await c.eval("!!document.querySelector('#vrHot')"));
await shot('k1-hall');
if ((await c.eval("!!document.querySelector('#vrHot')"))) { await click('#vrHot'); await wait(2600); }
console.log('idx', await c.eval('VR.idx'));
await shot('k2-booth');
// 等终幕：4.6s 后 finalScene，6 次闪灯 + 2.6s 死寂 + 跳吓
await wait(9000);
console.log('shot?', await c.eval("!!document.querySelector('.vr-shot')"));
await shot('k3-jumpscare');
await wait(5000);
console.log('end?', await c.eval("!!document.querySelector('#endLayer')"));
await shot('k4-ending');
await wait(4000);
await shot('k5-ending-full');
console.log('acts on?', await c.eval("document.querySelector('#endActs')?.className"));
console.log('title', await c.eval('document.title'));
console.log('ERR', JSON.stringify(errors));
process.exit(0);