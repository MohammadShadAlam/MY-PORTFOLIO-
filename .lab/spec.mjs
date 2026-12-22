import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1570,height:1300}});
await p.goto('file:///tmp/lab/spec.html'); await p.waitForTimeout(600); await p.screenshot({path:'spec.png'}); await b.close();
