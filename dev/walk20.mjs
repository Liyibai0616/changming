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
const txt = sel => c.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent?.replace(/\\s+/g,' ').trim().slice(0,90)||''`);

await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await c.goto(BASE, 900);
await c.eval(`localStorage.clear()`);
await c.send('Page.reload', { ignoreCache: true });
await wait(1500);
await c.eval(`(()=>{S.lv=2;S.acts=5;S.actsAt=5;S.start=Date.now()-3000;save();applyLv();location.hash='#/seats';route();return 1})()`);
await wait(800);
console.log('seats page?', await txt('#view h1'));

// 点 17 号座
await click('[data-seat="17"]'); await wait(500);
console.log('modal1:', await txt('#modal h4'), '|', await txt('#modal p'));
await shot('m1-seat17');
await click('#modal [data-booknow]'); await wait(500);
console.log('Q1:', await txt('#modal .q'));
for (let i = 1; i <= 4; i++) {
  await click('#modal .mbtn.primary'); await wait(500);
  console.log('Q' + (i + 1) + ':', await txt('#modal h4'), '|', await txt('#modal .q') || await txt('#modal h4'));
}
await shot('m2-book-ok');
console.log('name input?', await c.eval("!!document.querySelector('#bkName')"));
await c.eval(`(()=>{const i=document.querySelector('#bkName'); if(i){i.value='阿深';} return 1})()`);
await click('#bkOk'); await wait(700);
console.log('S.name', await c.eval('S.name'), 'booked', await c.eval('S.booked'), 'seat', await c.eval('S.seat'));
console.log('clues', await c.eval('JSON.stringify(S.clues)'));
// 我的页
await c.eval(`location.hash='#/me'`); await wait(700);
await shot('m3-me-booked');
console.log('me head:', await txt('.mine-hd b'));
console.log('ERR', JSON.stringify(errors));
process.exit(0);