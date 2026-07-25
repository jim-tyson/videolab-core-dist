/**
 * Scenario 2 — Image overlay.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import { createTimeRangeSlider } from '../components/timeRangeSlider';
import { createSlider } from '../components/slider';
import {
  downloadBlob,
  outputFileNameFor,
  runExport,
} from '../util';

/** Overlay box size as a percentage of the video frame. */
const OVERLAY_WIDTH_PCT = 30;
const OVERLAY_HEIGHT_PCT = 30;
/** Padding from the video edge as a percentage of the video frame. */
const EDGE_PAD_PCT = 5;

type Position =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'middle-center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

const POSITION_OPTIONS: { id: Position; label: string }[] = [
  { id: 'top-left',      label: 'Top left' },
  { id: 'top-center',    label: 'Top center' },
  { id: 'top-right',     label: 'Top right' },
  { id: 'middle-left',   label: 'Middle left' },
  { id: 'middle-center', label: 'Middle center' },
  { id: 'middle-right',  label: 'Middle right' },
  { id: 'bottom-left',   label: 'Bottom left' },
  { id: 'bottom-center', label: 'Bottom center' },
  { id: 'bottom-right',  label: 'Bottom right' },
];

function positionToXY(p: Position): { x: number; y: number } {
  const leftX = EDGE_PAD_PCT;
  const centerX = (100 - OVERLAY_WIDTH_PCT) / 2;
  const rightX = 100 - OVERLAY_WIDTH_PCT - EDGE_PAD_PCT;
  const topY = EDGE_PAD_PCT;
  const middleY = (100 - OVERLAY_HEIGHT_PCT) / 2;
  const bottomY = 100 - OVERLAY_HEIGHT_PCT - EDGE_PAD_PCT;

  const [v, h] = p.split('-') as [string, string];
  const x = h === 'left' ? leftX : h === 'right' ? rightX : centerX;
  const y = v === 'top' ? topY : v === 'bottom' ? bottomY : middleY;
  return { x, y };
}

function buildPositionOptions(selected: Position): string {
  return POSITION_OPTIONS.map(
    (p) =>
      `<option value="${p.id}"${p.id === selected ? ' selected' : ''}>${p.label}</option>`
  ).join('');
}

