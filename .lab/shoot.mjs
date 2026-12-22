import { chromium } from 'playwright';
// node shoot.mjs <prefix> <w>x<h>[@dpr][m] target[:offsetVh[:mx,my]] ...
const [prefix, size, ...targets] = process.argv.slice(2);
const m = size.match(/(\d+)x(\d+)(?:@([\d.]+))?(m)?/);
const [w,h,dpr,mobile] = [+m[1],+m[2],+(m[3]||1),!!m[4]];
const b = await chromium.launch({ args: process.env.NOGL ? ['--disable-gpu','--disable-3d-apis'] : ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:dpr, isMobile:mobile, hasTouch:mobile, reducedMotion: process.env.REDUCED?'reduce':'no-preference' });
const p = await ctx.newPage();
const logs=[]; p.on('console',m=>['error','warning'].includes(m.type())&&logs.push(m.type()+': '+m.text().slice(0,400))); p.on('pageerror',e=>logs.push('PAGEERR '+e.message+' '+(e.stack||'').slice(0,400)));
const t0=Date.now();
await p.goto(process.env.URL||'http://localhost:5199/',{timeout:90000, waitUntil:'commit'});
const dev = !process.env.URL;
if (targets[0]==='load') { targets.shift(); let n=0; for (const ms of [1300,900]) { await p.waitForTimeout(ms); await p.screenshot({path:`/tmp/lab/${prefix}-load${n++}.png`,timeout:60000}); } }
await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000}); console.log('ready after',Date.now()-t0,'ms');
if (dev) await p.evaluate(async(live)=>{ const {pins}=await import('/src/pins/director.ts'); pins.measure=()=>{}; window.__pins=pins;
  window.__real=null; window.__quiet=()=>{ if(!window.__real&&pins.view){ window.__real=pins.view.render.bind(pins.view); pins.view.render=()=>{}; } };
  window.__settle=()=>{ if(!pins.view) return; const t=performance.now()/1000; for(let i=0;i<170;i++) pins.frame(t+i/60,16.7); if(window.__real){ const keep=pins.view.render; pins.view.render=window.__real; pins.frame(t+3,16.7); pins.view.render=keep; } };
  if (!live) window.__quiet(); if (pins) pins.heroClock=5; }, !!process.env.LIVE);
await p.waitForTimeout(3200);
let i=0;
for (const t of targets) {
  const [sel,off='0',act] = t.split('|');
  if (sel!=='-') {
    const y = await p.evaluate(([sel,off])=>{ const e=document.querySelector(sel); return e? e.getBoundingClientRect().top+scrollY+off*innerHeight : 0; },[sel,+off]);
    const cur = await p.evaluate(()=>scrollY);
    for (let k=1;k<=5;k++){ await p.evaluate(v=>window.scrollTo({top:v,behavior:'instant'}), cur+(y-cur)*k/5); await p.waitForTimeout(160); }
  }
  if (act) { const [ax,ay]=act.split(',').map(Number); await p.mouse.move(ax*w-20,ay*h); await p.waitForTimeout(100); await p.mouse.move(ax*w,ay*h,{steps:4}); }
  await p.waitForTimeout(+process.env.WAIT||1700);
  if (dev && !process.env.LIVE) { await p.evaluate(()=>window.__settle()); await p.waitForTimeout(500); }
  await p.screenshot({path:`/tmp/lab/${prefix}-${i++}.png`,timeout:90000});
}
const info = await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h:document.documentElement.scrollHeight}));
console.log(JSON.stringify(info)); console.log(logs.length?[...new Set(logs)].join('\n'):'no console errors');
await b.close();
