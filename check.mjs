import assert from "node:assert/strict";
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage();
p.on("pageerror", console.error);
p.setDefaultTimeout(3000);
await p.goto("http://localhost:5173/");
await p.waitForSelector("h1");
for (const width of [1440, 390]) {
  await p.setViewportSize({ width, height: 960 });
  await p.waitForTimeout(450);
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
}
const click = (name) => p.getByRole("button", { name, exact: true }).click();
await click("Save Jaipur");
await click("Find a destination");
await p.getByPlaceholder("Search destinations").fill("Manali");
await click("Search");
await click("Plan a trip to Manali");
await p.getByLabel("Start with the 3-day Manali route").uncheck();
await p.locator("[name=budget]").fill("5000");
await click("Create itinerary");
await click("Next day");
await p.getByText("Suggested places", { exact: true }).click();
await click("Solang Valley");
await p.locator("[name=cost]").fill("1100");
await click("Add activity");
await p.locator(".tripStop summary").filter({ hasText: "Solang Valley" }).click();
await p.getByLabel("Paid").check();
await p.reload();
await click("Menu");
await click("My trips");
await p.locator(".trip").click();
await click("Next day");
await click("Spending");
assert.match(
  await p.locator("main.planner").innerText(),
  /Spent ₹1,100[\s\S]*3,900 left to plan[\s\S]*Solang Valley/,
);
await click("Back to trips");
await click("Menu");
await click("Saved");
assert.match(await p.locator("main").innerText(), /Jaipur/);
await b.close();
