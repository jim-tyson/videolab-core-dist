/**
 * Scenario 7 — Video overlay (picture-in-picture).
 *
 * Takes a single video and overlays the same clip on top of itself,
 * centered and half-sized. The overlay starts 1 second into the base
 * video and ends 1 second before the base ends.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import {
  attachSourceAudio,
  downloadBlob,
  formatMs,
  loadVideoMetadata,
  outputFileNameFor,
  runExport,
} from '../util';

const OVERLAY_HEAD_MARGIN_MS = 1000;
const OVERLAY_TAIL_MARGIN_MS = 1000;
const OVERLAY_SIZE_PCT = 25;
const OVERLAY_MARGIN_PX = 20;

export function renderVideoOverlayScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Overlays the same video on top of itself in the top-left corner with
      a ${OVERLAY_MARGIN_PX}px margin, at ${OVERLAY_SIZE_PCT}% of the base
      video's size. The overlay starts ${OVERLAY_HEAD_MARGIN_MS / 1000}s in
      and ends ${OVERLAY_TAIL_MARGIN_MS / 1000}s before the base video ends.
    </p>

    <div class="field">
      <label for="vov-video">Video file</label>
      <input type="file" id="vov-video" accept="video/*" />
      <div class="file-name" id="vov-video-meta">No file loaded.</div>
    </div>

    <button class="action" id="vov-export" disabled>Export with video overlay</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const fileInput = host.querySelector<HTMLInputElement>('#vov-video')!;
  const meta = host.querySelector<HTMLDivElement>('#vov-video-meta')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#vov-export')!;

  fileInput.addEventListener('change', async () => {
    const picked = fileInput.files?.[0];
    if (!picked) return;
    file = picked;
    meta.textContent = `Loading ${picked.name}…`;
    try {
      details = await loadVideoMetadata(picked);
      const tooShort =
        details.duration <= OVERLAY_HEAD_MARGIN_MS + OVERLAY_TAIL_MARGIN_MS;
      meta.textContent =
        `${picked.name} — ${details.videoWidth}×${details.videoHeight}, ${formatMs(details.duration)}` +
        (tooShort ? ' (too short for overlay)' : '');
      exportBtn.disabled = tooShort;
    } catch (err) {
      meta.textContent = `Failed to read video: ${(err as Error).message}`;
      exportBtn.disabled = true;
    }
  });

  exportBtn.addEventListener('click', async () => {
    if (!file || !details) return;
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Video overlay sample');

      // Base video: full length, starting at time 0.
      const baseGuid = composer.addVideoMedia(
        file.name,
        file.size,
        0,
        details.duration,
        details,
        file,
        file.type || 'video/mp4'
      );

      statusBar.setStatus('Extracting source audio…');
      await attachSourceAudio(composer, baseGuid, file, {
        startTimeOnTimelineMs: 0,
        trimStartMs: 0,
        durationMs: details.duration,
      });

      // Overlay: same video, 1s in, ending 1s before the base ends.
      const startTimeMs = OVERLAY_HEAD_MARGIN_MS;
      const overlayDurationMs =
        details.duration - OVERLAY_HEAD_MARGIN_MS - OVERLAY_TAIL_MARGIN_MS;

      const overlayGuid = composer.addVideoMedia(
        file.name,
        file.size,
        startTimeMs,
        overlayDurationMs,
        details,
        file,
        file.type || 'video/mp4'
      );

      // Top-left corner with a 20px margin, sized to 1/4 of the base
      // video's dimensions. Overlay coords are percentages of the base
      // video's pixel dimensions, so convert the px margin accordingly.
      const baseWidth = details.videoWidth ?? 1;
      const baseHeight = details.videoHeight ?? 1;
      const overlayXPct = (OVERLAY_MARGIN_PX / baseWidth) * 100;
      const overlayYPct = (OVERLAY_MARGIN_PX / baseHeight) * 100;

      composer.updateMedia(overlayGuid, {
        overlayX: overlayXPct,
        overlayY: overlayYPct,
        overlayWidth: OVERLAY_SIZE_PCT,
        overlayHeight: OVERLAY_SIZE_PCT,
        videoAudioVolume: 0,
      });

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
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
