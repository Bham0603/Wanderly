import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
p.setDefaultTimeout(10500);
await p.goto("http://localhost:5173/?story=Alleppey");
const bar = p.locator(".rotationTrack > span");
const current = p.locator(".scene:not(.departing) h1");
const play = p.getByRole("button", { name: "Resume autoplay" });
const pause = p.getByRole("button", { name: "Pause autoplay" });
const progress = () => bar.evaluate((el) => el.getAnimations()[0].currentTime);
await pause.waitFor();
await p.waitForTimeout(1550);
assert.ok((await progress()) > 1000);
await p.getByRole("heading", { name: "Jaisalmer", exact: true }).waitFor();
assert.ok((await progress()) < 1500);
await pause.tap();
await play.waitFor();
const elapsed = await progress();
await p.waitForTimeout(5300);
assert.ok(Math.abs((await progress()) - elapsed) < 50);
await p.reload();
await play.waitFor();
await play.tap();
await pause.waitFor();
await p.getByRole("button", { name: "Next journey" }).tap();
await play.waitFor();
assert.equal(await current.textContent(), "Mussoorie");
await p.waitForTimeout(3000);
await p.keyboard.press("Shift");
await p.waitForTimeout(2500);
assert.ok(await play.isVisible());
await pause.waitFor({ timeout: 3500 });
await p.evaluate(() => scrollTo(0, 160));
await play.waitFor();
await p.waitForTimeout(5300);
assert.ok(await play.isVisible());
await p.evaluate(() => scrollTo(0, 0));
await p.waitForTimeout(4000);
assert.ok(await play.isVisible());
await pause.waitFor({ timeout: 2000 });
await p.setViewportSize({ width: 1440, height: 850 });
await p.reload();
await pause.waitFor();
await p.keyboard.press("Tab");
await play.waitFor();
await p.emulateMedia({ reducedMotion: "reduce" });
await play.waitFor({ state: "hidden" });
await browser.close();