/** Converts a #rrggbb hex color and 0-1 alpha into a CSS rgba() string. */
function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function renderOverlayScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Composites an image on top of the video. Pick a corner or edge
      position, use the rotation slider to angle the overlay, and use
      the range slider to choose when the overlay appears. Options are
      limited in this demo scenario, but you have complete control in
      the API to position, size, and rotate the overlay however you like.
    </p>

    <div id="ov-video-host"></div>

    <div class="field">
      <label for="ov-image">Image file</label>
      <input type="file" id="ov-image" accept="image/*" />
      <div class="file-name" id="ov-image-meta">No image loaded.</div>
    </div>

    <div class="field">
      <label for="ov-position">Position</label>
      <select id="ov-position">${buildPositionOptions('bottom-right')}</select>
    </div>

    <div id="ov-rotation-host"></div>

    <div id="ov-range-host"></div>

    <fieldset class="field group-disabled" id="ov-border-group">
      <legend>
        <label><input type="checkbox" id="ov-border-enabled" /> Border</label>
      </legend>
      <label for="ov-border-width">Width (px)</label>
      <input type="number" id="ov-border-width" min="0" max="100" value="6" disabled />
      <label for="ov-border-color">Color</label>
      <input type="color" id="ov-border-color" value="#ffffff" disabled />
      <label for="ov-border-radius">Corner radius (px)</label>
      <input type="number" id="ov-border-radius" min="0" max="400" value="24" disabled />
    </fieldset>

    <fieldset class="field group-disabled" id="ov-shadow-group">
      <legend>
        <label><input type="checkbox" id="ov-shadow-enabled" /> Shadow</label>
      </legend>
      <label for="ov-shadow-color">Color</label>
      <input type="color" id="ov-shadow-color" value="#000000" disabled />
      <label for="ov-shadow-blur">Blur (px)</label>
      <input type="number" id="ov-shadow-blur" min="0" max="200" value="24" disabled />
      <label for="ov-shadow-x">Offset X (px)</label>
      <input type="number" id="ov-shadow-x" min="-200" max="200" value="12" disabled />
      <label for="ov-shadow-y">Offset Y (px)</label>
      <input type="number" id="ov-shadow-y" min="-200" max="200" value="12" disabled />
      <label for="ov-shadow-spread">Spread (px)</label>
      <input type="number" id="ov-shadow-spread" min="-200" max="200" value="0" disabled />
      <label for="ov-shadow-intensity">Intensity</label>
      <input type="number" id="ov-shadow-intensity" min="0" max="5" step="0.5" value="1" disabled />
    </fieldset>

    <button class="action" id="ov-export" disabled>Export with overlay</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;
  let imageFile: File | null = null;

  const imageInput = host.querySelector<HTMLInputElement>('#ov-image')!;
  const imageMeta = host.querySelector<HTMLDivElement>('#ov-image-meta')!;
  const positionSelect = host.querySelector<HTMLSelectElement>('#ov-position')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#ov-export')!;
  const borderWidthInput = host.querySelector<HTMLInputElement>('#ov-border-width')!;
  const borderColorInput = host.querySelector<HTMLInputElement>('#ov-border-color')!;
  const borderRadiusInput = host.querySelector<HTMLInputElement>('#ov-border-radius')!;
  const shadowColorInput = host.querySelector<HTMLInputElement>('#ov-shadow-color')!;
  const shadowBlurInput = host.querySelector<HTMLInputElement>('#ov-shadow-blur')!;
  const shadowXInput = host.querySelector<HTMLInputElement>('#ov-shadow-x')!;
  const shadowYInput = host.querySelector<HTMLInputElement>('#ov-shadow-y')!;
  const shadowSpreadInput = host.querySelector<HTMLInputElement>('#ov-shadow-spread')!;
  const shadowIntensityInput = host.querySelector<HTMLInputElement>('#ov-shadow-intensity')!;

  const borderGroup = host.querySelector<HTMLFieldSetElement>('#ov-border-group')!;
  const borderEnabled = host.querySelector<HTMLInputElement>('#ov-border-enabled')!;
  const shadowGroup = host.querySelector<HTMLFieldSetElement>('#ov-shadow-group')!;
  const shadowEnabled = host.querySelector<HTMLInputElement>('#ov-shadow-enabled')!;

  // enables/disables all inputs inside a group based on its toggle checkbox
  function bindGroupToggle(
    group: HTMLFieldSetElement,
    toggle: HTMLInputElement,
    inputs: HTMLInputElement[]
  ): void {
    const sync = (): void => {
      const on = toggle.checked;
      for (const input of inputs) {
        input.disabled = !on;
      }
      group.classList.toggle('group-disabled', !on);
    };
    toggle.addEventListener('change', sync);
    sync();
  }

  bindGroupToggle(borderGroup, borderEnabled, [
    borderWidthInput,
    borderColorInput,
    borderRadiusInput,
  ]);
  bindGroupToggle(shadowGroup, shadowEnabled, [
    shadowColorInput,
    shadowBlurInput,
    shadowXInput,
    shadowYInput,
    shadowSpreadInput,
    shadowIntensityInput,
  ]);
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  const rotationSlider = createSlider({
    label: 'Rotation',
    min: -180,
    max: 180,
    step: 1,
    value: 0,
    format: (v) => `${v}\u00b0`,
  });
  host.querySelector<HTMLDivElement>('#ov-rotation-host')!.replaceWith(rotationSlider.element);

  const range = createTimeRangeSlider({
    label: 'Overlay visible range',
  });
  host.querySelector<HTMLDivElement>('#ov-range-host')!.replaceWith(range.element);

  function refreshButton(): void {
    exportBtn.disabled = !(videoFile && videoDetails && imageFile);
  }

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'ov',
    onChange: ({ file: f, details: d }) => {
      videoFile = f;
      videoDetails = d;
      exportEstimate.update(d);
      if (f && d) {
        range.setDuration(d.duration);
        // Default: overlay covers the second half of the video.
        range.setRange(Math.floor(d.duration / 2), d.duration);
      } else {
        range.setDuration(0);
      }
      refreshButton();
    },
  });
  host.querySelector<HTMLDivElement>('#ov-video-host')!.replaceWith(picker.element);
  range.bindPreview(picker);

  imageInput.addEventListener('change', () => {
    const picked = imageInput.files?.[0];
    if (!picked) {
      imageFile = null;
      imageMeta.textContent = 'No image loaded.';
    } else {
      imageFile = picked;
      imageMeta.textContent = `${picked.name} (${(picked.size / 1024).toFixed(1)} KB)`;
    }
    refreshButton();
  });

  exportBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails || !imageFile) return;
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Overlay sample');

      // Add the source video to the timeline.
      composer.addVideoMedia(
        videoFile.name,
        videoFile.size,
        0,
        videoDetails.duration,
        videoDetails,
        videoFile,
        videoFile.type || 'video/mp4'
      );

      const overlayStartMs = range.startMs;
      const overlayDurationMs = Math.max(0, range.endMs - range.startMs);
      const { x, y } = positionToXY(positionSelect.value as Position);

      // Border and shadow are expressed in output video pixels. Each group is
      // only passed to the operation when its enable checkbox is checked.
      const border = borderEnabled.checked
        ? {
            width: Number(borderWidthInput.value),
            color: borderColorInput.value,
            radius: Number(borderRadiusInput.value),
          }
        : undefined;
      const shadow = shadowEnabled.checked
        ? {
            color: hexToRgba(shadowColorInput.value, 0.6),
            blur: Number(shadowBlurInput.value),
            offsetX: Number(shadowXInput.value),
            offsetY: Number(shadowYInput.value),
            spread: Number(shadowSpreadInput.value),
            intensity: Number(shadowIntensityInput.value),
          }
        : undefined;

      composer.addImageMedia(
        imageFile.name,
        imageFile.size,
        imageFile,
        overlayStartMs,
        overlayDurationMs,
        x,
        y,
        OVERLAY_WIDTH_PCT,
        OVERLAY_HEIGHT_PCT,
        /* zIndex */ 1,
        imageFile.type || 'image/png',
        /* effectType */ undefined,
        border,
        shadow,
        rotationSlider.value || undefined
      );

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(
        composer,
        (p) =>
          statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'overlay');
      downloadBlob(blob, fileName);
      statusBar.setStatus(`Done. Saved ${fileName} (${(blob.size / 1024 / 1024).toFixed(2)} MB).`);
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}

