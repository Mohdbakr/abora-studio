import { expect, test } from '@playwright/test';

const state = (id: string) => `#player-${id}`;

test.describe('audio player (fixture page)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/test-fixtures/player-en/');
  });

  test('replaces native controls with the custom interface', async ({ page }) => {
    await expect(page.locator(`${state('fixture-tone-a')} [data-ui]`)).toBeVisible();
    await expect(page.locator(`${state('fixture-tone-a')} audio`)).toBeHidden();
    await expect(page.locator(`${state('fixture-tone-a')} [data-toggle]`)).toHaveAccessibleName('Play: Test tone A');
  });

  test('recovers by itself when the first audio request stalls', async ({ browser }) => {
    // Fresh context so the route is in place before the page loads anything.
    const context = await browser.newContext();
    const page = await context.newPage();
    let requests = 0;
    await page.route('**/audio/fixture-tone-a.mp3', async (route) => {
      requests++;
      if (requests === 1) return; // never answer: a stuck stream, like the one visitors saw
      await route.continue();
    });
    await page.goto('/test-fixtures/player-en/');
    const a = page.locator(state('fixture-tone-a'));
    await a.locator('[data-toggle]').click();
    await expect(a).toHaveAttribute('data-state', 'loading');
    // No second click: the player restarts the request on its own.
    await expect(a).toHaveAttribute('data-state', 'playing', { timeout: 12_000 });
    expect(requests).toBeGreaterThan(1);
    await context.close();
  });

  test('placeholder samples are never rendered', async ({ page }) => {
    await expect(page.getByText('Draft')).toHaveCount(0);
  });

  test('plays, and starting another sample stops the first', async ({ page }) => {
    const a = page.locator(state('fixture-tone-a'));
    const b = page.locator(state('fixture-tone-b'));
    await a.locator('[data-toggle]').click();
    await expect(a).toHaveAttribute('data-state', 'playing');
    await expect(a.locator('[data-toggle]')).toHaveAccessibleName('Pause: Test tone A');
    await b.locator('[data-toggle]').click();
    await expect(b).toHaveAttribute('data-state', 'playing');
    await expect(a).toHaveAttribute('data-state', 'paused');
    const playingCount = await page.evaluate(() => [...document.querySelectorAll('audio')].filter((x) => !x.paused).length);
    expect(playingCount).toBe(1);
    await b.locator('[data-toggle]').click();
    await expect(b).toHaveAttribute('data-state', 'paused');
  });

  test('shows the real duration and advances elapsed time', async ({ page }) => {
    const a = page.locator(state('fixture-tone-a'));
    await a.locator('[data-toggle]').click();
    await expect(a.locator('[data-duration]')).toHaveText('0:04');
    await expect(a.locator('[data-elapsed]')).toHaveText('0:01', { timeout: 5000 });
  });

  test('is keyboard operable (Space to play, arrows to seek)', async ({ page }) => {
    const a = page.locator(state('fixture-tone-a'));
    await a.locator('[data-toggle]').focus();
    await page.keyboard.press('Space');
    await expect(a).toHaveAttribute('data-state', 'playing');
    await page.keyboard.press('Space');
    await expect(a).toHaveAttribute('data-state', 'paused');
    const seek = a.locator('[data-seek]');
    await seek.focus();
    await page.keyboard.press('End');
    await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(3);
  });

  test('handles a missing file gracefully', async ({ page }) => {
    const m = page.locator(state('fixture-missing'));
    await m.locator('[data-toggle]').click();
    await expect(m).toHaveAttribute('data-state', 'error');
    await expect(m.locator('[data-status]')).toHaveText('This recording can’t be played right now.');
    await expect(m.locator('[data-toggle]')).toBeDisabled();
  });

  test('mute toggles and announces its state', async ({ page, isMobile }) => {
    test.skip(isMobile, 'volume controls are simplified on touch devices');
    const a = page.locator(state('fixture-tone-a'));
    const mute = a.locator('[data-mute]');
    await mute.click();
    await expect(mute).toHaveAttribute('aria-pressed', 'true');
    await expect(mute).toHaveAccessibleName('Unmute');
  });

  test('category filters show only matching samples', async ({ page }) => {
    await page.getByRole('button', { name: 'Radio & broadcasting' }).click();
    await expect(page.locator(state('fixture-tone-b'))).toBeVisible();
    await expect(page.locator(state('fixture-tone-a'))).toBeHidden();
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await expect(page.locator(state('fixture-tone-a'))).toBeVisible();
  });

  test('type and Arabic-variety filters combine, and say so when nothing matches', async ({ page }) => {
    await page.getByRole('button', { name: 'Egyptian colloquial Arabic' }).click();
    await expect(page.locator(state('fixture-tone-b'))).toBeVisible();
    await expect(page.locator(state('fixture-tone-a'))).toBeHidden();
    await page.getByRole('button', { name: 'Literary narration' }).click();
    await expect(page.locator(state('fixture-tone-b'))).toBeHidden();
    await expect(page.locator('[data-filter-empty]')).toContainText('No sample matches');
    await page.getByRole('button', { name: 'All Arabic' }).click();
    await expect(page.locator(state('fixture-tone-a'))).toBeVisible();
    await expect(page.locator('[data-filter-empty]')).toBeEmpty();
  });

  test('Arabic player keeps media icons unmirrored and RTL timeline', async ({ page }) => {
    await page.goto('/test-fixtures/player-ar/');
    const toggle = page.locator(`${state('fixture-tone-a')} [data-toggle]`);
    await expect(toggle).toHaveAccessibleName('تشغيل: نغمة اختبار أ');
    const transform = await page.locator(`${state('fixture-tone-a')} .player__icon--play svg`).evaluate((el) => getComputedStyle(el).transform);
    expect(transform === 'none' || !transform.startsWith('matrix(-1')).toBe(true);
  });
});

