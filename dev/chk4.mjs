import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
async function shot(n){const r=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(r.data,'base64'));}
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await c.goto('http://127.0.0.1:8931/index.html', 1200);
await c.eval(`localStorage.setItem('changming_seat_v1', JSON.stringify({lv:3, acts:5, name:'阿深', from:'', booked:true, seat:17, chat:2, lvAt:Date.now(), actsAt:0, start:Date.now(), ended:false, seenPack:1, tip:0, forced:0, dialogs:0, clues:['seat','rule','photo'], otherViews:0, cctvSeen:0, agentNudged:0, muted:1}))`);
await c.send('Page.reload', { ignoreCache: true });
await wait(1800);
for (const [h, n] of [['#/seats','g-seats'], ['#/cctv','g-cctv'], ['#/rules','g-rules']]) {
  await c.eval(`location.hash='${h}'`); await wait(1400);
  await shot(n);
}
await c.eval(`location.hash='#/chat'`); await wait(1600);
await shot('g-chat');
console.log('ERR', errors);
process.exit(0);