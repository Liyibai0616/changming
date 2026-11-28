import { launch, CDP, OUT } from './cdp.mjs';
import fs from 'node:fs';
fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
launch({ width: 430, height: 900 });
const c = await CDP.connect();
const errors = [];
c.on('Runtime.exceptionThrown', e => errors.push(e.exceptionDetails?.exception?.description || e.exceptionDetails?.text));
async function shot(n){const r=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(r.data,'base64'));}

// file:// 直接打开测试
await c.goto('file:///C:/Users/Mmai3/Documents/deepseek-harness/default-workspace/changming/index.html', 1600);
await wait(800);
console.log('file:// title', await c.eval('document.title'));
console.log('file:// imgs ok', await c.eval(`[...document.images].every(i=>i.complete&&i.naturalWidth>0)`));
console.log('file:// view has content', await c.eval(`document.querySelector('#view').innerHTML.length>500`));
await shot('f-file-home');
console.log('ERR', JSON.stringify(errors));
process.exit(0);