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

const S5 = `{lv:5,acts:20,name:'林深',from:'阿墨',booked:true,seat:'17',chat:4,lvAt:Date.now(),actsAt:0,start:Date.now()-200000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:[],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}`;

for (const [w,h,tag] of [[390,844,'e390'],[1440,900,'e1440']]) {
  await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w<500 });
  await c.goto(BASE, 800);
  await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify(${S5}))`);
  await c.send('Page.reload', { ignoreCache: true });
  await wait(2000);
  if (!(await c.eval("!!document.querySelector('#endLayer')"))) await c.eval(`(()=>{showEnding();return 1})()`);
  await wait(5000);
  const m = await c.eval(`(()=>{const el=document.querySelector('#endLayer');return {h:el.scrollHeight, w:el.scrollWidth, cw:el.clientWidth, overflowY:getComputedStyle(el).overflowY}})()`);
  console.log(tag, JSON.stringify(m));
  await shot(tag+'-top');
  await c.eval(`(()=>{const el=document.querySelector('#endLayer');el.scrollTop=el.scrollHeight;return 1})()`);
  await wait(600);
  await shot(tag+'-bottom');
}
console.log('ERR', JSON.stringify(errors));
process.exit(0);