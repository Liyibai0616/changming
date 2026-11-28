import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8931/index.html';
const p = launch({ width: 430, height: 900 });
const c = await CDP.connect();
const wait = ms => new Promise(r => setTimeout(r, ms));
async function shot(n){const r=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(r.data,'base64'));}

await c.goto(BASE, 1200);
await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify({lv:3,acts:20,name:'林深',from:'',booked:true,seat:'17',chat:4,lvAt:Date.now(),actsAt:0,start:Date.now()-200000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:['seat','rule','review','photo'],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}))`);
await c.goto(BASE + '#/shop', 1200);
await c.send('Page.reload', { ignoreCache: true });
await wait(1800);
await c.eval(`(()=>{document.querySelector('[data-vr]').click();return 1})()`); await wait(4200);
await c.eval(`(()=>{document.querySelector('#vrEnter').click();return 1})()`); await wait(3800);
await c.eval(`(()=>{document.querySelector('#vrHot').click();return 1})()`); await wait(3400);
await c.eval(`(()=>{document.querySelector('#vrHot').click();return 1})()`); await wait(1600);
// 关掉遮罩，看清原图位置
await c.eval(`(()=>{document.querySelector('#vrTorch').style.display='none';document.querySelector('#vr .vr-vig').style.display='none';document.querySelector('#vrCap').style.display='none';return 1})()`);
await wait(300);
await shot('calib');
console.log('vw', await c.eval('window.innerWidth'), 'vh', await c.eval('window.innerHeight'), 'dpr', await c.eval('window.devicePixelRatio'));
console.log('img rect', await c.eval(`JSON.stringify(document.querySelector('#vr .vr-scene img').getBoundingClientRect())`));
console.log('objpos', await c.eval(`document.querySelector('#vr .vr-scene img').style.objectPosition`));
process.exit(0);