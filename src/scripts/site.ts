import { initAudioPlayers } from './audio-player';
import { initContactForm } from './contact-form';
import { LANG_STORAGE_KEY } from '../utils/i18n';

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
  a.addEventListener('click', () => {
    applyCurrent(); // make sure the link carries the section being read right now
    try {
      localStorage.setItem(LANG_STORAGE_KEY, a.dataset['langSwitch'] ?? '');
    } catch {
      /* storage unavailable: the link still works */
    }
  }),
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

/* ---------- Portfolio filters ---------- */
const filters = document.querySelector<HTMLElement>('[data-filters]');
if (filters) {
  filters.hidden = false;
  const buttons = [...filters.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const tracks = [...document.querySelectorAll<HTMLElement>('.track[data-category]')];
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const value = b.dataset['filter'];
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      tracks.forEach((t) => {
        t.hidden = value !== 'all' && t.dataset['category'] !== value;
        if (!t.hidden) t.classList.add('is-visible');
      });
    }),
  );
}

/* ---------- Audio + contact ---------- */
initAudioPlayers();
document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach(initContactForm);
