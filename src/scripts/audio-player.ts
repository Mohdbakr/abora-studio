import { formatTime } from '../utils/time';

type State = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

interface Labels {
  play: string;
  pause: string;
  mute: string;
  unmute: string;
  loading: string;
  error: string;
}

const players = new Set<HTMLAudioElement>();

/** Only one sample may play at a time: starting one pauses every other. */
function pauseOthers(current: HTMLAudioElement) {
  for (const audio of players) {
    if (audio !== current && !audio.paused) audio.pause();
  }
}

function setupPlayer(root: HTMLElement) {
  const audio = root.querySelector<HTMLAudioElement>('[data-audio]');
  const ui = root.querySelector<HTMLElement>('[data-ui]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-toggle]');
  const seek = root.querySelector<HTMLInputElement>('[data-seek]');
  const elapsedEl = root.querySelector<HTMLElement>('[data-elapsed]');
  const durationEl = root.querySelector<HTMLElement>('[data-duration]');
  const statusEl = root.querySelector<HTMLElement>('[data-status]');
  const mute = root.querySelector<HTMLButtonElement>('[data-mute]');
  const volume = root.querySelector<HTMLInputElement>('[data-volume]');
  const track = root.querySelector<HTMLElement>('.player__track');
  if (!audio || !ui || !toggle || !seek || !elapsedEl || !durationEl || !statusEl || !mute || !volume || !track) return;

  const labels = JSON.parse(root.dataset['labels'] ?? '{}') as Labels;

  // Hand over from the native controls to the custom interface.
  audio.controls = false;
  audio.hidden = true;
  ui.hidden = false;
  players.add(audio);

  let state: State = 'idle';
  let seeking = false;

  const setState = (next: State) => {
    state = next;
    root.dataset['state'] = next;
    const playing = next === 'playing' || (next === 'loading' && !audio.paused);
    toggle.setAttribute('aria-label', playing ? labels.pause : labels.play);
    toggle.disabled = next === 'error';
    statusEl.textContent = next === 'loading' ? labels.loading : next === 'error' ? labels.error : '';
    if (next === 'error') seek.disabled = true;
  };

  const knownDuration = () => (Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : Number(seek.max) || 0);

  const render = () => {
    const d = knownDuration();
    const t = audio.currentTime;
    const progress = d > 0 ? Math.min(1, t / d) : 0;
    track.style.setProperty('--progress', progress.toFixed(4));
    seek.style.setProperty('--progress', progress.toFixed(4));
    if (!seeking) seek.value = String(t);
    elapsedEl.textContent = formatTime(t) ?? '0:00';
    const total = formatTime(d > 0 ? d : null);
    if (total) durationEl.textContent = total;
    seek.setAttribute('aria-valuetext', `${formatTime(t) ?? '0:00'} / ${total ?? '--:--'}`);
  };

  const fail = () => {
    audio.pause();
    setState('error');
  };

  toggle.addEventListener('click', async () => {
    if (state === 'error') return;
    if (audio.paused) {
      pauseOthers(audio);
      if (audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) setState('loading');
      try {
        await audio.play();
      } catch (err) {
        // AbortError = interrupted by a pause() call (e.g. another sample started); not a failure.
        if (!(err instanceof DOMException && err.name === 'AbortError')) fail();
      }
    } else {
      audio.pause();
    }
  });

  audio.addEventListener('play', () => pauseOthers(audio));
  audio.addEventListener('playing', () => setState('playing'));
  audio.addEventListener('waiting', () => setState('loading'));
  audio.addEventListener('pause', () => {
    if (state !== 'error') setState(audio.ended ? 'ended' : 'paused');
  });
  audio.addEventListener('ended', () => setState('ended'));
  audio.addEventListener('timeupdate', render);
  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration)) seek.max = audio.duration.toFixed(2);
    seek.disabled = false;
    render();
  });
  audio.addEventListener('durationchange', render);
  audio.addEventListener('error', fail);
  // When every <source> fails, the error fires on the last <source>, not on <audio>.
  const sources = audio.querySelectorAll('source');
  sources[sources.length - 1]?.addEventListener('error', fail);

  // Seeking: allowed as soon as a duration is known (from the manifest or the file).
  if (Number(seek.max) > 0) seek.disabled = false;
  seek.addEventListener('input', () => {
    seeking = true;
    const value = Number(seek.value);
    const d = knownDuration();
    track.style.setProperty('--progress', d ? (value / d).toFixed(4) : '0');
    seek.style.setProperty('--progress', d ? (value / d).toFixed(4) : '0');
    elapsedEl.textContent = formatTime(value) ?? '0:00';
  });
  seek.addEventListener('change', () => {
    seeking = false;
    try {
      audio.currentTime = Number(seek.value);
    } catch {
      /* metadata not loaded yet; position will apply on next play */
    }
    render();
  });

  // Volume & mute
  const syncMute = () => {
    const muted = audio.muted || audio.volume === 0;
    mute.setAttribute('aria-pressed', String(muted));
    mute.setAttribute('aria-label', muted ? labels.unmute : labels.mute);
  };
  mute.addEventListener('click', () => {
    audio.muted = !audio.muted;
    if (!audio.muted && audio.volume === 0) {
      audio.volume = 0.8;
      volume.value = '0.8';
    }
    syncMute();
  });
  volume.addEventListener('input', () => {
    audio.volume = Number(volume.value);
    audio.muted = audio.volume === 0;
    syncMute();
  });

  setState('idle');
  render();
}

export function initAudioPlayers(scope: ParentNode = document) {
  scope.querySelectorAll<HTMLElement>('[data-player]').forEach((el) => {
    if (el.dataset['ready']) return;
    el.dataset['ready'] = 'true';
    setupPlayer(el);
  });
}
