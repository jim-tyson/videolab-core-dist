/**
 * Video file picker component.
 *
 * Renders a labeled file input plus a metadata line. When the user picks a
 * file, the picker loads `VideoDetails` via the appropriate demuxer and
 * notifies an `onChange` callback. While metadata is loading or after a
 * failure, `file` and `details` are both null.
 */

import type { VideoDetails } from '@videolab/core';
import { formatMs, loadVideoMetadata } from '../util';

export interface VideoPicker {
  /** Root DOM node to append into the scenario. */
  element: HTMLElement;
  /** Currently picked file, or null. */
  readonly file: File | null;
  /** Demuxed details for the picked file, or null. */
  readonly details: VideoDetails | null;
}

export interface VideoPickerOptions {
  label: string;
  /** Unique id prefix for the input element (avoid collisions across pickers). */
  idPrefix: string;
  onChange: (file: File | null, details: VideoDetails | null) => void;
}

export function createVideoPicker(options: VideoPickerOptions): VideoPicker {
  const wrapper = document.createElement('div');
  wrapper.className = 'field';

  const label = document.createElement('label');
  const inputId = `${options.idPrefix}-file`;
  label.htmlFor = inputId;
  label.textContent = options.label;
  wrapper.appendChild(label);

  const input = document.createElement('input');
  input.type = 'file';
  input.id = inputId;
  input.accept = 'video/*';
  wrapper.appendChild(input);

  const meta = document.createElement('div');
  meta.className = 'file-name';
  meta.textContent = 'No file loaded.';
  wrapper.appendChild(meta);

  const picker: VideoPicker = {
    element: wrapper,
    file: null,
    details: null,
  };

  input.addEventListener('change', async () => {
    const picked = input.files?.[0] ?? null;
    if (!picked) {
      (picker as { file: File | null }).file = null;
      (picker as { details: VideoDetails | null }).details = null;
      meta.textContent = 'No file loaded.';
      options.onChange(null, null);
      return;
    }
    meta.textContent = `Loading ${picked.name}…`;
    try {
      const details = await loadVideoMetadata(picked);
      (picker as { file: File | null }).file = picked;
      (picker as { details: VideoDetails | null }).details = details;
      meta.textContent = `${picked.name} — ${details.videoWidth}×${details.videoHeight}, ${formatMs(
        details.duration
      )}`;
      options.onChange(picked, details);
    } catch (err) {
      (picker as { file: File | null }).file = null;
      (picker as { details: VideoDetails | null }).details = null;
      meta.textContent = `Failed to read video: ${(err as Error).message}`;
      options.onChange(null, null);
    }
  });

  return picker;
}
