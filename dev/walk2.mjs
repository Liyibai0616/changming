import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });

const BASE = 'http://127.0.0.1:8931/index.html';
const p = launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
c.on('Runtime.consoleAPICalled', e => { if (e.type === 'error') errors.push('console: ' + e.args.map(a => a.value ?? a.description).join(' ')); });

const wait = ms => new Promise(r => setTimeout(r, ms));
async function shot(name) {
  const r = await c.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, 'base64'));
}
const lv = () => c.eval('S.lv');
const click = sel => c.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'NONE';e.click();return 'ok';})()`);

await c.goto(BASE, 1500);
await c.eval('localStorage.clear();sessionStorage.clear()');
await c.goto(BASE + '#/reset', 1500);
await c.goto(BASE, 1200);

console.log('L0 lv=', await lv());
await shot('a1-lv0-home');

// 一次点击 → acts 1
await click('[data-city]'); await wait(400); await shot('a2-city');
await click('#modal [data-x]'); await wait(300);

// 进选座（acts 2）→ 应升 lv1
await c.eval('location.hash="#/seats"'); await wait(900);
console.log('after seats lv=', await lv());
await shot('a3-seats-lv1');

// 点 17 号
await click('[data-seat="17"]'); await wait(600);
await shot('a4-seat17-modal');
console.log('modal text:', (await c.eval("document.querySelector('#modal')?.innerText||''")).slice(0,120));

// 预约流程
await click('#modal [data-book]'); await wait(500);
await shot('b1-book-q1');
for (let i = 1; i <= 4; i++) {
  await click('#modal [data-ans="0"]'); await wait(450);
}
await shot('b2-book-done');
console.log('book modal:', (await c.eval("document.querySelector('#modal')?.innerText||''")).slice(0,200));

// 填名字
await c.eval(`(()=>{const i=document.querySelector('#bkName');if(i){i.value='林深';}})()`);
await click('#bkOk'); await wait(800);
console.log('lv after book=', await lv(), 'clues=', await c.eval('S.clues.join(",")'));

// 去详情页 → lv2
await c.eval('location.hash="#/shop"'); await wait(2400);
console.log('shop lv=', await lv());
await shot('c1-shop-lv2-top');

// 滚动看须知
await c.eval('window.scrollTo(0,900)'); await wait(600);
await shot('c2-shop-rules');
await c.eval('window.scrollTo(0,1700)'); await wait(500);
await shot('c3-shop-photos');

// 展开评价
await c.eval('window.scrollTo(0,2400)'); await wait(400);
const mr = await click('#moreRev'); await wait(700);
console.log('moreRev:', mr, 'clues=', await c.eval('S.clues.join(",")'));
await shot('c4-reviews');

// 相册点击
for (let i=0;i<3;i++){ await click('#gImg'); await wait(350); }
console.log('photoClicks clues=', await c.eval('S.clues.join(",")'));
await c.eval('window.scrollTo(0,0)'); await wait(400);
await shot('c5-photo-switched');

// 强制 lv3
await c.eval('setLv(3)'); await wait(1500);
await shot('d1-lv3-shop');
console.log('lv3 lv=', await lv());
await c.eval('location.hash="#/"'); await wait(900);
await shot('d2-lv3-home-forced');
console.log('after nav hash=', await c.eval('location.hash'));

fs.writeFileSync('./errors.json', JSON.stringify(errors, null, 1));
console.log('ERRORS:', JSON.stringify(errors));
process.exit(0);