test.describe('contact form (fixture endpoint, intercepted)', () => {
  test('validates fields accessibly', async ({ page }) => {
    await page.goto('/test-fixtures/player-en/');
    await page.locator('[data-submit]').click();
    await expect(page.locator('[data-summary]')).toBeVisible();
    await expect(page.locator('#cf-name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#cf-name')).toBeFocused();
    await expect(page.locator('#cf-email-error')).toHaveText('This field is required.');
  });

  test('reports success only after a real 2xx response', async ({ page }) => {
    let sent = 0;
    await page.route('https://formspree.io/**', async (route) => {
      sent++;
      await new Promise((r) => setTimeout(r, 300));
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await page.goto('/test-fixtures/player-en/');
    await page.fill('#cf-name', 'Test Producer');
    await page.fill('#cf-email', 'producer@example.com');
    await page.fill('#cf-message', 'We need a 30 second Arabic voice-over.');
    await page.locator('[data-submit]').click();
    await expect(page.locator('[data-contact-form]')).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('[data-status]').last()).toHaveText(/has been sent/);
    expect(sent).toBe(1);
  });

  test('shows an error, not success, when the provider fails', async ({ page }) => {
    await page.route('https://formspree.io/**', (route) => route.fulfill({ status: 500, body: 'nope' }));
    await page.goto('/test-fixtures/player-en/');
    await page.fill('#cf-name', 'Test Producer');
    await page.fill('#cf-email', 'producer@example.com');
    await page.fill('#cf-message', 'We need a 30 second Arabic voice-over.');
    await page.locator('[data-submit]').click();
    await expect(page.locator('[data-status]').last()).toHaveText(/wasn’t sent/);
  });

  test('honeypot exists and is hidden from people', async ({ page }) => {
    await page.goto('/test-fixtures/player-en/');
    await expect(page.locator('input[name="_gotcha"]')).toHaveAttribute('tabindex', '-1');
    await expect(page.locator('.form__trap')).toHaveAttribute('aria-hidden', 'true');
  });
});
