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
const click = sel => c.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'MISS';e.click();return 'OK'})()`);
const txt = sel => c.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent?.trim()||''`);

// 全新开局
await c.goto(BASE, 800);
await c.eval(`localStorage.clear()`);
await c.send('Page.reload', { ignoreCache: true });
await wait(1800);
console.log('lv0 title:', await c.eval('document.title'));
console.log('lv0 hash:', await c.eval('location.hash'), 'lv:', await c.eval('S.lv'));
await shot('p0-cold-open');

// 点两下 => lv1
await c.eval(`(()=>{document.body.click();document.body.click();return 1})()`);
await wait(1600);
console.log('after 2 acts lv:', await c.eval('S.lv'));

// 进店铺页 => lv2
await c.eval(`location.hash='#/shop'`);
await wait(3200);
console.log('shop lv:', await c.eval('S.lv'));
await shot('p1-shop-lv2');

// 收集线索 -> lv3
await c.eval(`(()=>{addClue('photo');addClue('review');return 1})()`);
await wait(2000);
console.log('lv3?', await c.eval('S.lv'), 'hash', await c.eval('location.hash'));
await shot('p2-corrupted');

// 强制进 VR
await c.eval(`(()=>{forceVR();return 1})()`);
await wait(2000);
console.log('vr loading:', await c.eval("!!document.querySelector('#vrLoading')"));
await shot('p3-vr-loading');

console.log('ERR', JSON.stringify(errors));
process.exit(0);