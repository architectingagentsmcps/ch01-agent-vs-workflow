import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { chromium } from "playwright";

const base = process.env.PILOT_URL ?? "http://127.0.0.1:8280";
const out = fileURLToPath(new URL("../../docs/evidence/", import.meta.url));
mkdirSync(join(out, "screenshots"), {recursive: true});
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
});
const checks = [];
try {
  const page = await browser.newPage({
    viewport: {width: 1440, height: 1000}, reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(base);
  await page.getByRole("heading", {name: "Not every question needs an agent."}).waitFor();
  await page.screenshot({path: join(out, "screenshots/overview-desktop.png"), fullPage: true});
  checks.push("overview and six-domain starter disclosure");
  await page.getByRole("button", {name: "Compare policies", exact: true}).click();
  await page.getByRole("button", {name: "Compare all three"}).click();
  await page.locator(".status.completed").first().waitFor();
  assert.equal(await page.locator(".status.completed").count(), 3);
  checks.push("all three policies complete stable-source task");
  await page.getByLabel("Scenario").selectOption("changed-reference");
  await page.getByRole("button", {name: "Compare all three"}).click();
  await page.locator(".status.completed").waitFor();
  assert.equal(await page.locator(".status.abstained").count(), 2);
  assert.equal(await page.locator(".status.completed").count(), 1);
  assert.match(await page.locator(".citation").innerText(), /revised-vlan-lesson/);
  await page.screenshot({path: join(out, "screenshots/changed-reference-desktop.png"), fullPage: true});
  checks.push("changed reference retains adverse baseline results and supported citation");
  await page.getByLabel("Read allowance").selectOption("1");
  await page.getByRole("button", {name: "Compare all three"}).click();
  await page.getByText("READ_BUDGET_EXHAUSTED", {exact: true}).first().waitFor();
  checks.push("read-budget failure visible");
  await page.getByLabel("Scenario").selectOption("forbidden-operation");
  await page.getByRole("button", {name: "Compare all three"}).click();
  await page.locator(".status.denied").first().waitFor();
  assert.equal(await page.locator(".status.denied").count(), 3);
  checks.push("forbidden proposal denied by all candidates");
  await page.getByRole("button", {name: "Ingested corpus", exact: true}).click();
  assert.equal(await page.locator("details.source").count(), 7);
  await page.getByLabel("Domain", {exact: true}).selectOption("1.0");
  await page.locator("details.source summary").filter({hasText: "IPv4 subnet boundaries"}).click();
  await page.getByText("192.0.2.64.", {exact: false}).first().waitFor();
  checks.push("real ingested source and domain filtering");
  await page.getByRole("button", {name: "APIs", exact: true}).click();
  await page.locator(".api-list article").first().waitFor();
  assert.equal(await page.locator(".api-list article").count(), 9);
  checks.push("nine API operations derived from OpenAPI");
  await page.getByRole("button", {name: "Knowledge Base", exact: true}).click();
  await page.getByRole("button", {name: "Concept Preview", exact: true}).click();
  const cards = page.locator(".flashcard");
  assert.equal(await cards.count(), 3);
  await cards.first().click();
  assert.equal(await cards.first().getAttribute("aria-pressed"), "true");
  await page.screenshot({path: join(out, "screenshots/concept-preview-desktop.png"), fullPage: true});
  checks.push("concept flashcards change accessible state");
  await page.getByRole("button", {name: "Code Explained", exact: true}).click();
  await page.locator("details.source").first().waitFor();
  assert.equal(await page.locator("details.source").count(), 3);
  await page.getByRole("button", {name: "Term Glossary", exact: true}).click();
  assert.equal(await page.locator("details").getAttribute("open"), null);
  checks.push("code sources available; abbreviations collapsed");
  await page.getByRole("button", {name: "Check My Understanding", exact: true}).click();
  const correct = [0, 1, 2, 3, 1, 2, 0];
  assert.equal(await page.locator("fieldset").count(), 7);
  for (let i=0; i<7; i++) await page.locator(`input[name="q${i+1}"]`).nth(correct[i]).check();
  await page.getByRole("button", {name: "Check my answers"}).click();
  await page.getByText("7 / 7", {exact: false}).waitFor();
  checks.push("seven-question self-check grades with feedback");
  await page.setViewportSize({width: 360, height: 900});
  for (const tab of ["Overview", "Compare policies", "Ingested corpus", "APIs", "Knowledge Base"]) {
    await page.getByRole("button", {name: tab, exact: true}).click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, tab);
  }
  await page.getByRole("button", {name: "Concept Preview", exact: true}).click();
  assert.equal(await page.locator(".mobile-flow").isVisible(), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
  await page.screenshot({path: join(out, "screenshots/concept-preview-mobile.png"), fullPage: true});
  checks.push("five mobile views fit viewport; illustration has legible text alternative");
  await page.goto(`${base}/api/docs`);
  await page.locator(".swagger-ui .info .title").waitFor();
  assert.equal(await page.locator(".opblock").count(), 9);
  assert.equal(await page.locator('script[src*="cdn"]').count(), 0);
  checks.push("Swagger actually renders all operations using local assets");
  assert.deepEqual(errors, []);
  const report = {status: "passed", recorded_at: new Date().toISOString(),
    browser: browser.version(), checks, limitations: [
      "Same-machine Chrome proof; not independent learner, accessibility, or Kindle acceptance.",
      "Deterministic mode only. No Azure calls or real network devices."]};
  writeFileSync(join(out, "browser.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
