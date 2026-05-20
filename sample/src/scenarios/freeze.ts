/**
 * Scenario — Freeze frame.
 *
 * Pick a video, choose a start time and a freeze duration. At the chosen
 * start time a single frame is captured from the source video and held on
 * screen for the requested duration. The original audio continues playing
 * through the freeze window; the underlying video is split into two
 * segments with the captured still frame inserted between them as a
 * title-card background image.
 */

import { VideolabComposer } from '@videolab/core';
import type { TitleConfig, VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createSlider } from '../components/slider';
import {
  attachSourceAudio,
  downloadBlob,
  formatMs,
  outputFileNameFor,
  runExport,
} from '../util';

async function loadVideoElement(file: File): Promise<HTMLVideoElement> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.preload = 'auto';
  video.muted = true;
  video.src = url;
  await new Promise<void>((resolve, reject) => {
    video.addEventListener('loadeddata', () => resolve(), { once: true });
    video.addEventListener('error', () => reject(new Error('Failed to load video')), { once: true });
  });
  return video;
}

function captureFrame(video: HTMLVideoElement, timeSec: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const onSeeked = (): void => {
      video.removeEventListener('seeked', onSeeked);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Failed to acquire 2D context');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas toBlob returned null'));
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    };
    video.addEventListener('seeked', onSeeked);
    video.currentTime = timeSec;
  });
}

export function renderFreezeScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Captures a single frame at the chosen start time and holds it on
      screen for the chosen duration. The video resumes after the freeze.
    </p>
  `;

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'fz',
    onChange: (file, details) => {
      videoFile = file;
      videoDetails = details;
      if (details) {
        startSlider.setRange(0, Math.max(0, details.duration - 100), 100);
        startSlider.setValue(Math.floor(details.duration / 2));
        startSlider.setDisabled(false);
        durationSlider.setDisabled(false);
        exportBtn.disabled = false;
      } else {
        startSlider.setDisabled(true);
        durationSlider.setDisabled(true);
        exportBtn.disabled = true;
      }
    },
  });
  host.appendChild(picker.element);

  const startSlider = createSlider({
    label: 'Freeze start',
    min: 0,
    max: 0,
    step: 100,
    value: 0,
    format: formatMs,
  });
  startSlider.setDisabled(true);
  host.appendChild(startSlider.element);

  const durationSlider = createSlider({
    label: 'Freeze duration (seconds)',
    min: 1,
    max: 10,
    step: 1,
    value: 2,
    format: (v) => `${v}s`,
  });
  durationSlider.setDisabled(true);
  host.appendChild(durationSlider.element);

  const exportBtn = document.createElement('button');
  exportBtn.className = 'action';
  exportBtn.textContent = 'Export with freeze';
  exportBtn.disabled = true;
  host.appendChild(exportBtn);

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  exportBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails) return;
    exportBtn.disabled = true;
    debugLog.start();
    const freezeStartMs = startSlider.value;
    const freezeDurationMs = durationSlider.value * 1000;
    const sourceDuration = videoDetails.duration;

    let videoElement: HTMLVideoElement | null = null;
    try {
      statusBar.setStatus('Capturing freeze frame…');
      videoElement = await loadVideoElement(videoFile);
      const stillBlob = await captureFrame(videoElement, freezeStartMs / 1000);
      const stillFile = new File(
        [stillBlob],
        `freeze-${freezeStartMs}.png`,
        { type: 'image/png' }
      );

      statusBar.setStatus('Building composition…');
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Freeze sample');

      // First half of the source video, up to the freeze point.
      if (freezeStartMs > 0) {
        const firstGuid = composer.addVideoMedia(
          videoFile.name,
          videoFile.size,
          0,
          freezeStartMs,
          videoDetails,
          videoFile,
          videoFile.type || 'video/mp4'
        );
        // Trim the first segment to end exactly at the freeze point.
        composer.updateMedia(firstGuid, {
          trimStartMs: 0,
          durationMs: freezeStartMs,
        });
        statusBar.setStatus('Extracting source audio…');
        await attachSourceAudio(composer, firstGuid, videoFile, {
          startTimeOnTimelineMs: 0,
          trimStartMs: 0,
          durationMs: freezeStartMs,
        });
      }

      // Freeze frame, held for freezeDurationMs via a title card whose
      // background image is the captured still. Empty text and a
      // transparent text layer mean nothing draws on top of the image.
      const titleConfig: TitleConfig = {
        text: '',
        font: 'sans-serif',
        fontSize: 48,
        backgroundColor: 'transparent',
        backgroundImageFile: stillFile,
        textColor: 'transparent',
        animation: 'none',
        textAlign: 'center',
        bold: false,
        italic: false,
        strikethrough: false,
        shadowEnabled: false,
        shadowOffset: 0,
        shadowColor: '#000000',
      };
      composer.addTitleMedia(
        'Freeze frame',
        freezeStartMs,
        freezeDurationMs,
        titleConfig
      );

      // Remainder of the source video after the freeze, shifted forward
      // by the freeze duration.
      const remainderMs = sourceDuration - freezeStartMs;
      if (remainderMs > 0) {
        const tailGuid = composer.addVideoMedia(
          videoFile.name,
          videoFile.size,
          freezeStartMs + freezeDurationMs,
          remainderMs,
          videoDetails,
          videoFile,
          videoFile.type || 'video/mp4'
        );
        // Resume the source from the freeze point onward.
        composer.updateMedia(tailGuid, {
          trimStartMs: freezeStartMs,
          durationMs: remainderMs,
        });
        await attachSourceAudio(composer, tailGuid, videoFile, {
          startTimeOnTimelineMs: freezeStartMs + freezeDurationMs,
          trimStartMs: freezeStartMs,
          durationMs: remainderMs,
        });
      }

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
        statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'frozen');
      downloadBlob(blob, fileName);
      statusBar.setStatus(`Done. Saved ${fileName} (${(blob.size / 1024 / 1024).toFixed(2)} MB).`);
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      if (videoElement) {
        URL.revokeObjectURL(videoElement.src);
      }
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}
