import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage();
await p.goto('http://localhost:5199/lab.html?v=[]');
console.log(await p.evaluate(async()=>{ const {createLayout}=await import('/src/pins/layout.ts'); const {PinSimulation}=await import('/src/pins/simulation.ts'); const {getRelief}=await import('/src/pins/reliefs.ts');
 const t0=performance.now(); const l=createLayout(51); const t1=performance.now(); const s=new PinSimulation(l,getRelief('msa')); s.settle(0); s.pointer.power=1; s.show(getRelief('bloom')); const t2=performance.now(); for(let i=0;i<300;i++) s.step(1/60,i/60); const t3=performance.now();
 return {layoutMs:+(t1-t0).toFixed(2), stepMs:+((t3-t2)/300).toFixed(3)} })); await b.close();
