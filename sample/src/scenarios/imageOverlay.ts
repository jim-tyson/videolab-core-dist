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

export function renderOverlayScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Composites an image on top of the video. Pick a corner or edge
      position, and use the range slider to choose when the overlay
      appears. By default the overlay covers the second half of the
      video.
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

    <div id="ov-range-host"></div>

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
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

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
        imageFile.type || 'image/png'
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

