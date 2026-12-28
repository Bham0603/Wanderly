import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ hasTouch: true });
p.setDefaultTimeout(4500);
p.on("pageerror", (e) => {
  throw e;
});
await p.goto("http://localhost:5173/");
await p.waitForSelector(".cinema");
const click = (name) => p.getByRole("button", { name, exact: true }).click();
for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  await p.setViewportSize({ width, height: width < 700 ? 680 : 900 });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    "Overflow at " + width,
  );
}
const cloud = () =>
  p.locator(".near").evaluate((el) => getComputedStyle(el).transform);
const first = await cloud();
await p.waitForTimeout(250);
assert.notEqual(first, await cloud());
await click("Pause clouds");
await p.waitForTimeout(100);
const paused = await cloud();
await p.waitForTimeout(250);
assert.equal(paused, await cloud());
await click("Resume clouds");
await p.setViewportSize({ width: 390, height: 844 });
await p.locator(".cinema").evaluate((el) => {
  const t = (x) =>
    new Touch({ identifier: 1, target: el, clientX: x, clientY: 340 });
  el.dispatchEvent(
    new TouchEvent("touchstart", { touches: [t(310)], bubbles: true }),
  );
  el.dispatchEvent(
    new TouchEvent("touchend", { changedTouches: [t(100)], bubbles: true }),
  );
});
await p
  .locator(".location")
  .filter({ hasText: "Udaipur, Rajasthan" })
  .waitFor();
for (const name of ["Manali", "Alleppey", "Munnar"]) {
  await click("Next landscape");
  await p.locator(".location").filter({ hasText: name }).waitFor();
}
await p.evaluate(() => scrollTo(0, 450));
await p.waitForSelector(".floating.glass");
await click("Open search");
await p.getByLabel("Start date").fill("2027-10-03");
await p.getByLabel("End date").fill("2027-10-07");
await click("More");
await p.getByPlaceholder("Search destinations").fill("Manali");
await p.keyboard.press("ArrowDown");
await p.keyboard.press("Enter");
await click("Plan a trip to Manali");
assert.equal(await p.locator("[name=days]").inputValue(), "5");
assert.equal(await p.locator("[name=people]").inputValue(), "2");
await click("Close");
await p.emulateMedia({ reducedMotion: "reduce" });
await p.waitForFunction(
  () =>
    getComputedStyle(document.querySelector(".near")).animationName === "none",
);
await p.emulateMedia({ reducedMotion: 'no-preference' });
await p.waitForFunction(() => getComputedStyle(document.querySelector('.near')).animationName === 'floatMist');
await b.close();
