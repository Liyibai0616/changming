import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });
const FILE = 'file:///C:/Users/Mmai3/Documents/deepseek-harness/default-workspace/changming/index.html';
const wait = ms => new Promise(r => setTimeout(r, ms));
launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
const click = sel => c.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'NONE';e.click();return 'ok';})()`);
const txt = sel => c.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent?.replace(/\\s+/g,' ').trim().slice(0,80)||''`);

await c.goto(FILE, 1200);
await c.eval(`localStorage.clear()`);
await c.send('Page.reload', { ignoreCache: true });
await wait(1500);

// 预约流程（4 连问）
await c.eval(`location.hash='#/seats'`); await wait(800);
console.log('seat17 click:', await click('[data-seat="17"]')); await wait(600);
console.log('modal:', await txt('#modal h4'), '|', await txt('#modal p'));
await click('#modal .mbtn.primary'); await wait(400);
console.log('step2:', await txt('#modal .q'));
for (let i = 0; i < 4; i++) { await click('#modal .mbtn.primary'); await wait(500); }
console.log('after 4Q modal:', await txt('#modal h4'), '|', await txt('#modal p'));
await click('#modal .mbtn.primary'); await wait(700);
console.log('booked?', await c.eval('S.booked'), 'seat', await c.eval('S.seat'));
console.log('clues', await c.eval('JSON.stringify(S.clues)'));

// 门禁码
await c.eval(`location.hash='#/me'`); await wait(700);
console.log('ERR', JSON.stringify(errors));
process.exit(0);