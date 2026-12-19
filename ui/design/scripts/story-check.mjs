// Browser check of Storybook stories for builders: screenshots at each width, horizontal page
// overflow, console errors and uncaught page errors. Needs the running Storybook (npm run dev).
//
//   npm run stories:check -- <story-id or id prefix>... [--widths 1440,390] [--reduced-motion]
//   e.g. npm run stories:check -- screens-churn-- flows-churn--interactive
//
// Each run writes into a new folder ../.playwright-mcp/story-check/<timestamp>/ (git-ignored):
// <story-id>-<width>.png and report.json. Exit code 1 when any story has errors or overflow.
// Playwright comes with the pinned @playwright/mcp dev dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:6007';
const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index >= 0 ? args.splice(index, 2)[1] : undefined;
};
const widths = (option('--widths') ?? '1440,390').split(',').map(Number);
const reducedMotion = args.includes('--reduced-motion');
const patterns = args.filter((arg) => !arg.startsWith('--'));
if (!patterns.length) {
  console.error('Usage: npm run stories:check -- <story-id or prefix>... [--widths 1440,390] [--reduced-motion]');
  process.exit(2);
}

// Noise that is not a defect of the story: Lit dev-mode notes, the missing favicon.
const ignored = (message) =>
  /Lit is in dev mode|Multiple versions of Lit/.test(message.text()) || /favicon\.ico$/.test(message.location().url ?? '');

let index;
try {
  index = await (await fetch(`${base}/index.json`)).json();
} catch {
  console.error(`Storybook is not reachable at ${base}; start it with npm run dev.`);
  process.exit(2);
}
const stories = Object.values(index.entries)
  .filter((entry) => entry.type === 'story' && patterns.some((pattern) => entry.id === pattern || entry.id.startsWith(pattern)))
  .map((entry) => entry.id);
if (!stories.length) {
  console.error(`No stories match: ${patterns.join(', ')}`);
  process.exit(2);
}

const run = new Date().toISOString().replace(/[:.]/g, '-');
const folder = `../.playwright-mcp/story-check/${run}`;
mkdirSync(folder, { recursive: true });

const browser = await chromium.launch();
const results = [];
for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  for (const id of stories) {
    const errors = [];
    const onConsole = (message) => {
      if (message.type() === 'error' && !ignored(message)) errors.push(message.text().slice(0, 300));
    };
    const onPageError = (error) => errors.push(`pageerror: ${error.message.slice(0, 300)}`);
    page.on('console', onConsole);
    page.on('pageerror', onPageError);
    const screenshot = `${folder}/${id}-${width}.png`;
    let overflow = 0;
    // One broken story is reported and the run continues.
    try {
      await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: 'load' });
      // The story must render; Storybook shows an error panel when it throws.
      try {
        await page.waitForFunction(
          () => (document.querySelector('#storybook-root')?.childElementCount ?? 0) > 0 || document.body.classList.contains('sb-show-errordisplay'),
          null,
          { timeout: 20000 },
        );
      } catch {
        errors.push('story did not render within 20 s');
      }
      if (await page.evaluate(() => document.body.classList.contains('sb-show-errordisplay'))) {
        errors.push(`story error: ${(await page.locator('#error-message').textContent().catch(() => '')).trim().slice(0, 300)}`);
      }
      await page.waitForTimeout(800);
      await page.screenshot({ path: screenshot, fullPage: true, timeout: 30000 });
      overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    } catch (error) {
      errors.push(`check failed: ${String(error.message ?? error).split('\n')[0].slice(0, 300)}`);
    }
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
    results.push({ id, width, overflow, errors, screenshot });
  }
  await context.close();
}
await browser.close();

writeFileSync(`${folder}/report.json`, `${JSON.stringify({ run, reducedMotion, results }, null, 2)}\n`);
const failed = results.filter((result) => result.overflow > 0 || result.errors.length);
for (const result of failed) {
  console.error(`${result.id} @${result.width}: overflow ${result.overflow}px${result.errors.length ? `, ${result.errors.length} error(s): ${result.errors[0]}` : ''}`);
}
console.log(`${results.length - failed.length}/${results.length} passed. Screenshots and report: ${folder.replace('../', '')}`);
process.exit(failed.length ? 1 : 0);
