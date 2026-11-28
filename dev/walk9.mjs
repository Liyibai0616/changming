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

async function view(w, h, tag, hash, lv) {
  await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await c.goto(BASE + (hash || ''), 900);
  if (lv !== undefined) await c.eval(`(()=>{S.lv=${lv};save();applyLv();route();return 1})()`);
  await wait(700);
  const info = await c.eval(`(()=>{
    const de=document.documentElement;
    const over=[...document.querySelectorAll('*')].filter(el=>{
      const r=el.getBoundingClientRect();
      return r.width>0 && (r.right>window.innerWidth+1 || r.left<-1);
    }).slice(0,6).map(el=>el.className+'|'+Math.round(el.getBoundingClientRect().left)+','+Math.round(el.getBoundingClientRect().right));
    return {w:innerWidth, scrollW:de.scrollWidth, bodyScrollW:document.body.scrollWidth, overflow:over};
  })()`);
  console.log(tag, JSON.stringify(info));
  await shot(tag);
}

// 390 版
await view(390, 844, 'r390-home', '#/', 0);
await view(390, 844, 'r390-shop', '#/shop', 2);
await view(390, 844, 'r390-end', '#/shop', 2);
// 1440 版
await view(1440, 900, 'r1440-home', '#/', 0);
await view(1440, 900, 'r1440-shop', '#/shop', 2);
console.log('ERR', JSON.stringify(errors));
process.exit(0);