import { initAudioPlayers } from './audio-player';
import { initContactForm } from './contact-form';
import { initShowreel } from './showreel';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Header: solid background once the page scrolls ---------- */
const header = document.querySelector<HTMLElement>('[data-header]');
if (header) {
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- Mobile menu (disclosure pattern) ---------- */
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const nav = document.querySelector<HTMLElement>('[data-nav]');
if (toggle && nav) {
  const label = toggle.querySelector<HTMLElement>('[data-menu-label]');
  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (label) label.textContent = (open ? toggle.dataset['labelClose'] : toggle.dataset['labelOpen']) ?? '';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => {
    const link = (e.target as HTMLElement).closest('a');
    // Section links close the menu; the language link leaves the page anyway, and
    // closing first would let the page scroll and change the remembered section.
    if (link && !link.hasAttribute('data-lang-switch')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 60.01rem)').addEventListener('change', (m) => m.matches && setOpen(false));
}

/* ---------- Current section: nav highlight + language switch keeps your place ---------- */
const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')];
const switchers = [...document.querySelectorAll<HTMLAnchorElement>('[data-lang-switch]')];
let current = location.hash.slice(1) || 'top';

const applyCurrent = () => {
  navLinks.forEach((a) => {
    if (a.dataset['navLink'] === current) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  switchers.forEach((a) => {
    const url = new URL(a.href);
    url.hash = current && current !== 'top' ? current : '';
    a.href = url.toString();
  });
};

// The current section is the last one whose top has passed 40% of the viewport;
// at the very bottom of the page it is always the last section (Contact).
const computeCurrent = () => {
  // While the mobile menu is open the page behind it is frozen: keep the section
  // the visitor was reading, so the language switch inside the menu returns them there.
  if (!sections.length || document.querySelector('[data-nav].is-open')) return;
  const line = window.innerHeight * 0.4;
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  let next = sections[0]?.dataset['section'] ?? 'top';
  if (atBottom) next = sections[sections.length - 1]?.dataset['section'] ?? next;
  else for (const s of sections) if (s.getBoundingClientRect().top <= line) next = s.dataset['section'] ?? next;
  if (next !== current) {
    current = next;
    applyCurrent();
  }
};
let ticking = false;
window.addEventListener(
  'scroll',
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      computeCurrent();
    });
  },
  { passive: true },
);
window.addEventListener('resize', computeCurrent, { passive: true });
computeCurrent();
applyCurrent();

switchers.forEach((a) =>
  // Make sure the link carries the section being read right now.
  a.addEventListener('click', applyCurrent),
);

/* ---------- Gentle reveal on scroll ---------- */
const revealables = document.querySelectorAll<HTMLElement>('[data-reveal]');
if (!reduceMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  revealables.forEach((el) => io.observe(el));
} else {
  revealables.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- Portfolio filters: type of work × variety of Arabic ---------- */
const filters = document.querySelector<HTMLElement>('[data-filters]');
if (filters) {
  filters.hidden = false;
  const tracks = [...document.querySelectorAll<HTMLElement>('.track[data-category]')];
  const empty = filters.querySelector<HTMLElement>('[data-filter-empty]');
  const chosen: Record<string, string> = { category: 'all', variety: 'all' };
  const apply = () => {
    let shown = 0;
    tracks.forEach((t) => {
      const match = Object.entries(chosen).every(([key, value]) => value === 'all' || t.dataset[key] === value);
      t.hidden = !match;
      if (match) {
        shown++;
        t.classList.add('is-visible');
      }
    });
    if (empty) empty.textContent = shown > 0 ? '' : (empty.dataset['message'] ?? '');
  };
  filters.querySelectorAll<HTMLElement>('[data-filter-group]').forEach((group) => {
    const key = group.dataset['filterGroup'] ?? '';
    const buttons = [...group.querySelectorAll<HTMLButtonElement>('[data-filter]')];
    buttons.forEach((b) =>
      b.addEventListener('click', () => {
        chosen[key] = b.dataset['filter'] ?? 'all';
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        apply();
      }),
    );
  });
}

/* ---------- Theme: device (default), light or dark ---------- */
const THEME_KEY = 'abora-theme';
const themeSwitches = [...document.querySelectorAll<HTMLElement>('[data-theme-switch]')];
const currentTheme = () => document.documentElement.dataset['theme'] ?? 'system';
const syncThemeButtons = () => {
  const value = currentTheme();
  themeSwitches.forEach((g) =>
    g.querySelectorAll<HTMLButtonElement>('[data-theme-value]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset['themeValue'] === value))),
  );
};
themeSwitches.forEach((g) => {
  g.hidden = false;
  g.addEventListener('click', (e) => {
    const button = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-theme-value]');
    if (!button) return;
    const value = button.dataset['themeValue'] ?? 'system';
    if (value === 'system') delete document.documentElement.dataset['theme'];
    else document.documentElement.dataset['theme'] = value;
    try {
      if (value === 'system') localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, value);
    } catch {
      /* storage unavailable: the choice still applies to this page */
    }
    syncThemeButtons();
  });
});
syncThemeButtons();

/* ---------- Award and membership photos: open in a lightbox ---------- */
const lightbox = document.querySelector<HTMLDialogElement>('[data-lightbox-dialog]');
const lightboxImg = lightbox?.querySelector<HTMLImageElement>('[data-lightbox-img]');
if (lightbox && lightboxImg && typeof lightbox.showModal === 'function') {
  let opener: HTMLElement | null = null;
  document.querySelectorAll<HTMLAnchorElement>('[data-lightbox]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      opener = a;
      lightboxImg.src = a.href;
      lightboxImg.alt = a.dataset['alt'] ?? '';
      lightbox.showModal();
    }),
  );
  lightbox.querySelector('[data-lightbox-close]')?.addEventListener('click', () => lightbox.close());
  // Click on the backdrop closes; Escape is handled by <dialog> itself.
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => opener?.focus());
}

/* ---------- Audio + contact ---------- */
initAudioPlayers();
initShowreel();
document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach(initContactForm);
