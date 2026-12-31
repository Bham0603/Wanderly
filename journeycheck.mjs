import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(6000);
page.on("pageerror", (e) => {
  throw e;
});
const click = (name) => page.getByRole("button", { name, exact: true }).click();
await page.goto("http://localhost:5173/");
for (const [name, effects] of [
  ["Mussoorie", ".fogbanks"],
  ["Manali", ".flurry"],
  ["Goa", ".ocean"],
  ["Munnar", ".tealeaves"],
  ["Delhi", ".scene.delhi .firelights"],
  ["Jaipur", ".scene.jaipur .firelights"],
  ["Varanasi", ".scene.varanasi .firelights"],
  ["Mumbai", ".scene.mumbai .firelights"],
  ["Alleppey", ".scene.alleppey .firelights"],
]) {
  await click("Next journey");
  await page.getByRole("heading", { level: 1, name, exact: true }).waitFor();
  assert.equal(
    new URL(page.url()).pathname,
    "/destinations/" + name.toLowerCase(),
  );
  await page.waitForSelector(effects);
  await click("Pause scenery");
  assert.equal(
    await page
      .locator(effects + " i")
      .first()
      .evaluate((el) => getComputedStyle(el).animationPlayState),
    "paused",
  );
  await click("Resume scenery");
  await page.evaluate(() => scrollTo(0, 240));
  await page.waitForFunction(
    () =>
      new DOMMatrix(
        getComputedStyle(document.querySelector(".lettering")).transform,
      ).m42 > 100,
  );
  await page.locator(".readguide").click();
  await click(
    name === "Mussoorie"
      ? "View story"
      : "View " + (name === "Delhi" ? "New Delhi" : name) + " story",
  );
  await page.waitForFunction(() => scrollY === 0);
  await page.locator(".season").scrollIntoViewIfNeeded();
  await page.locator(".botanical img").evaluate((img) => img.decode());
  assert(
    await page
      .locator(".botanical img")
      .evaluate((el) => el.getBoundingClientRect().right > 30),
  );
  await click("Plan this journey");
  await page.locator("input[name=budget]").fill("12000");
  await click("Create itinerary");
  assert.equal(await page.locator("[data-mapped]").count(), 3);
  if (name === "Goa") {
    await page.locator(".tripStop summary").filter({ hasText: "Vagator Beach" }).click();
    await page.getByLabel("Move Vagator Beach").selectOption("2");
    await click("Next day");
    assert.equal(await page.locator("[data-mapped]").count(), 4);
    assert.match(await page.locator(".dailyDay").innerText(), /60 min travel/);
  }
  await click("Back to trips");
  await click("Menu");
  await click("Explore");
}
await page.getByLabel("Choose a journey").selectOption("Goa");
await page.reload();
await page
  .getByRole("heading", { level: 1, name: "Goa", exact: true })
  .waitFor();
await page.emulateMedia({ reducedMotion: "reduce" });
await page.waitForFunction(
  () => getComputedStyle(document.querySelector(".ocean")).display === "none",
);
for (const width of [320, 390, 768, 1440]) {
  await page.setViewportSize({ width, height: 820 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
}
const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
const session = await mobile.context().newCDPSession(mobile);
async function swipe(x, y, dx, dy) {
  for (let i = 0; i <= 8; i++)
    await session.send("Input.dispatchTouchEvent", {
      type: i ? "touchMove" : "touchStart",
      touchPoints: [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }],
    });
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
}
await mobile.goto("http://localhost:5173/");
const current = mobile.locator(".scene:not(.departing) h1");
await current.waitFor();
await swipe(300, 400, -25, 0);
assert.equal(await current.textContent(), "Jaisalmer");
await swipe(300, 400, -200, 5);
assert.equal(await current.textContent(), "Mussoorie");
await mobile.waitForFunction(
  () => {
    const old = document.querySelector(".departing");
    return (
      old &&
      Number(getComputedStyle(old).opacity) > 0 &&
      Number(getComputedStyle(old).opacity) < 1
    );
  },
  null,
  { timeout: 2000 },
);
await swipe(80, 400, 225, 0);
assert.equal(await current.textContent(), "Jaisalmer");
await mobile.locator(".departing").waitFor({ state: "detached" });
await swipe(70, 400, 220, 0);
assert.equal(await current.textContent(), "Alleppey");
await mobile.emulateMedia({ reducedMotion: "reduce" });
await swipe(310, 400, -220, 0);
assert.equal(await current.textContent(), "Jaisalmer");
assert.equal(await mobile.locator(".scene").count(), 1);
await swipe(210, 510, 6, -205);
await mobile.waitForFunction(() => scrollY > 50);
assert.equal(await current.textContent(), "Jaisalmer");
await browser.close();
