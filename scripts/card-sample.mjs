import { chromium } from '@playwright/test';
const b = await chromium.launch(); const p = await b.newPage();
for (const [lang, seed] of [['en','c1'],['zh','c2']]) {
  await p.goto(`http://localhost:4173/?fast=1&seed=${seed}&lang=${lang}`);
  await p.getByTestId('daily').click();
  for (let i=0;i<200;i++){ const s=await p.locator('main.screen').getAttribute('data-testid'); if(s==='offers'){await p.getByTestId('accept').nth(1).click();break;} if(s==='result')break; if(s==='question') await p.getByTestId('answer').nth(i%3).click({timeout:1000}).catch(()=>{}); await p.waitForTimeout(150);}
  await p.getByTestId('result').waitFor();
  const src = await p.getByTestId('card-img').getAttribute('src');
  const fs = await import('node:fs'); fs.writeFileSync(`/tmp/card-${lang}.png`, Buffer.from(src.split(',')[1],'base64'));
}
await b.close();
