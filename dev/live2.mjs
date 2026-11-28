import { launch, CDP } from './cdp.mjs';
const wait = ms => new Promise(r => setTimeout(r, ms));
launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await c.goto('https://liyibai0616.github.io/changming/?from=%E5%B0%8F%E6%BB%A1', 3200);
await wait(600);
await c.shot('live-01-home');
for (let i = 0; i < 2; i++) { await c.eval(`(()=>{const a=document.querySelector('.announce')||document.querySelector('.tagrow'); a&&a.click();})()`); await wait(700); }
await c.eval(`location.hash='#/shop'`); await wait(3200);
await c.shot('live-02-shop');
console.log('lv', await c.eval('S.lv'), 'from', await c.eval('S.from'));
console.log('ERR', JSON.stringify(errors));
process.exit(0);