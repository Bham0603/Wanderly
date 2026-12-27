import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
await mkdir('docs/screenshots', {recursive:true});
const browser = await chromium.launch({channel:'chrome'});
try {
 const page = await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
 const base='http://localhost:5173';
 const shot=async name=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(700);await page.screenshot({path:`docs/screenshots/${name}.png`});};
 const click=async name=>page.getByRole('button',{name,exact:true}).click();
 await page.goto(base);await page.locator('h1').first().waitFor();await shot('home');
 for(const city of ['mussoorie','manali','goa','munnar','delhi','jaipur','varanasi','mumbai','alleppey']){await page.goto(`${base}/destinations/${city}`);await page.locator('h1').first().waitFor();await shot(city);}
 await page.goto(base);await click('India map');await page.locator('.india').waitFor();await shot('india-atlas');
 await click('Explore Mussoorie');await page.locator('.mus').waitFor();await shot('mussoorie-map');
 await click('Close');await click('Explore');await click('Find a destination');await page.getByPlaceholder('Search destinations').fill('Manali');await shot('search');await click('Search');await click('Plan a trip to Manali');await page.locator('[name=budget]').fill('12000');await shot('trip-setup');await click('Create itinerary');await shot('itinerary');await click('Close');await click('My trips');await shot('my-trips');
 await page.setViewportSize({width:390,height:844});await page.goto(base);await page.locator('h1').first().waitFor();await shot('mobile');
} finally {await browser.close();}
