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

await c.goto(BASE, 900);
await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify({lv:3,acts:20,name:'林深',from:'阿墨',booked:true,seat:'17',chat:4,lvAt:Date.now(),actsAt:0,start:Date.now()-200000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:['seat','rule','review','photo'],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}))`);
await c.send('Page.reload', { ignoreCache: true });
await wait(2000);
await click('[data-vr]'); await wait(4200);
await click('#vrEnter'); await wait(3400);
await click('#vrHot'); await wait(3200);
await click('#vrHot'); await wait(1500);
const pt = JSON.parse(await c.eval(`JSON.stringify({x:VR.hotPt.x/100*window.innerWidth,y:VR.hotPt.y/100*window.innerHeight})`));
await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y, button: 'none', buttons: 0 });
for (let i = 0; i < 20 && !(await c.eval('VR.revealed')); i++) await wait(500);
for (let i = 0; i < 20 && !(await c.eval("!!document.querySelector('#vrHot')")); i++) await wait(500);
console.log('revealed', await c.eval('VR.revealed'), 'hot?', await c.eval("!!document.querySelector('#vrHot')"));
await shot('t1-hall-revealed');
await click('#vrHot'); await wait(2500);
console.log('idx', await c.eval('VR.idx'), 'locked', await c.eval('VR.locked'));
await shot('t2-booth');
// 逐秒观察直到结局
for (let i = 0; i < 26; i++) {
  await wait(1000);
  const st = await c.eval(`JSON.stringify({shot:!!document.querySelector('#shot'), end:!!document.querySelector('#endLayer'), vr:VR.on})`);
  if (i % 2 === 0) console.log(i + 1 + 's', st);
  const s = JSON.parse(st);
  if (s.shot) { await shot('t3-jumpscare'); }
  if (s.end) { console.log('ENDING at', i + 1, 's'); break; }
}
await wait(4000);
console.log('end?', await c.eval("!!document.querySelector('#endLayer')"), 'title', await c.eval('document.title'));
await shot('t4-ending');
console.log('ERR', JSON.stringify(errors));
process.exit(0);