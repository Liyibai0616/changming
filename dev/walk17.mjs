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
const S = lv => `{lv:${lv},acts:20,name:'林深',from:'阿墨',booked:true,seat:'17',chat:0,lvAt:Date.now(),actsAt:20,start:Date.now()-3000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:[],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}`;
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

for (const [lv, hash, tag] of [[2,'#/seats','g1-seats'],[3,'#/seats','g2-seats-lv3'],[2,'#/cctv','g3-cctv'],[3,'#/cctv','g4-cctv-lv3'],[2,'#/me','g5-me'],[2,'#/chat','g6-chat'],[2,'#/rules','g7-rules']]) {
  await c.goto(BASE, 700);
  await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify(${S(lv)}))`);
  await c.send('Page.reload', { ignoreCache: true });
  await wait(1300);
  await c.eval(`location.replace(${JSON.stringify(hash)})`);
  await wait(1000);
  const st = await c.eval(`JSON.stringify({h:location.hash, lv:S.lv, head:(document.querySelector('#view h1')||{}).textContent, len:document.querySelector('#view').innerHTML.length})`);
  console.log(tag, st);
  await shot(tag);
}
console.log('ERR', JSON.stringify(errors));
process.exit(0);