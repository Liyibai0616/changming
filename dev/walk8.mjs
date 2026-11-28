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

// --- 1) 三次挣扎离场 ---
await c.goto(BASE + '?from=%E9%98%BF%E5%A2%A8', 1000);
await c.eval(`localStorage.removeItem('changming_seat_v1')`);
await c.goto(BASE + '?from=%E9%98%BF%E5%A2%A8', 1500);
console.log('from ok?', await c.eval('S.from'), 'name', await c.eval('S.name'));
await shot('n1-home-from');
await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify({lv:5,acts:20,name:'林深',from:'阿墨',booked:true,seat:'17',chat:4,lvAt:Date.now(),actsAt:0,start:Date.now()-200000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:[],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}))`);
await c.send('Page.reload', { ignoreCache: true });
await wait(2200);
if (!(await c.eval("!!document.querySelector('#endLayer')"))) await c.eval(`(()=>{showEnding();return 1})()`);
await wait(4200);
const lv = await c.eval("document.querySelector('#endLeave')?.textContent.trim()");
console.log('leave1:', JSON.stringify(lv));
await c.eval(`(()=>{document.querySelector('#endLeave span')?.click();return 1})()`);
await wait(900);
console.log('leave2:', JSON.stringify(await c.eval("document.querySelector('#endLeave')?.textContent.trim()")));
await c.eval(`(()=>{document.querySelector('#endLeave span')?.click();return 1})()`);
await wait(1200);
await shot('n2-fading');
await wait(3200);
console.log('end gone?', await c.eval("!document.querySelector('#endLayer')"));
console.log('hash', await c.eval('location.hash'), 'lv', await c.eval('S.lv'), 'ended', await c.eval('S.ended'));
await shot('n3-back-home');
await wait(1200);
await shot('n4-home-toast');
console.log('toast', JSON.stringify(await c.eval("document.querySelector('.toast')?.textContent")));
console.log('ERR', JSON.stringify(errors));
process.exit(0);