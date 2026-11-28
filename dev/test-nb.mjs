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
const txt = sel => c.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent?.replace(/\\s+/g,' ').trim().slice(0,120)||''`);
const L = (...a) => console.log(...a);

await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await c.goto(BASE, 1000);
await c.eval(`localStorage.clear()`);
await c.send('Page.reload', { ignoreCache: true });
await wait(1500);

L('=== A. 笔记本入口 ===');
await c.eval(`location.hash='#/seats'`); await wait(900);
L('选座卡片入口:', await txt('a[href="#/notebook"]'));
await shot('n-01-seats-entry');

await click('[data-seat="17"]'); await wait(600);
L('17 弹窗含笔记本链接:', await c.eval(`!!document.querySelector('#modal [data-nb]')`));
await shot('n-02-modal');
await click('#modal [data-nb]'); await wait(1200);
L('跳转后 hash:', await c.eval('location.hash'), '| 标题:', await txt('.nbhead b'), '| 页码:', await txt('.nbbar + .nbnav .pg'));
L('第1页日期:', await txt('.nb-d'));
await shot('n-03-page1');

for (let i = 0; i < 9; i++) { await click('#nbNext'); await wait(320); }
await wait(900);
L('第10页:', await txt('.nb-d'), '| 换字迹:', await c.eval(`document.querySelector('.nb-t')?.classList.contains('other')`));
L('线索:', await c.eval('JSON.stringify(S.clues)'), '| S.notebook:', await c.eval('S.notebook'));
await shot('n-04-page10');
await c.eval(`S.lv=0;S.acts=0;save();location.hash='#/'`); await wait(700);

L('=== B. 我的页入口 ===');
await c.eval(`location.hash='#/me'`); await wait(800);
L('我的页笔记本行:', await c.eval(`document.querySelector('a[href="#/notebook"]')?.innerText.replace(/\\s+/g,' ')`));
L('第二天行(未结局应为空):', await c.eval(`!!document.querySelector('a[href="#/day2"]')`));
await shot('n-05-me');

L('=== C. 直接开 #/day2（未结局应被挡回） ===');
await c.eval(`S.ended=false;save();location.hash='#/day2'`); await wait(900);
L('未结局访问 day2 → hash:', await c.eval('location.hash'), '| 标题:', await txt('.hero h1'));
await shot('n-06-day2-blocked');

await c.eval(`S.ended=true;save();location.hash='#/day2'`); await wait(900);
L('day2 可直达:', await c.eval('location.hash'), '| 首屏:', await txt('.d2-in h1'));
await shot('n-06-day2-cold');
await click('#d2Next'); await wait(900);
L('第二屏:', await txt('.d2-in h1'));
await shot('n-07-day2-2');
await click('#d2Next'); await wait(900);
L('第三屏:', await txt('.d2-in h1'), '| 选择项:', await c.eval(`document.querySelectorAll('[data-d2]').length`));
await shot('n-08-day2-3');
await click('[data-d2="on"]'); await wait(1000);
L('选“亮着”:', await txt('.d2-in h1'), '| S.day2', await c.eval('S.day2'), '| choice', await c.eval('S.day2Choice'));
await shot('n-09-day2-on');
await click('#d2Again'); await wait(800);
L('再看一遍后 stage:', await txt('.d2-in h1'), '| S.day2', await c.eval('S.day2'));

L('=== D. 结局后首页入口 ===');
await c.eval(`S.ended=true;S.lv=0;S.day2=false;S.day2Choice='';save()`);
await c.eval(`location.hash='#/'`); await wait(900);
L('首页入口卡:', await c.eval(`document.querySelector('.d2entry')?.innerText.replace(/\\s+/g,' ')`));
await shot('n-10-home-entry');
await c.eval(`location.hash='#/me'`); await wait(700);
L('我的页第二天行:', await c.eval(`document.querySelector('a[href="#/day2"]')?.innerText.replace(/\\s+/g,' ')`));
await shot('n-11-me-after');

L('=== E. 与主线回归：lv2 异化仍正常 ===');
await c.eval(`S.ended=false;S.lv=0;S.clues=[];save();location.hash='#/'`); await wait(600);
await c.eval(`location.hash='#/shop'`); await wait(2600);
L('lv:', await c.eval('S.lv'), '| 标题:', await txt('.detail-body h1'));

L('ERR', errors.length ? errors : '[]');
process.exit(0);