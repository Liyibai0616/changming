import { launch, CDP } from './cdp.mjs';
const wait = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'http://127.0.0.1:8951/changming/';
const errs = [], bad = [];
launch({ width: 1440, height: 900 });
const c = await CDP.connect();
c.on('Runtime.exceptionThrown', e => errs.push((e.exceptionDetails?.exception?.description || e.exceptionDetails?.text || '').split('\n')[0]));
c.on('Network.responseReceived', e => { if (e.response.status >= 400 && !e.response.url.includes('favicon')) bad.push(e.response.status + ' ' + e.response.url.replace(BASE, '')); });
await c.send('Network.enable'); await c.send('Runtime.enable');
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
const ready = async () => { for (let i = 0; i < 45; i++) { await wait(300); if (await c.eval("!!document.querySelector('.announce')")) return true; } return false; };

await c.goto(BASE, 2000); await ready();
await c.eval('localStorage.clear()'); await c.goto(BASE, 2000); await ready();
await c.eval("document.querySelector('.announce').click()"); await wait(300);
await c.eval("document.querySelectorAll('.tagrow .tag')[0]?.click()"); await wait(700);
await c.eval("location.hash='#/shop'"); await wait(2600);
await c.eval("for(let i=0;i<3;i++) document.querySelector('#gImg').click()"); await wait(800);
await c.eval("location.hash='#/seats'"); await wait(900);
await c.eval("document.querySelector('[data-seat=\"17\"]').click()"); await wait(700);
await c.eval("document.querySelector('#modal [data-booknow]').click()"); await wait(800);

// 4 连问：每轮点第一个选项
for (let q = 0; q < 4; q++) {
  const head = await c.eval("document.querySelector('#modal h4')?.innerText");
  const opts = await c.eval("[...document.querySelectorAll('#modal [data-ans]')].map(b=>b.innerText).join(' | ')");
  console.log(`${head}  ->  选项[${opts}]`);
  await c.eval("document.querySelector('#modal [data-ans]').click()"); await wait(700);
}
console.log('--- 第 4 问后 ---');
console.log((await c.eval("document.querySelector('#modal').innerText.replace(/\\s+/g,' ')")).slice(0, 200));
const hasInput = await c.eval("!!document.querySelector('#modal input')");
if (hasInput) {
  await c.eval("(()=>{const i=document.querySelector('#modal input');i.value='阿深';i.dispatchEvent(new Event('input',{bubbles:true}));})()");
  await wait(200);
  await c.eval("([...document.querySelectorAll('#modal button')].find(b=>/确认|预约|就坐|提交|完成/.test(b.innerText))||{}).click?.()");
  await wait(1600);
}
console.log('预约结果: booked', await c.eval('S.booked'), '| seat', await c.eval('S.seat'), '| name', await c.eval('JSON.stringify(S.name)'), '| lv', await c.eval('S.lv'));
await c.eval("document.querySelector('#modal [data-x]')?.click()"); await wait(500);
console.log('弹窗关闭后 hash', await c.eval('location.hash'), '| 有没有 VR 按钮', await c.eval("!!document.querySelector('[data-vr], .dock .btn')"));
console.log('=== RESULT ===');
console.log('4xx', bad.length ? [...new Set(bad)] : '[]');
console.log('ERR', errs.length ? [...new Set(errs)] : '[]');
process.exit(0);