import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ viewport: { width: 1366, height: 864 } });
p.setDefaultTimeout(5000);
p.on("pageerror", (e) => {
  throw e;
});
const click = (name) => p.getByRole("button", { name, exact: true }).click();
await p.goto("http://localhost:5173/");
await p.waitForSelector(".deserttitle");
assert.equal(await p.locator("h1").innerText(), "Jaisalmer");
await p.mouse.move(380, 500);
await p.mouse.wheel(0, 350);
await p.waitForFunction(() => window.scrollY > 290);
assert(
  await p
    .locator(".lettering")
    .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42 > 160),
);
await click("Explore the desert");
await p.waitForFunction(
  () =>
    document.querySelector(".duo").getBoundingClientRect().top <
    innerHeight * 0.45,
);
await p.locator(".postcard").first().click();
await p
  .getByRole("heading", { name: "Jaisalmer", exact: true })
  .last()
  .waitFor();
await click("Save Jaisalmer");
await click("Close");
await p.locator(".postcard").last().click();
await p.locator("[name=budget]").fill("13000");
await click("Create itinerary");
assert.match(await p.locator(".item").innerText(), /Sam Sand Dunes/);
await click("Back to trips");
await click("Explore");
await p.setViewportSize({ width: 375, height: 780 });
await click("Plan this journey");
await p.locator("[name=budget]").fill("18000");
await click("Create itinerary");
assert.equal(await p.locator("[data-mapped]").count(), 3);
await click("Back to trips");
await click("Menu");
await click("Explore");
await p.emulateMedia({ reducedMotion: "reduce" });
await p.evaluate(() => scrollTo(0, 200));
await p.waitForFunction(
  () =>
    !document.documentElement.classList.contains("lenis") &&
    new DOMMatrix(
      getComputedStyle(document.querySelector(".lettering")).transform,
    ).m42 === 0,
);
await browser.close();
