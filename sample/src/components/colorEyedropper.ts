/**
 * Color eyedropper button.
 *
 * The native browser EyeDropper API traps input in some embedded browsers, so
 * this component samples entirely in-page instead. Clicking the button freezes
 * the current frame of a supplied video into a canvas laid exactly over the
 * video (accounting for object-fit: contain letterboxing), and clicking that
 * frozen frame samples the pixel under the cursor. Escape or a second button
 * click cancels. Because it never invokes a native modal, it can never leave
 * the browser stuck.
 */

const EYEDROPPER_SVG = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="m2 22 1-1h3l9-9" />
    <path d="M3 21v-3l9-9" />
    <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L21 6l-3 3-6-6 3-3" />
  </svg>`;

export interface ColorEyedropperOptions {
  /** Supplies the video element to sample from when the button is clicked. */
  getVideo: () => HTMLVideoElement | null | undefined;
  /** Called with the sampled color as a #rrggbb string. */
  onPick: (hex: string) => void;
  /** Optional status callback, e.g. to drive a hint label. */
  onStatus?: (message: string) => void;
}

export interface ColorEyedropper {
  /** The icon button to place in the UI. */
  element: HTMLButtonElement;
  /** Cancel an in-progress pick, if any. */
  cancel(): void;
}

export function createColorEyedropper(options: ColorEyedropperOptions): ColorEyedropper {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'action';
  button.title = 'Pick color from the video';
  button.setAttribute('aria-label', 'Pick color from the video');
  button.style.margin = '0';
  button.style.padding = '6px';
  button.style.lineHeight = '0';
  button.innerHTML = EYEDROPPER_SVG;

  let cleanup: (() => void) | null = null;

  function stop(): void {
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
  }

  button.addEventListener('click', () => {
    // a second click while picking cancels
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

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      options.onStatus?.('Could not read the video frame.');
      return;
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.style.position = 'fixed';
    canvas.style.zIndex = '9999';
    canvas.style.cursor = 'crosshair';
    canvas.style.borderRadius = '4px';
    canvas.style.boxShadow = '0 0 0 2px #0e639c';
    document.body.appendChild(canvas);
    button.setAttribute('aria-pressed', 'true');
    options.onStatus?.('Click the frame to sample (Esc to cancel).');

    // lay the frozen frame exactly over the displayed video, matching the
    // object-fit: contain letterbox so what the user clicks is what they get.
    const reposition = (): void => {
      const r = video.getBoundingClientRect();
      const scale = Math.min(r.width / canvas.width, r.height / canvas.height);
      const w = canvas.width * scale;
      const h = canvas.height * scale;
      canvas.style.left = `${r.left + (r.width - w) / 2}px`;
      canvas.style.top = `${r.top + (r.height - h) / 2}px`;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    reposition();

    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') stop();
    };

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
      const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
      const px = ctx.getImageData(
        Math.max(0, Math.min(canvas.width - 1, x)),
        Math.max(0, Math.min(canvas.height - 1, y)),
        1,
        1
      ).data;
      const toHex = (n: number) => n.toString(16).padStart(2, '0');
      const hex = `#${toHex(px[0])}${toHex(px[1])}${toHex(px[2])}`;
      options.onPick(hex);
      options.onStatus?.(`Picked ${hex}`);
      stop();
    });

    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);

    cleanup = () => {
      canvas.remove();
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
