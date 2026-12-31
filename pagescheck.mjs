import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ deviceScaleFactor: 0.65 });
p.on("pageerror", (e) => {
  throw e;
});
p.setDefaultTimeout(3500);
await p.goto("http://localhost:5173/");
let click = (name) => p.getByRole("button", { name, exact: true }).click();
let nav = async (name) => {
  if (await p.locator(".hamburger").isVisible()) await click("Menu");
  await click(name);
};
async function checkLayout(name) {
  for (const [width, height] of [
    [1366, 900],
    [390, 844],
    [320, 640],
    [700, 390],
  ]) {
    await p.setViewportSize({ width, height });
    await p.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        ),
    );
    let overflow = await p.evaluate(() =>
      [
        ...document.querySelectorAll(
          "html,dialog,.mus,.guide,.stoplist,.planner,.split,.sidebar,.inside",
        ),
      ]
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((el) => [el.className, el.clientWidth, el.scrollWidth]),
    );
    assert.deepEqual(overflow, [], name + " at " + width);
  }
  await p.setViewportSize({ width: 1366, height: 900 });
}
await nav("India map");
await checkLayout("map");
await click("Explore Mussoorie");
await p.waitForSelector(".mus");
await checkLayout("mus");
await p.setViewportSize({ width: 390, height: 844 });
await click("Expand map");
await p.waitForFunction(
  () => document.querySelector(".canvas").clientHeight > 600,
);
await p.getByTitle("Kempty Falls").click();
await p.waitForSelector(".placeinfo.picked");
assert.match(await p.locator(".placeinfo.picked").innerText(), /Kempty Falls/);
await p
  .locator(".stoplist")
  .evaluate((el) => el.scrollTo({ top: 0, behavior: "instant" }));
await click("Town & Landour");
await checkLayout("route");
await click("Close");
await nav("Saved");
await checkLayout("empty");
await click("Save Udaipur");
await checkLayout("saved");
await p.locator(".card button").first().click();
await checkLayout("guide");
await click("Add City Palace");
await click("Plan with 1 stop");
await checkLayout("form");
await p.locator("[name=budget]").fill("9000");
await click("Create itinerary");
await p.locator(".tripStop summary").filter({ hasText: "City Palace" }).click();
await p.getByLabel("Cost", { exact: true }).fill("400");
await checkLayout("planner");
await click("Back to trips");
await nav("My trips");
await checkLayout("trips");
await b.close();
