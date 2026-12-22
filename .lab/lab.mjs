import { chromium } from 'playwright';
const out = process.argv[2]; const v = process.argv[3];
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({viewport:{width:1680,height:1040}});
p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.type(),m.text().slice(0,300))); p.on('pageerror',e=>console.log('PAGEERR',e.message));
const t=Date.now();
await p.goto('http://localhost:5199/lab.html?v='+encodeURIComponent(v),{timeout:90000});
await p.waitForFunction(()=>window.done,null,{timeout:200000}); 
await p.screenshot({path:'/tmp/lab/'+out}); console.log('ok',Date.now()-t,'ms'); await b.close();
