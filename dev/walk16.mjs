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

const S = lv => `{lv:${lv},acts:20,name:'林深',from:'阿墨',booked:true,seat:'17',chat:4,lvAt:Date.now(),actsAt:0,start:Date.now()-3000,ended:false,seenPack:false,tip:false,forced:false,dialogs:0,clues:['seat','rule','review','photo'],otherViews:0,cctvSeen:2,agentNudged:false,muted:true}`;

// 移动端 390 全页面巡检
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
for (const [lv, hash, tag] of [[0,'#/','f1-home'],[1,'#/','f2-home-lv1'],[2,'#/shop','f3-shop'],[2,'#/seats','f4-seats'],[3,'#/cctv','f5-cctv'],[3,'#/me','f6-me'],[2,'#/chat','f7-chat'],[2,'#/rules','f8-rules']]) {
  await c.goto(BASE, 800);
  await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify(${S(lv)}))`);
  await c.send('Page.reload', { ignoreCache: true });
  await wait(1400);
  await c.eval(`location.hash=${JSON.stringify(hash)}`);
  await wait(900);
  await shot(tag);
}
console.log('ERR', JSON.stringify(errors));
process.exit(0);