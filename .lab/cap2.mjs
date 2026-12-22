import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
for (const [name,url,ys] of [['rudo','https://www.rudoworld.com/',[900,1900,2900,3900,5000]],['dark','https://www.darkmetrix.com/',[1000,2200,3600,5200,7000]]]) {
  const c = await b.newContext({viewport:{width:1440,height:900},userAgent:ua}); const p = await c.newPage();
  await p.goto(url,{waitUntil:'load',timeout:60000}); await p.waitForTimeout(2500);
  for (let i=0;i<ys.length;i++){ await p.mouse.move(700,450); const cur=await p.evaluate(()=>scrollY); 
    for(let y=cur;y<ys[i];y+=300){ await p.mouse.wheel(0,300); await p.waitForTimeout(120);} await p.waitForTimeout(1800); await p.screenshot({path:`${name}-${i}.png`}); }
  await c.close();
}
await b.close();
