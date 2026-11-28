import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });

const BASE = 'http://127.0.0.1:8931/index.html';
const p = launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
c.on('Runtime.consoleAPICalled', e => { if (e.type === 'error') errors.push(e.args.map(a => a.value).join(' ')); });

async function shot(name) {
  const r = await c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, 'base64'));
  console.log('shot', name);
}
const wait = ms => new Promise(r => setTimeout(r, ms));

await c.goto(BASE, 2200);
await shot('01-home-lv0');

// 清空存储，重新进入
await c.eval('localStorage.clear()');
await c.goto(BASE, 2000);
await shot('02-fresh');

// 点击动作触发 lv1
await c.eval(`document.querySelector('#view a[href="#/seats"]')?.click()`);
await wait(500);
await shot('03-seats');

await c.goto(BASE + '#/', 1200);
await wait(500);
await shot('04-home-lv1');

const lv = await c.eval('S.lv');
console.log('lv after acts:', lv);

// 进详情页 → lv2
await c.goto(BASE + '#/shop', 1200);
await wait(2600);
await shot('05-shop-lv2');
console.log('lv:', await c.eval('S.lv'));

fs.writeFileSync('/tmp/cm-errors.json', JSON.stringify(errors, null, 1));
console.log('errors:', JSON.stringify(errors));
process.exit(0);