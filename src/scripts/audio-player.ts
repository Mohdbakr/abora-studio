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
    clearWatchdog();
    audio.pause();
    setState('error');
  };

  /*
   * Stall recovery. Some browsers occasionally leave a preload="none" stream
   * stuck after the first request (the visitor sees "Loading…" until they press
   * pause and play again). If playback has not started or has stopped advancing
   * for a few seconds, restart the request from the same position, automatically.
   */
  const STALL_MS = 4000;
  const MAX_RETRIES = 2;
  let watchdog: number | undefined;
  let retries = 0;
  let lastTime = -1;
  /** True while a stalled stream is being restarted: the 'pause' that load() causes is ours, not the visitor's. */
  let restarting = false;
  const clearWatchdog = () => {
    if (watchdog !== undefined) window.clearTimeout(watchdog);
    watchdog = undefined;
  };
  const armWatchdog = () => {
    clearWatchdog();
    lastTime = audio.currentTime;
    watchdog = window.setTimeout(() => {
      watchdog = undefined;
      if (audio.paused || state === 'error') return;
      const stuck = audio.currentTime === lastTime && audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA;
      if (!stuck) return;
      if (retries >= MAX_RETRIES) return armWatchdog(); // keep waiting; the network may just be slow
      retries++;
      const resumeAt = audio.currentTime;
      restarting = true;
      audio.load(); // drops the stuck request and starts a fresh one
      if (resumeAt > 0) {
        const seekBack = () => {
          try {
            audio.currentTime = resumeAt;
          } catch {
            /* ignore */
          }
        };
        audio.addEventListener('loadedmetadata', seekBack, { once: true });
      }
      setState('loading');
      audio.play().catch((err) => {
        restarting = false;
        if (!(err instanceof DOMException && err.name === 'AbortError')) fail();
      });
      armWatchdog();
    }, STALL_MS);
  };

  toggle.addEventListener('click', async () => {
    if (state === 'error') return;
    if (audio.paused) {
      pauseOthers(audio);
      if (audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) setState('loading');
      retries = 0;
      armWatchdog();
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

  audio.addEventListener('play', () => {
    restarting = false;
    pauseOthers(audio);
  });
  audio.addEventListener('playing', () => {
    clearWatchdog();
    setState('playing');
  });
  audio.addEventListener('waiting', () => {
    setState('loading');
    armWatchdog();
  });
  audio.addEventListener('stalled', () => {
    if (!audio.paused && state === 'loading' && watchdog === undefined) armWatchdog();
  });
  audio.addEventListener('pause', () => {
    if (restarting) return;
    clearWatchdog();
    if (state !== 'error') setState(audio.ended ? 'ended' : 'paused');
  });
  audio.addEventListener('ended', () => setState('ended'));
  audio.addEventListener('timeupdate', () => {
    // Some browsers resume after buffering without firing 'playing'; time moving means it's playing.
    if (state === 'loading' && !audio.paused && audio.currentTime > 0 && audio.currentTime !== lastTime) {
      clearWatchdog();
      setState('playing');
    }
    render();
  });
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
