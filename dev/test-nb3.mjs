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
const L = (...a) => console.log(...a);
const txt = sel => c.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent?.replace(/\\s+/g,' ').trim().slice(0,120)||''`);

await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await c.goto(BASE, 1000);
// 直接造出“刚走完结局”的干净状态（等价于 finishEnding 的重置）
await c.eval(`localStorage.clear()`);
await c.send('Page.reload', { ignoreCache: true });
await wait(1200);
await c.eval(`S.ended=true;S.lv=0;S.start=Date.now();S.actsAt=0;S.acts=0;S.name='阿深';S.booked=false;S.seat='';save();location.hash='#/'`);
await wait(1500);

L('顶栏（应为正常）:', await txt('.brandmini b'), '|', await txt('.citybtn'));
L('首页入口:', await txt('.d2entry'));
await shot('n-20-home-after-ending');

await c.eval(`document.querySelector('.d2entry').click()`); await wait(2200);
L('进入 day2:', await c.eval('location.hash'), '| 标题:', await txt('.d2-in h1'), '| 顶栏:', await txt('.brandmini b'));
await shot('n-21-day2-clean');
await c.eval(`document.querySelector('#d2Next').click()`); await wait(2000);
await shot('n-22-day2-2');
await c.eval(`document.querySelector('#d2Next').click()`); await wait(1800);
await shot('n-23-day2-3');
await c.eval(`document.querySelector('[data-d2="off"]').click()`); await wait(3000);
L('off 结局全部行数:', await c.eval(`document.querySelectorAll('.d2-l').length`), '| 可见:', await c.eval(`Array.from(document.querySelectorAll('.d2-l')).filter(e=>+getComputedStyle(e).opacity>0.9).length`));
await shot('n-24-day2-off-done');
await c.eval(`location.hash='#/'`); await wait(1200);
L('首页入口(已选):', await txt('.d2entry'));
await shot('n-25-home-done');
await c.eval(`location.hash='#/me'`); await wait(900);
L('我的页:', await c.eval(`document.querySelector('a[href="#/day2"]')?.innerText.replace(/\\s+/g,' ')`), '|', await c.eval(`document.querySelector('a[href="#/notebook"]')?.innerText.replace(/\\s+/g,' ')`));
await shot('n-26-me-done');

L('ERR', errors.length ? errors : '[]');
process.exit(0);