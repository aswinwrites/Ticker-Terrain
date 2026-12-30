import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
await mkdir('ui-test-results',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const [width,height] of [[1440,1000],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}});
  // Test fallback UI, not an external provider's availability.
  await page.route('https://s3.tradingview.com/**',route=>route.abort());
  await page.goto('http://127.0.0.1:8765/community/',{waitUntil:'networkidle'});
  const decline=page.locator('[data-analytics-decline]');if(await decline.isVisible())await decline.click();
  assert(await page.locator('.signal-card:visible').count()>=9);
  await page.screenshot({path:`ui-test-results/community-${width}.png`});
  await page.locator('[data-platform-filter="hn"]').click();
  assert.equal(await page.locator('.signal-card:visible').count(),2);
  await page.locator('.signal-card:visible summary').first().click();
  assert.equal(await page.locator('.signal-card:visible details[open]').count(),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Community must not overflow viewport');
  await page.goto('http://127.0.0.1:8765/markets/',{waitUntil:'networkidle'});
  await page.locator('.universe-row').first().waitFor();
  await page.locator('#universe-query').fill('AOS');
  await page.locator('.universe-row').first().locator('button').click();
  assert.equal(await page.locator('[data-quote-symbol]').getAttribute('data-quote-symbol'),'NYSE:AOS');
  assert.equal(await page.locator('#market-profile').isVisible(),false);
  await page.locator('#universe-query').fill('');
  await page.locator('#universe-next').click();
  assert((await page.locator('#universe-count').textContent()).includes('21–'));
  await page.locator('#ticker-directory').scrollIntoViewIfNeeded();
  await page.screenshot({path:`ui-test-results/markets-${width}.png`});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Market directory must not overflow viewport');
  await page.close();
  console.log('Responsive browser checks passed:',width,height);
 }
}finally{await browser.close()}
