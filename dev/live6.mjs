import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
const BASE='https://liyibai0616.github.io/changming/';
const wait = ms => new Promise(r => setTimeout(r, ms));
launch({ width: 1500, height: 950 });
const c = await CDP.connect();
const net=[]; const errs=[];
c.on('Network.responseReceived', e => net.push(e.response.status+' '+e.response.url.replace(BASE,'')));
c.on('Runtime.exceptionThrown', e => errs.push(e.exceptionDetails?.exception?.description||e.exceptionDetails?.text));
await c.send('Network.enable');
async function shot(n){const r=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(r.data,'base64'));}
await c.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
await c.goto(BASE,4000);
for(let i=0;i<40;i++){await wait(500); if(await c.eval(`!!document.querySelector('.announce')`))break;}
await c.eval(`S.lv=2;S.clues=['seat'];save();location.hash='#/notebook'`); await wait(2500);
await shot('final-nb-desktop');
console.log('nb desktop scrollWidth', await c.eval('document.documentElement.scrollWidth'));
await c.eval(`S.ended=true;S.lv=0;S.day2=false;save();location.hash='#/'`); await wait(1500);
await c.eval(`document.querySelector('.d2entry')?.click()`); await wait(2500);
await shot('final-d2-desktop');
console.log('d2 title', await c.eval(`document.querySelector('.d2-in h1')?.textContent`));
console.log('4xx/5xx', net.filter(x=>/^[45]/.test(x)));
console.log('ERR', errs.length?errs:'[]');
process.exit(0);