// Run against the static server described in README.md.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function checkPage(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 860 },
    hasTouch: width < 600,
    reducedMotion: width < 600 ? 'reduce' : 'no-preference'
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto(process.env.SITE_URL || 'http://127.0.0.1:3000/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector('.card-diagram .flight-line', { state: 'attached' });
  assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
  assert.equal(await page.locator('.pitch-card .flight[aria-label]').count(), 10);
  assert.equal(await page.locator('.hero-visual .flight-line').count(), 3);
  assert.equal(await page.evaluate(() => document.fonts.check('16px Geist')), true);

  const angle = page.locator('[data-angle][aria-pressed="true"]');
  const lab = page.locator('.flight-lab');
  const time = page.locator('#flight-time');
  await page.selectOption('#compare-select-b', 'sinker');
  assert.equal(await angle.getAttribute('data-angle'), 'side');
  assert.match(await lab.innerText(), /less lift/);
  const heights = await lab.locator('.flight-ball').evaluateAll(balls =>
    balls.map(ball => ball.transform.baseVal.getItem(0).matrix.f));
  assert.ok(heights[1] > heights[0], 'Sinker should finish below the four-seamer');

  await page.selectOption('#compare-select-a', 'slider');
  await page.selectOption('#compare-select-b', 'sweeper');
  assert.equal(await angle.getAttribute('data-angle'), 'overhead');
  assert.equal(await page.locator('#compare-select-a option:disabled').getAttribute('value'), 'sweeper');
  await page.click('#replay');
  await page.waitForFunction(() => document.querySelector('#flight-time').valueAsNumber < 900);
  await page.click('#replay');
  await time.press('Home');
  await time.press('ArrowRight');
  assert.equal(await time.inputValue(), '1');
  await page.click('[data-angle="side"]');
  assert.equal(await time.inputValue(), '1');

  // Exercise every pair in both orders, including close or identical endpoints.
  const checked = await page.evaluate(() => {
    const [a, b] = document.querySelectorAll('.compare-selectors select');
    const svg = document.querySelector('.flight-lab svg');
    let count = 0;
    for (const first of a.options) {
      for (const second of b.options) {
        if (first.value === second.value) continue;
        a.value = first.value;
        b.value = second.value;
        b.dispatchEvent(new Event('change'));
        for (const button of document.querySelectorAll('[data-angle]')) {
          button.click();
          const labels = Array.from(svg.querySelectorAll('text'));
          for (const label of labels) {
            const box = label.getBBox();
            if (box.x < 0 || box.x + box.width > svg.viewBox.baseVal.width ||
                box.y < 0 || box.y + box.height > svg.viewBox.baseVal.height) {
              throw Error('Clipped label ' + label.textContent);
            }
          }
          for (const pitch of [first, second]) {
            const name = pitch.textContent.replace(' Fastball', '');
            if (!labels.some(label => label.textContent === name)) throw Error('Missing ' + name);
          }
          if (svg.querySelectorAll('.flight-line').length !== 2) throw Error('Missing path');
          count++;
        }
      }
    }
    return count;
  });
  assert.equal(checked, 180);
  await page.fill('#glossary-search', 'chase rate');
  await page.waitForFunction(() => document.querySelector('#glossary-status').textContent.includes('found'));
  assert.match(await page.locator('.glossary-item:visible dt').first().innerText(), /Chase Rate/);
  await page.click('.sz-pitch-btn[data-pitch="slider"]');
  assert.equal(await page.locator('.sz-cell .heat-overlay.active').count(), 9);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width, 'px passed', checked, 'comparison views');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const width of [320, 390, 1280]) await checkPage(browser, width);
  } finally {
    await browser.close();
  }
})();
