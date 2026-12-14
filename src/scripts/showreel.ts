/**
 * Showreel chapters: each button jumps the reel to that excerpt and plays it,
 * and the button of the excerpt being heard is marked aria-current.
 */
export function initShowreel(scope: ParentNode = document): void {
  scope.querySelectorAll<HTMLElement>('[data-showreel]').forEach((root) => {
    const audio = root.querySelector<HTMLAudioElement>('[data-audio]');
    const toggle = root.querySelector<HTMLButtonElement>('[data-toggle]');
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-chapter]')];
    if (!audio || !toggle || buttons.length === 0) return;
    const starts = buttons.map((b) => Number(b.dataset.chapter) || 0);

    const mark = () => {
      const t = audio.currentTime;
      let current = 0;
      starts.forEach((s, i) => {
        if (t >= s) current = i;
      });
      buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === current && (t > 0 || !audio.paused))));
    };

    buttons.forEach((button, i) => {
      button.addEventListener('click', () => {
        const go = () => {
          audio.currentTime = starts[i] ?? 0;
          mark();
        };
        if (audio.readyState >= 1) go();
        else audio.addEventListener('loadedmetadata', go, { once: true });
        if (audio.paused) toggle.click();
      });
    });

    audio.addEventListener('timeupdate', mark);
    audio.addEventListener('ended', () => buttons.forEach((b) => b.setAttribute('aria-current', 'false')));
  });
}
