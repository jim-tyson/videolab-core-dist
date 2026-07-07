/**
 * Region selector button.
 *
 * Clicking the button freezes the current frame of a supplied video into a
 * canvas laid exactly over the video (accounting for object-fit: contain
 * letterboxing), then lets the user drag a rectangle over it. On release the
 * selected rectangle is reported in the video's native pixel coordinates
 * (top-left x1/y1, bottom-right x2/y2), which match the export output pixels.
 * Escape or a second button click cancels. Everything is in-page, so it can
 * never leave the browser stuck.
 */

const CROP_SVG = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 2v14a2 2 0 0 0 2 2h14" />
    <path d="M18 22V8a2 2 0 0 0-2-2H2" />
  </svg>`;

export interface Region {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface RegionSelectorOptions {
  /** Supplies the video element to draw the region over when clicked. */
  getVideo: () => HTMLVideoElement | null | undefined;
  /** Called with the selected region in the video's native pixel coordinates. */
  onSelect: (region: Region) => void;
  /** Optional status callback, e.g. to drive a hint label. */
  onStatus?: (message: string) => void;
}

export interface RegionSelector {
  /** The icon button to place in the UI. */
  element: HTMLButtonElement;
  /** Cancel an in-progress selection, if any. */
  cancel(): void;
}

export function createRegionSelector(options: RegionSelectorOptions): RegionSelector {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'action';
  button.title = 'Draw the green screen region on the video';
  button.setAttribute('aria-label', 'Draw the green screen region on the video');
  button.style.margin = '0';
  button.style.padding = '6px';
  button.style.lineHeight = '0';
  button.innerHTML = CROP_SVG;

  let cleanup: (() => void) | null = null;

  function stop(): void {
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
  }

  button.addEventListener('click', () => {
    // a second click while selecting cancels
    if (cleanup) {
      stop();
      return;
    }
    const video = options.getVideo();
    if (!video || !video.videoWidth || !video.videoHeight) {
      options.onStatus?.('Load a video and let the preview show a frame first.');
      return;
    }
    try {
      video.pause();
    } catch {
      // ignore: pausing a not-yet-playing preview can throw
    }

    const vw = video.videoWidth;
    const vh = video.videoHeight;

    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.zIndex = '9999';
    container.style.cursor = 'crosshair';
    container.style.borderRadius = '4px';
    container.style.overflow = 'hidden';
    container.style.boxShadow = '0 0 0 2px #0e639c';
    container.style.touchAction = 'none';

    const canvas = document.createElement('canvas');
    canvas.width = vw;
    canvas.height = vh;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      options.onStatus?.('Could not read the video frame.');
      return;
    }
    ctx.drawImage(video, 0, 0, vw, vh);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    // rubber-band rectangle shown while dragging
    const box = document.createElement('div');
    box.style.position = 'absolute';
    box.style.border = '1px solid #fff';
    box.style.background = 'rgba(14, 99, 156, 0.25)';
    box.style.boxShadow = '0 0 0 1px rgba(0,0,0,0.6)';
    box.style.display = 'none';
    box.style.pointerEvents = 'none';
    container.appendChild(box);

    document.body.appendChild(container);
    button.setAttribute('aria-pressed', 'true');
    options.onStatus?.('Drag a rectangle on the frame (Esc to cancel).');

    // lay the frozen frame exactly over the displayed video, matching the
    // object-fit: contain letterbox so the region maps to what the user sees.
    const reposition = (): void => {
      const r = video.getBoundingClientRect();
      const scale = Math.min(r.width / vw, r.height / vh);
      const w = vw * scale;
      const h = vh * scale;
      container.style.left = `${r.left + (r.width - w) / 2}px`;
      container.style.top = `${r.top + (r.height - h) / 2}px`;
      container.style.width = `${w}px`;
      container.style.height = `${h}px`;
    };
    reposition();

    let dragging = false;
    let startX = 0;
    let startY = 0;

    // clamp a client coordinate to a 0..1 fraction within the container
    const fraction = (client: number, origin: number, size: number): number => {
      if (size <= 0) return 0;
      return Math.max(0, Math.min(1, (client - origin) / size));
    };

    const onPointerDown = (e: PointerEvent): void => {
      const rect = container.getBoundingClientRect();
      dragging = true;
      startX = fraction(e.clientX, rect.left, rect.width);
      startY = fraction(e.clientY, rect.top, rect.height);
      box.style.display = 'block';
      box.style.left = `${startX * 100}%`;
      box.style.top = `${startY * 100}%`;
      box.style.width = '0';
      box.style.height = '0';
      container.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent): void => {
      if (!dragging) return;
      const rect = container.getBoundingClientRect();
      const curX = fraction(e.clientX, rect.left, rect.width);
      const curY = fraction(e.clientY, rect.top, rect.height);
      const left = Math.min(startX, curX);
      const top = Math.min(startY, curY);
      box.style.left = `${left * 100}%`;
      box.style.top = `${top * 100}%`;
      box.style.width = `${Math.abs(curX - startX) * 100}%`;
      box.style.height = `${Math.abs(curY - startY) * 100}%`;
    };

    const onPointerUp = (e: PointerEvent): void => {
      if (!dragging) return;
      dragging = false;
      const rect = container.getBoundingClientRect();
      const curX = fraction(e.clientX, rect.left, rect.width);
      const curY = fraction(e.clientY, rect.top, rect.height);

      // convert 0..1 fractions to native video pixels
      const x1 = Math.round(Math.min(startX, curX) * vw);
      const y1 = Math.round(Math.min(startY, curY) * vh);
      const x2 = Math.round(Math.max(startX, curX) * vw);
      const y2 = Math.round(Math.max(startY, curY) * vh);

      // ignore a zero-area selection (a plain click)
      if (x2 - x1 < 2 || y2 - y1 < 2) {
        options.onStatus?.('Selection too small, try dragging a rectangle.');
        stop();
        return;
      }

      options.onSelect({ x1, y1, x2, y2 });
      options.onStatus?.(`Region ${x1},${y1} to ${x2},${y2}`);
      stop();
    };

    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') stop();
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);

    cleanup = () => {
      container.remove();
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
      button.removeAttribute('aria-pressed');
    };
  });

  return {
    element: button,
    cancel: stop,
  };
}
