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
const scroll = y => c.eval(`(()=>{const e=document.querySelector('#endLayer');e.scrollTop=${y};return e.scrollHeight;})()`);

await c.goto(BASE, 1000);
await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify({lv:5,acts:20,name:'林深',from:'阿墨',booked:true,seat:'17',chat:4,lvAt:Date.now(),actsAt:0,start:Date.now()-200000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:['seat','rule','review','photo'],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}))`);
await c.goto(BASE + '#/shop', 900);
await c.send('Page.reload', { ignoreCache: true });
await wait(2500);
// lv5 直接触发结局（若未自动触发则手动）
console.log('end?', await c.eval("!!document.querySelector('#endLayer')"));
if (!(await c.eval("!!document.querySelector('#endLayer')"))) {
  await c.eval(`(()=>{showEnding();return 1})()`);
}
await wait(4000);
const h = await scroll(0);
console.log('scrollHeight', h);
await scroll(560); await wait(500); await shot('m1-end-portraits');
await scroll(1100); await wait(500); await shot('m2-end-actions');
const max = await c.eval(`(()=>{const e=document.querySelector('#endLayer');e.scrollTop=e.scrollHeight;return e.scrollTop;})()`);
await wait(600); await shot('m3-end-bottom');
// 分享
await click('[data-share]'); await wait(900);
await shot('m4-share');
console.log('share title', await c.eval("document.querySelector('#modal h4')?.textContent"));
await c.eval(`(()=>{const i=document.querySelector('#shareName');i.value='小满';i.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
await wait(400);
await shot('m5-share-typed');
console.log('prev', await c.eval("document.querySelector('#sharePrev')?.textContent"));
console.log('closers', await c.eval("document.querySelectorAll('#modal .modal-close,.modal-close').length"));
await c.eval(`(()=>{const b=document.querySelector('#modal .modal-close')||document.querySelector('.modal-close');if(b)b.click();else document.querySelector('#modalMask')?.classList.remove('on');return 1})()`);
await wait(600);
console.log('modal closed?', await c.eval("!document.querySelector('#modalMask')?.classList.contains('on')"));
// 打赏
await click('[data-tip]'); await wait(900); await shot('m6-tip');
console.log('tip title', await c.eval("document.querySelector('#modal h4')?.textContent"));
console.log('ERR', JSON.stringify(errors));
process.exit(0);