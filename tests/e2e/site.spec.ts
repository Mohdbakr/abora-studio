import { expect, test, type Page } from '@playwright/test';

async function openMenuIfCollapsed(page: Page) {
  const toggle = page.locator('[data-menu-toggle]');
  if (await toggle.isVisible()) {
    // No auto-scroll: the toggle is in the sticky header and always on screen.
    await toggle.evaluate((b: HTMLButtonElement) => b.click());
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  }
}

test.describe('routing', () => {
  test('root opens the Arabic homepage directly, without redirecting', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://aborastudio.com/ar/');
  });

  test('root stays Arabic for a returning English reader, and English is one click away', async ({ page }) => {
    await page.goto('/en/');
    await page.goto('/');
    await expect(page).not.toHaveURL(/\/en\//);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('a[data-lang-switch="en"]').first()).toHaveAttribute('href', /\/en\/$/);
  });

  test('root works without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('#listen')).toBeAttached();
    await context.close();
  });

  for (const [path, lang, dir] of [
    ['/ar/', 'ar', 'rtl'],
    ['/en/', 'en', 'ltr'],
  ] as const) {
    test(`${path} loads directly, survives refresh, and has lang/dir`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('html')).toHaveAttribute('dir', dir);
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }

  test('language routes without a trailing slash redirect', async ({ page }) => {
    await page.goto('/en');
    await expect(page).toHaveURL(/\/en\/$/);
  });

  test('unknown pages return the bilingual 404', async ({ page }) => {
    const response = await page.goto('/en/does-not-exist/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('link', { name: /Back to the home page/ })).toBeVisible();
  });
});

