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

await c.goto(BASE, 1200);
await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify({lv:3,acts:20,name:'林深',from:'',booked:true,seat:'17',chat:4,lvAt:Date.now(),actsAt:0,start:Date.now()-200000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:['seat','rule','review','photo'],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}))`);
await c.goto(BASE + '#/shop', 1200);
await c.send('Page.reload', { ignoreCache: true });
await wait(1800);
await click('[data-vr]'); await wait(4200);
await click('#vrEnter'); await wait(3600);
await click('#vrHot'); await wait(3200);
await click('#vrHot'); await wait(1500);
console.log('idx', await c.eval('VR.idx'));
await shot('j0-start');
// 用页面自己算出的热点坐标来移动鼠标
await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 412, y: 293, button: 'none', buttons: 0 });
await wait(800);
await shot('j1-aim');
await wait(1500);
console.log('revealed', await c.eval('VR.revealed'));
await shot('j2-reveal');
console.log('ERR', JSON.stringify(errors));
process.exit(0);