/**
 * Scenario 2 — Image overlay.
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

export function renderOverlayScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Composites an image centered on the video, starting at the halfway
      point and continuing to the end.
    </p>

    <div class="field">
      <label for="ov-video">Video file</label>
      <input type="file" id="ov-video" accept="video/*" />
      <div class="file-name" id="ov-video-meta">No video loaded.</div>
    </div>

    <div class="field">
      <label for="ov-image">Image file</label>
      <input type="file" id="ov-image" accept="image/*" />
      <div class="file-name" id="ov-image-meta">No image loaded.</div>
    </div>

    <button class="action" id="ov-export" disabled>Export with overlay</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;
  let imageFile: File | null = null;

  const videoInput = host.querySelector<HTMLInputElement>('#ov-video')!;
  const imageInput = host.querySelector<HTMLInputElement>('#ov-image')!;
  const videoMeta = host.querySelector<HTMLDivElement>('#ov-video-meta')!;
  const imageMeta = host.querySelector<HTMLDivElement>('#ov-image-meta')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#ov-export')!;

  function refreshButton(): void {
    exportBtn.disabled = !(videoFile && videoDetails && imageFile);
  }

  videoInput.addEventListener('change', async () => {
    const picked = videoInput.files?.[0];
    if (!picked) return;
    videoFile = picked;
    videoMeta.textContent = `Loading ${picked.name}…`;
    try {
      videoDetails = await loadVideoMetadata(picked);
      videoMeta.textContent = `${picked.name} — ${videoDetails.videoWidth}×${videoDetails.videoHeight}, ${formatMs(
        videoDetails.duration
      )}`;
    } catch (err) {
      videoMeta.textContent = `Failed to read video: ${(err as Error).message}`;
      videoFile = null;
      videoDetails = null;
    }
    refreshButton();
  });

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
      const videoGuid = composer.addVideoMedia(
        videoFile.name,
        videoFile.size,
        0,
        videoDetails.duration,
        videoDetails,
        videoFile,
        videoFile.type || 'video/mp4'
      );

      statusBar.setStatus('Extracting source audio…');
      await attachSourceAudio(composer, videoGuid, videoFile, {
        startTimeOnTimelineMs: 0,
        trimStartMs: 0,
        durationMs: videoDetails.duration,
      });

      const halfway = Math.floor(videoDetails.duration / 2);
      const overlayDurationMs = videoDetails.duration - halfway;
      // Add the image overlay starting halfway through the video.
      composer.addImageMedia(
        imageFile.name,
        imageFile.size,
        imageFile,
        halfway,
        overlayDurationMs,
        /* x */ 25,
        /* y */ 25,
        /* width */ 50,
        /* height */ 50,
        /* zIndex */ 1,
        imageFile.type || 'image/png'
      );

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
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
