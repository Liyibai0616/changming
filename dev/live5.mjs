import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
const BASE = 'https://liyibai0616.github.io/changming/';
const wait = ms => new Promise(r => setTimeout(r, ms));
launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
const net404 = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
c.on('Network.responseReceived', e => { if (e.response.status >= 400) net404.push(e.response.status + ' ' + e.response.url); });
await c.send('Network.enable');
async function shot(n){const r=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(r.data,'base64'));}
const L=(...a)=>console.log(...a);

await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await c.goto(BASE, 4000);
await wait(2000);
await c.eval(`localStorage.clear()`);
await c.send('Page.reload', { ignoreCache: true });
/* 等首屏真的渲染出来（线上首访要拉 2.4MB 图，慢） */
for (let i = 0; i < 40; i++) {
  await wait(500);
  if (await c.eval(`!!document.querySelector('.announce')`)) break;
}
await wait(800);
L('首页 title:', await c.eval('document.title'), '| view:', await c.eval(`document.querySelector('#view').innerHTML.length`));
L('notebook.js 已加载:', await c.eval(`typeof viewNotebook === 'function'`), '| day2.js:', await c.eval(`typeof viewDay2 === 'function'`));

// 走到 lv2
await c.eval(`document.querySelector('.announce').click()`); await wait(500);
await c.eval(`document.querySelector('.tagrow').click()`); await wait(1200);
await c.eval(`location.hash='#/shop'`); await wait(2600);
L('lv:', await c.eval('S.lv'), '| 标题:', await c.eval(`document.querySelector('.detail-body h1').textContent`));

// 笔记本
await c.eval(`location.hash='#/seats'`); await wait(900);
await shot('live-nb-01');
await c.eval(`document.querySelector('a[href="#/notebook"]').click()`); await wait(1500);
L('笔记本:', await c.eval(`document.querySelector('.nbhead b').textContent`), '| 封面图:', await c.eval(`document.querySelector('.nbcover img').naturalWidth`));
await shot('live-nb-02');
for (let i=0;i<9;i++){ await c.eval(`document.querySelector('#nbNext').click()`); await wait(260); }
await wait(800);
L('第10页:', await c.eval(`document.querySelector('.nb-d').textContent`), '| clues:', await c.eval('JSON.stringify(S.clues)'));
await shot('live-nb-03');

// 第二天
await c.eval(`S.ended=true;S.lv=0;save();location.hash='#/'`); await wait(1400);
L('首页入口:', await c.eval(`document.querySelector('.d2entry')?.innerText.replace(/\\s+/g,' ')`));
await shot('live-d2-01');
await c.eval(`document.querySelector('.d2entry').click()`); await wait(2200);
L('day2:', await c.eval(`document.querySelector('.d2-in h1')?.textContent`), '| 图:', await c.eval(`document.querySelector('.d2-cover img').naturalWidth`));
await shot('live-d2-02');
await c.eval(`document.querySelector('#d2Next').click()`); await wait(1600);
await c.eval(`document.querySelector('#d2Next').click()`); await wait(1600);
await shot('live-d2-03');
await c.eval(`document.querySelector('[data-d2="on"]').click()`); await wait(2600);
L('结局:', await c.eval(`document.querySelector('.d2-in h1')?.textContent`), '| choice', await c.eval('S.day2Choice'));
await shot('live-d2-04');
L('scrollWidth', await c.eval('document.documentElement.scrollWidth'));
L('4xx:', net404.length ? net404 : '[]');
L('ERR', errors.length ? errors : '[]');
process.exit(0);