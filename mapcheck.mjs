import assert from "node:assert/strict";
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: 1280, height: 880 } });
p.setDefaultTimeout(2500);
p.on("pageerror", (e) => {
  throw e;
});
await p.goto("http://localhost:5173/");
const click = (name) => p.getByRole("button", { name, exact: true }).click();
await click("India map");
await p.waitForSelector(".india");
await p.waitForTimeout(300);
const states = p.locator(".india path");
assert.equal(await states.count(), 36);
for (const path of await states.all()) {
  assert((await path.getAttribute("d")).length > 10);
  await path.press("Enter");
  assert.equal(
    await p.locator(".photo h2").textContent(),
    await path.getAttribute("aria-label"),
  );
  assert.equal(await p.locator(".inside .line").count(), 5);
}
await p.setViewportSize({ width: 390, height: 890 });
await p.locator(".mapbox select").selectOption("Uttarakhand");
await p.locator(".finder input").fill("Nainital");
await click("Find");
await click("Close");
await click("Menu");
await click("Explore");
await click("Find a destination");
await p.getByPlaceholder("Search destinations").fill("massorie");
await click("Search");
await p.waitForSelector(".mus .stop");
assert.equal(await p.locator(".stop").count(), 18);
await click("Treks");
await click("Add George Everest Peak");
await click("Views");
await click("Add Lal Tibba");
await click("Plan with 2 stops");
await p.getByLabel("Group nearby stops across 3 days").uncheck();
await p.locator("[name=budget]").fill("5000");
await click("Create itinerary");
await p.locator(".tripStop summary").filter({ hasText: "Lal Tibba" }).click();
await p.getByLabel("Move Lal Tibba").selectOption("2");
await click("Next day");
assert.match(await p.locator("main.planner").innerText(), /Lal Tibba/);
await b.close();
