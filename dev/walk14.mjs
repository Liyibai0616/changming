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

await c.goto(BASE, 800);
await c.eval(`localStorage.clear()`);
await c.send('Page.reload', { ignoreCache: true });
await wait(1600);
// 间隔点击两次
await c.eval(`document.body.click()`); await wait(600);
await c.eval(`document.body.click()`); await wait(1200);
console.log('acts', await c.eval('S.acts'), 'lv', await c.eval('S.lv'));
await shot('q0-lv1');

// 走 forceVR 全流程
await c.eval(`(()=>{S.lv=3;save();applyLv();route();return 1})()`);
await wait(1200);
await c.eval(`(()=>{forceVR();return 1})()`);
await wait(1500);
await shot('q1-countdown');
console.log('countdown modal:', await c.eval("document.querySelector('#modal h4')?.textContent"));
await wait(6000);
console.log('vr open?', await c.eval("!!document.querySelector('#vr .vr-load')"), await c.eval("document.querySelector('#vr')?.innerHTML.slice(0,80)"));
await shot('q2-vrload');
console.log('ERR', JSON.stringify(errors));
process.exit(0);