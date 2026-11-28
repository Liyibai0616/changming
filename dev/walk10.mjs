import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8931/index.html';
const wait = ms => new Promise(r => setTimeout(r, ms));
launch({ width: 430, height: 900 });
const c = await CDP.connect();
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await c.goto(BASE, 900);
await c.eval(`(()=>{S.lv=2;save();applyLv();location.hash='#/shop';route();return 1})()`);
await wait(600);
const info = await c.eval(`(()=>{
  return [...document.querySelectorAll('*')].filter(el=>{
    const r=el.getBoundingClientRect();
    return r.width>0 && r.right>window.innerWidth+1;
  }).map(el=>{
    const r=el.getBoundingClientRect();
    return el.tagName+'.'+el.className+' ['+Math.round(r.left)+'→'+Math.round(r.right)+'] text='+ (el.textContent||'').slice(0,20);
  }).slice(0,12);
})()`);
console.log(JSON.stringify(info, null, 1));
process.exit(0);