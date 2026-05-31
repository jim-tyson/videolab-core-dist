/**
 * Video file picker component.
 *
 * Renders a labeled drop target. The user can either drop a video file onto
 * the zone or click the `+` link at the bottom to open a native file picker.
 * Before a file is chosen the zone shows an empty placeholder. Once a video
 * is loaded the zone displays a `<video>` preview with metadata; the `+`
 * link and drop behavior remain so the user can replace the file.
 *
 * The picker loads `VideoDetails` via the appropriate demuxer and notifies
 * an `onChange` callback. While metadata is loading or after a failure,
 * `file` and `details` are both null.
 */

import type { VideoDetails } from '@videolab/core';
import { getCodecLabel } from '@videolab/core';
import { formatMs, loadVideoMetadata } from '../util';

export interface VideoPicker {
  /** Root DOM node to append into the scenario. */
  element: HTMLElement;
  /** Currently picked file, or null. */
  readonly file: File | null;
  /** Demuxed details for the picked file, or null. */
  readonly details: VideoDetails | null;
  /** Pause and seek the preview to the given time in ms. No-op if not loaded. */
  seekTo(ms: number): void;
}

export interface VideoPickerChange {
  file: File | null;
  details: VideoDetails | null;
}

export interface VideoPickerOptions {
  label: string;
  /** Unique id prefix for the input element (avoid collisions across pickers). */
  idPrefix: string;
  onChange: (change: VideoPickerChange) => void;
}

export function createVideoPicker(options: VideoPickerOptions): VideoPicker {
  const wrapper = document.createElement('div');
  wrapper.className = 'field';

  const inputId = `${options.idPrefix}-file`;
  const label = document.createElement('label');
  label.htmlFor = inputId;
  label.textContent = options.label;
  wrapper.appendChild(label);

  // The drop zone is the visual container. It accepts drag-and-drop and
  // wraps the empty placeholder / video preview and the `+` add link.
  const zone = document.createElement('div');
  zone.className = 'video-picker vp-empty-state';
  wrapper.appendChild(zone);

  const empty = document.createElement('div');
  empty.className = 'vp-empty';
  empty.innerHTML = `
    <div class="vp-empty-icon">&#x2B07;</div>
    <div class="vp-empty-text">Drop a video here</div>
  `;
  zone.appendChild(empty);

  // Header shown only after a video is loaded: meta on the left, close X on the right.
  const header = document.createElement('div');
  header.className = 'vp-header';
  header.style.display = 'none';

  const meta = document.createElement('div');
  meta.className = 'vp-meta';
  header.appendChild(meta);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'vp-close';
  closeBtn.setAttribute('aria-label', 'Remove video');
  closeBtn.innerHTML = '&times;';
  header.appendChild(closeBtn);

  zone.appendChild(header);

  const preview = document.createElement('video');
  preview.className = 'vp-video';
  preview.controls = true;
  preview.preload = 'metadata';
  preview.style.display = 'none';
  zone.appendChild(preview);

  const addLink = document.createElement('button');
  addLink.type = 'button';
  addLink.className = 'vp-add';
  addLink.textContent = '+ Choose video';
  zone.appendChild(addLink);

  const input = document.createElement('input');
  input.type = 'file';
  input.id = inputId;
  input.accept = 'video/*';
  input.hidden = true;
  zone.appendChild(input);

  const picker: VideoPicker = {
    element: wrapper,
    file: null,
    details: null,
    seekTo(ms: number): void {
      if (!preview.src || !Number.isFinite(ms)) return;
      try { preview.pause(); } catch {}
      const clamped = Math.max(0, ms) / 1000;
      try { preview.currentTime = clamped; } catch {}
    },
  };

  let previewUrl: string | null = null;

  function showEmpty(): void {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
    preview.removeAttribute('src');
    preview.load();
    preview.style.display = 'none';
    header.style.display = 'none';
    empty.style.display = '';
    addLink.style.display = '';
    zone.classList.add('vp-empty-state');
  }

  function showLoaded(): void {
    empty.style.display = 'none';
    addLink.style.display = 'none';
    header.style.display = '';
    preview.style.display = '';
    zone.classList.remove('vp-empty-state');
  }

  async function loadFile(picked: File): Promise<void> {
    // Show header immediately with a loading message; hide preview until ready.
    empty.style.display = 'none';
    addLink.style.display = 'none';
    header.style.display = '';
    preview.style.display = 'none';
    meta.textContent = `Loading ${picked.name}\u2026`;

    try {
      const details = await loadVideoMetadata(picked);
      (picker as { file: File | null }).file = picked;
      (picker as { details: VideoDetails | null }).details = details;

      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(picked);
      preview.src = previewUrl;
      const codecLabel = getCodecLabel(details.videoCodec);
      const codecSuffix = codecLabel ? `, ${codecLabel}` : '';
      meta.textContent =
        `${picked.name} - ${details.videoWidth}\u00D7${details.videoHeight}, ` +
        formatMs(details.duration) +
        codecSuffix;
      showLoaded();
      options.onChange({ file: picked, details });
    } catch (err) {
      (picker as { file: File | null }).file = null;
      (picker as { details: VideoDetails | null }).details = null;
      console.error('Failed to read video:', err);
      showEmpty();
      options.onChange({ file: null, details: null });
    }
  }

  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    (picker as { file: File | null }).file = null;
    (picker as { details: VideoDetails | null }).details = null;
    showEmpty();
    options.onChange({ file: null, details: null });
  });

  // Click the `+` link to open the native file picker.
  addLink.addEventListener('click', (e) => {
    e.stopPropagation();
    input.click();
  });

  // Click anywhere in the empty drop zone to open the file picker.
  zone.addEventListener('click', () => {
    if (picker.file) return;
    input.click();
  });

  input.addEventListener('change', async () => {
    const picked = input.files?.[0] ?? null;
    // Reset the input so picking the same file twice still fires change.
    input.value = '';
    if (!picked) return;
    await loadFile(picked);
  });

  // Drag-and-drop handlers.
  function isVideoDrag(e: DragEvent): boolean {
    if (!e.dataTransfer) return false;
    return Array.from(e.dataTransfer.items).some(
      (item) => item.kind === 'file' && item.type.startsWith('video/')
    );
  }

  zone.addEventListener('dragenter', (e) => {
    if (!isVideoDrag(e)) return;
    e.preventDefault();
    zone.classList.add('vp-dragover');
  });
  zone.addEventListener('dragover', (e) => {
    if (!isVideoDrag(e)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    zone.classList.add('vp-dragover');
  });
  zone.addEventListener('dragleave', (e) => {
    // Only clear when leaving the zone itself, not its children.
    if (e.target === zone) zone.classList.remove('vp-dragover');
  });
  zone.addEventListener('drop', async (e) => {
    e.preventDefault();
    zone.classList.remove('vp-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('video/')) {
      await loadFile(file);
    }
  });

  return picker;
}
