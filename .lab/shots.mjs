import { chromium } from 'playwright';
const browser = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const sites = [
  ['tripzo','https://code-alpha-cloud-based-bus-pass-sys-xi.vercel.app/'],
  ['darkmetrix','https://www.darkmetrix.com/'],
  ['rudoworld','https://www.rudoworld.com/'],
];
for (const [name,url] of sites) {
  try {
    const ctx = await browser.newContext({ viewport:{width:1440,height:900}, deviceScaleFactor:1, userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' });
    const page = await ctx.newPage();
    page.on('pageerror', e=>console.log(name,'pageerror',e.message.slice(0,120)));
    const r = await page.goto(url,{waitUntil:'load',timeout:45000});
    console.log(name, r.status(), await page.title());
    await page.waitForTimeout(5000);
    await page.screenshot({path:`${name}-fold.png`});
    const h = await page.evaluate(()=>document.documentElement.scrollHeight);
    console.log(name,'height',h);
    await ctx.close();
  } catch(e){ console.log(name,'ERR',e.message.slice(0,300)); }
}
const p = await browser.newPage();
await p.goto('about:blank');
console.log('webgl', await p.evaluate(()=>{const c=document.createElement('canvas');const g=c.getContext('webgl2');if(!g)return 'none';const d=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(d?d.UNMASKED_RENDERER_WEBGL:g.RENDERER)}));
await browser.close();
