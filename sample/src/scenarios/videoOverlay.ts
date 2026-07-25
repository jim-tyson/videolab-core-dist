/**
 * Scenario 7 — Video overlay (picture-in-picture).
 *
 * Composites a second video on top of a base video. The user picks a
 * base video and an overlay video, chooses where on the base timeline
 * the overlay appears (dual-head range slider), and picks an anchor
 * position from a 3x3 grid (top/middle/bottom × left/center/right).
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

const OVERLAY_HEAD_MARGIN_MS = 1000;
const OVERLAY_TAIL_MARGIN_MS = 1000;
/** Overlay box size as a percentage of the base video frame. */
const OVERLAY_SIZE_PCT = 25;
/** Padding from the base video edge as a percentage of the frame. */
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
  const centerX = (100 - OVERLAY_SIZE_PCT) / 2;
  const rightX = 100 - OVERLAY_SIZE_PCT - EDGE_PAD_PCT;
  const topY = EDGE_PAD_PCT;
  const middleY = (100 - OVERLAY_SIZE_PCT) / 2;
  const bottomY = 100 - OVERLAY_SIZE_PCT - EDGE_PAD_PCT;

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

export function renderVideoOverlayScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Composites a second video on top of a base video. Pick a base
      video and an overlay video, choose a corner or edge position,
      use the rotation slider to angle the overlay, and use the range
      slider to choose when the overlay appears. In this demo scenario,
      the overlay is sized to ${OVERLAY_SIZE_PCT}% of the base video, but
      you have complete control in the API to position, size, and rotate
      the overlay however you like.
    </p>

    <div id="vov-base-host"></div>
    <div id="vov-overlay-host"></div>

    <div class="field">
      <label for="vov-position">Position</label>
      <select id="vov-position">${buildPositionOptions('top-left')}</select>
    </div>

    <div id="vov-rotation-host"></div>

    <div id="vov-range-host"></div>

    <fieldset class="field group-disabled" id="vov-border-group">
      <legend>
        <label><input type="checkbox" id="vov-border-enabled" /> Border</label>
      </legend>
      <label for="vov-border-width">Width (px)</label>
      <input type="number" id="vov-border-width" min="0" max="100" value="6" disabled />
      <label for="vov-border-color">Color</label>
      <input type="color" id="vov-border-color" value="#ffffff" disabled />
      <label for="vov-border-radius">Corner radius (px)</label>
      <input type="number" id="vov-border-radius" min="0" max="400" value="24" disabled />
    </fieldset>

    <fieldset class="field group-disabled" id="vov-shadow-group">
      <legend>
        <label><input type="checkbox" id="vov-shadow-enabled" /> Shadow</label>
      </legend>
      <label for="vov-shadow-color">Color</label>
      <input type="color" id="vov-shadow-color" value="#000000" disabled />
      <label for="vov-shadow-blur">Blur (px)</label>
      <input type="number" id="vov-shadow-blur" min="0" max="200" value="24" disabled />
      <label for="vov-shadow-x">Offset X (px)</label>
      <input type="number" id="vov-shadow-x" min="-200" max="200" value="12" disabled />
      <label for="vov-shadow-y">Offset Y (px)</label>
      <input type="number" id="vov-shadow-y" min="-200" max="200" value="12" disabled />
      <label for="vov-shadow-spread">Spread (px)</label>
      <input type="number" id="vov-shadow-spread" min="-200" max="200" value="0" disabled />
      <label for="vov-shadow-intensity">Intensity</label>
      <input type="number" id="vov-shadow-intensity" min="0" max="5" step="0.5" value="1" disabled />
    </fieldset>

    <button class="action" id="vov-export" disabled>Export with video overlay</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let baseFile: File | null = null;
  let baseDetails: VideoDetails | null = null;
  let overlayFile: File | null = null;
  let overlayDetails: VideoDetails | null = null;

  const positionSelect = host.querySelector<HTMLSelectElement>('#vov-position')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#vov-export')!;
  const borderWidthInput = host.querySelector<HTMLInputElement>('#vov-border-width')!;
  const borderColorInput = host.querySelector<HTMLInputElement>('#vov-border-color')!;
  const borderRadiusInput = host.querySelector<HTMLInputElement>('#vov-border-radius')!;
  const shadowColorInput = host.querySelector<HTMLInputElement>('#vov-shadow-color')!;
  const shadowBlurInput = host.querySelector<HTMLInputElement>('#vov-shadow-blur')!;
  const shadowXInput = host.querySelector<HTMLInputElement>('#vov-shadow-x')!;
  const shadowYInput = host.querySelector<HTMLInputElement>('#vov-shadow-y')!;
  const shadowSpreadInput = host.querySelector<HTMLInputElement>('#vov-shadow-spread')!;
  const shadowIntensityInput = host.querySelector<HTMLInputElement>('#vov-shadow-intensity')!;

  const borderGroup = host.querySelector<HTMLFieldSetElement>('#vov-border-group')!;
  const borderEnabled = host.querySelector<HTMLInputElement>('#vov-border-enabled')!;
  const shadowGroup = host.querySelector<HTMLFieldSetElement>('#vov-shadow-group')!;
  const shadowEnabled = host.querySelector<HTMLInputElement>('#vov-shadow-enabled')!;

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
  host.querySelector<HTMLDivElement>('#vov-rotation-host')!.replaceWith(rotationSlider.element);

  const range = createTimeRangeSlider({
    label: 'Overlay visible range (base timeline)',
  });
  host.querySelector<HTMLDivElement>('#vov-range-host')!.replaceWith(range.element);

  function refreshButton(): void {
    exportBtn.disabled = !(baseFile && baseDetails && overlayFile && overlayDetails);
  }

  const basePicker = createVideoPicker({
    label: 'Base video',
    idPrefix: 'vov-base',
    onChange: ({ file: f, details: d }) => {
      baseFile = f;
      baseDetails = d;
      exportEstimate.update(d);
      if (f && d) {
        range.setDuration(d.duration);
        // Default: overlay starts 1s in, ends 1s before the base ends.
        const start = Math.min(OVERLAY_HEAD_MARGIN_MS, Math.max(0, d.duration - 100));
        const end = Math.max(start + 100, d.duration - OVERLAY_TAIL_MARGIN_MS);
        range.setRange(start, end);
      } else {
        range.setDuration(0);
      }
      refreshButton();
    },
  });
  host.querySelector<HTMLDivElement>('#vov-base-host')!.replaceWith(basePicker.element);
  range.bindPreview(basePicker);

  const overlayPicker = createVideoPicker({
    label: 'Overlay video',
    idPrefix: 'vov-ov',
    onChange: ({ file: f, details: d }) => {
      overlayFile = f;
      overlayDetails = d;
      refreshButton();
    },
  });
  host.querySelector<HTMLDivElement>('#vov-overlay-host')!.replaceWith(overlayPicker.element);

  exportBtn.addEventListener('click', async () => {
    if (!baseFile || !baseDetails || !overlayFile || !overlayDetails) return;
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Video overlay sample');

      // Base video: full length, starting at time 0.
      composer.addVideoMedia(
        baseFile.name,
        baseFile.size,
        0,
        baseDetails.duration,
        baseDetails,
        baseFile,
        baseFile.type || 'video/mp4'
      );

      const startTimeMs = range.startMs;
      // The overlay can't be longer than its own source duration.
      const requestedMs = Math.max(0, range.endMs - range.startMs);
      const overlayDurationMs = Math.min(requestedMs, overlayDetails.duration);
      const { x, y } = positionToXY(positionSelect.value as Position);

      const overlayGuid = composer.addVideoMedia(
        overlayFile.name,
        overlayFile.size,
        startTimeMs,
        overlayDurationMs,
        overlayDetails,
        overlayFile,
        overlayFile.type || 'video/mp4'
      );

      // Border and shadow are expressed in output video pixels. Each group is
      // only passed to the operation when its enable checkbox is checked.
      const overlayBorder = borderEnabled.checked
        ? {
            width: Number(borderWidthInput.value),
            color: borderColorInput.value,
            radius: Number(borderRadiusInput.value),
          }
        : undefined;
      const overlayShadow = shadowEnabled.checked
        ? {
            color: hexToRgba(shadowColorInput.value, 0.6),
            blur: Number(shadowBlurInput.value),
            offsetX: Number(shadowXInput.value),
            offsetY: Number(shadowYInput.value),
            spread: Number(shadowSpreadInput.value),
            intensity: Number(shadowIntensityInput.value),
          }
        : undefined;

      composer.updateMedia(overlayGuid, {
        overlayX: x,
        overlayY: y,
        overlayWidth: OVERLAY_SIZE_PCT,
        overlayHeight: OVERLAY_SIZE_PCT,
        overlayRotation: rotationSlider.value || undefined,
        overlayBorder,
        overlayShadow,
      });

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(
        composer,
        (p) =>
          statusBar.setProgress(
            p.percentage,
            `Exporting segment ${p.currentSegment}/${p.totalSegments}`
          )
      );

      const fileName = outputFileNameFor(composer, 'video-overlay');
      downloadBlob(blob, fileName);
      statusBar.setStatus(
        `Done. Saved ${fileName} (${(blob.size / 1024 / 1024).toFixed(2)} MB).`
      );
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}
