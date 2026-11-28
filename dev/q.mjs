import { launch, CDP } from './cdp.mjs';
launch({ width: 430, height: 900 });
const c = await CDP.connect();
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await c.goto('http://127.0.0.1:8931/index.html', 900);
await c.eval(`(()=>{S.lv=2;save();applyLv();location.hash='#/shop';route();return 1})()`);
await new Promise(r=>setTimeout(r,600));
console.log(await c.eval(`(()=>{
  const imgs=[...document.querySelectorAll('img')].filter(el=>el.getBoundingClientRect().right>window.innerWidth+1);
  return imgs.map(el=>el.parentElement.className+' / '+(el.parentElement.parentElement?.className||'')+' / scrollW='+el.parentElement.scrollWidth+' clientW='+el.parentElement.clientWidth).join('\\n');
})()`));
process.exit(0);