test.describe('language switching', () => {
  test('keeps the current section', async ({ page }) => {
    await page.goto('/ar/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(async () => {
      await document.fonts.ready;
      document.getElementById('contact')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    // Wait until the page has registered the section the visitor is reading.
    await expect(page.locator('header [data-lang-switch="en"]')).toHaveAttribute('href', /#contact$/);
    await openMenuIfCollapsed(page);
    // Activate the link the way a visitor does, without Playwright's automatic
    // scroll-into-view (which would move the page before the click).
    await page.locator('header [data-lang-switch="en"]').evaluate((a: HTMLAnchorElement) => a.click());
    await expect(page).toHaveURL(/\/en\/#contact$/);
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });

  test('switcher is a real link with an accessible name in its language', async ({ page }) => {
    await page.goto('/en/');
    const link = page.locator('footer [data-lang-switch="ar"]');
    await expect(link).toHaveAttribute('href', /\/ar\//);
    await expect(link).toHaveAttribute('lang', 'ar');
    await expect(link).toContainText('العربية');
  });
});

test.describe('navigation', () => {
  test('section links scroll to their sections', async ({ page }) => {
    await page.goto('/ar/');
    await openMenuIfCollapsed(page);
    await page.locator('#site-nav').getByRole('link', { name: 'استمع' }).click();
    await expect(page).toHaveURL(/#listen$/);
    await expect(page.locator('#listen h2')).toBeInViewport();
  });

  test('skip link moves focus to main content', async ({ page }) => {
    await page.goto('/en/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  });

  test('mobile menu opens, closes with Escape and restores focus', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/en/');
    const toggle = page.locator('[data-menu-toggle]');
    await toggle.click();
    await expect(page.locator('#site-nav')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#site-nav')).toBeHidden();
    await expect(toggle).toBeFocused();
  });
});

test.describe('honest content states', () => {
  test('portfolio lists only real samples, never placeholders', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('#listen .track').first()).toBeVisible();
    await expect(page.locator('#listen audio:not([data-audio])')).toHaveCount(0);
    await expect(page.locator('#listen')).not.toContainText('Sample title');
    // Authors of the text are shown as the source, never as a client.
    await expect(page.locator('#listen')).not.toContainText('Client');
    const novel = page.locator('#listen .track', { hasText: 'Dar Al-Fasiqeen' });
    await expect(novel.locator('.track__facts')).toContainText('Text');
    await expect(novel.locator('.track__facts')).toContainText('Mohamed Sadek');
    // Ahmed confirmed the production separately (Golden Voice), so the author stays in Text.
    await expect(novel.locator('.track__facts')).toContainText('ProductionGolden Voice platform');
  });

  test('hero showreel plays the real reel, and the list copy takes over', async ({ page }) => {
    await page.goto('/ar/');
    const hero = page.locator('.hero [data-player]');
    await expect(hero.locator('[data-duration]')).toHaveText('0:58');
    await hero.locator('[data-toggle]').click();
    await expect(hero).toHaveAttribute('data-state', 'playing');
    const listed = page.locator('#listen [data-player]').first();
    await listed.locator('[data-toggle]').click();
    await expect(listed).toHaveAttribute('data-state', 'playing');
    await expect(hero).toHaveAttribute('data-state', 'paused');
  });

  test('showreel chapters jump to their excerpt and play it', async ({ page }) => {
    await page.goto('/en/');
    const reel = page.locator('[data-showreel]');
    await expect(reel.locator('[data-chapter]')).toHaveCount(5);
    const poetry = reel.getByRole('button', { name: /Poetry/ });
    await poetry.click();
    await expect(reel.locator('[data-player]')).toHaveAttribute('data-state', 'playing');
    await expect(poetry).toHaveAttribute('aria-current', 'true');
    const t = await reel.locator('audio').evaluate((a: HTMLAudioElement) => a.currentTime);
    expect(t).toBeGreaterThanOrEqual(36);
  });

  test('no audio ever autoplays', async ({ page }) => {
    await page.goto('/ar/');
    const playing = await page.evaluate(() => [...document.querySelectorAll('audio')].some((a) => !a.paused));
    expect(playing).toBe(false);
  });

  test('contact form is connected to the configured provider', async ({ page }) => {
    await page.goto('/en/');
    const form = page.locator('[data-contact-form]');
    await expect(form).toHaveAttribute('action', /^https:\/\/formspree\.io\/f\//);
    await expect(page.locator('#form-not-configured')).toHaveCount(0);
    await expect(page.locator('[data-submit]')).toBeEnabled();
    await page.goto('/ar/');
    await expect(page.locator('#cf-email')).toHaveAttribute('dir', 'ltr');
  });

  test('contact explains the process and offers a prefilled WhatsApp message in each language', async ({ page }) => {
    for (const [path, words] of [
      ['/en/', 'Arabic voice-over project'],
      ['/ar/', 'مشروع تعليق صوتي'],
    ] as const) {
      await page.goto(path);
      await expect(page.locator('#contact .process__step')).toHaveCount(5);
      const wa = page.locator('#contact [data-whatsapp]');
      await expect(wa).toBeVisible();
      const href = (await wa.getAttribute('href')) ?? '';
      expect(href.startsWith('https://wa.me/971551522026?text=')).toBe(true);
      expect(decodeURIComponent(href.split('text=')[1] ?? '')).toContain(words);
      // No validation text and no visible honeypot on first load.
      await expect(page.locator('[data-summary]')).toBeHidden();
      await expect(page.locator('[data-summary]')).toBeEmpty();
      await expect(page.locator('#contact .field__error:visible')).toHaveCount(0);
      await expect(page.locator('input[name="_gotcha"]')).not.toBeInViewport();
    }
  });

  test('contact form never reports success without a provider response', async ({ page }) => {
    await page.route('https://formspree.io/**', (route) => route.abort());
    await page.goto('/en/');
    await page.fill('#cf-name', 'Test Producer');
    await page.fill('#cf-email', 'producer@example.com');
    await page.fill('#cf-message', 'We need a 30 second Arabic voice-over.');
    await page.locator('[data-submit]').click();
    await expect(page.locator('#contact [data-status]')).toHaveText(/couldn’t connect/);
  });

  test('verified services, achievements and direct contact details are shown', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('#services .services__list h3')).toHaveCount(3);
    await expect(page.locator('.achievement')).toHaveCount(7);
    const footer = page.locator('.site-footer');
    await expect(footer.locator('a[href="mailto:bakrora@gmail.com"]').first()).toBeVisible();
    await expect(footer.locator('a[href="https://wa.me/971551522026"]').first()).toBeVisible();
    for (const name of ['Instagram', 'Facebook', 'TikTok']) {
      await expect(footer.getByRole('link', { name, exact: true })).toHaveAttribute('target', '_blank');
    }
  });
});

test.describe('social icons', () => {
  test('desktop shows the contact bar; mobile shows icons in the menu', async ({ page, isMobile }) => {
    await page.goto('/en/');
    if (isMobile) {
      await expect(page.locator('.topbar')).toBeHidden();
      await page.locator('[data-menu-toggle]').click();
      await expect(page.locator('#site-nav').getByRole('link', { name: 'Instagram', exact: true })).toBeVisible();
    } else {
      await expect(page.locator('.topbar').getByRole('link', { name: 'Instagram', exact: true })).toBeVisible();
      await expect(page.locator('#site-nav .nav-social')).toBeHidden();
    }
  });
});

test.describe('theme', () => {
  test('follows the device by default, and a chosen theme sticks across pages and languages', async ({ page, isMobile }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/en/');
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(await bg()).toBe('rgb(250, 246, 238)');
    // Footer stays dark (its black matches the logo) in any theme.
    expect(await page.locator('.site-footer').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(0, 0, 0)');

    const footerSwitch = page.locator('.site-footer [data-theme-switch]');
    await footerSwitch.scrollIntoViewIfNeeded();
    await footerSwitch.getByRole('button', { name: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await bg()).toBe('rgb(7, 6, 5)');
    await expect(footerSwitch.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');

    await page.goto('/ar/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    if (!isMobile) await expect(page.locator('.site-header [data-theme-switch]')).toBeVisible();

    await page.locator('.site-footer [data-theme-switch]').getByRole('button', { name: 'حسب جهازي' }).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.+/);
    expect(await bg()).toBe('rgb(250, 246, 238)');
  });
});

test.describe('award and membership photos', () => {
  test('open in a lightbox and close with Escape, returning focus', async ({ page }) => {
    await page.goto('/en/');
    const thumbs = page.locator('#about [data-lightbox]');
    await expect(thumbs).toHaveCount(5);
    const first = thumbs.first();
    await first.scrollIntoViewIfNeeded();
    await first.click();
    const dialog = page.locator('[data-lightbox-dialog]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toHaveAttribute('alt', /Golden Voice/);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(first).toBeFocused();
  });
});
