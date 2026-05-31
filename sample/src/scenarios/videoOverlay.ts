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

export function renderVideoOverlayScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Composites a second video on top of a base video. Pick a base
      video and an overlay video, choose a corner or edge position,
      and use the range slider to choose when the overlay appears.
      The overlay is sized to ${OVERLAY_SIZE_PCT}% of the base video.
    </p>

    <div id="vov-base-host"></div>
    <div id="vov-overlay-host"></div>

    <div class="field">
      <label for="vov-position">Position</label>
      <select id="vov-position">${buildPositionOptions('top-left')}</select>
    </div>

    <div id="vov-range-host"></div>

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
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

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

      composer.updateMedia(overlayGuid, {
        overlayX: x,
        overlayY: y,
        overlayWidth: OVERLAY_SIZE_PCT,
        overlayHeight: OVERLAY_SIZE_PCT,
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
