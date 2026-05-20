/**
 * Scenario — Extract frames.
 *
 * Pick a video, choose a start/end window, and a frames-per-second rate.
 * Seeks the video element to each requested timestamp, captures the frame
 * to a canvas, and downloads each frame as a PNG. A live preview shows the
 * total number of frames that will be extracted for the current settings.
 *
 * Frame capture uses `HTMLVideoElement.currentTime` + canvas, the simplest
 * browser-native way to grab still frames from a File. The library's
 * lower-level frame decoding APIs are not used here.
 */

import type { VideoDetails } from '@videolab/core';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createSlider } from '../components/slider';
import { createTimeRangeSlider } from '../components/timeRangeSlider';
import { downloadBlob, formatMs } from '../util';

function captureFrameAt(video: HTMLVideoElement, timeSec: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const onSeeked = (): void => {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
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
    const onError = (): void => {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      reject(new Error('Video seek failed'));
    };
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    video.currentTime = timeSec;
  });
}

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

/** Total frames captured between `startMs` and `endMs` (inclusive) at `fps`. */
function computeFrameCount(
  startMs: number,
  endMs: number,
  fps: number
): number {
  if (endMs <= startMs || fps <= 0) return 0;
  const spanSec = (endMs - startMs) / 1000;
  return Math.max(0, Math.floor(spanSec * fps) + 1);
}

export function renderExtractScenario(host: HTMLElement): void {
  host.innerHTML = `
    <h2>Extract frames</h2>
    <p class="desc">
      Captures still frames between the chosen start and end times at the
      selected frame rate. Each frame is downloaded as an individual PNG.
    </p>
  `;

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'ex',
    onChange: (file, details) => {
      videoFile = file;
      videoDetails = details;
      if (details) {
        range.setDuration(details.duration);
        range.setDisabled(false);
        fpsSlider.setDisabled(false);
      } else {
        range.setDuration(0);
        range.setDisabled(true);
        fpsSlider.setDisabled(true);
      }
      refresh();
    },
  });
  host.appendChild(picker.element);

  const range = createTimeRangeSlider({
    startLabel: 'Start time',
    endLabel: 'End time',
    onChange: () => refresh(),
  });
  range.setDisabled(true);
  host.appendChild(range.element);

  const fpsSlider = createSlider({
    label: 'Frames per second',
    min: 1,
    max: 30,
    step: 1,
    value: 1,
    format: (v) => `${v} fps`,
    onChange: () => refresh(),
  });
  fpsSlider.setDisabled(true);
  host.appendChild(fpsSlider.element);

  const summary = document.createElement('div');
  summary.className = 'field file-name';
  summary.textContent = 'Select a video to begin.';
  host.appendChild(summary);

  const extractBtn = document.createElement('button');
  extractBtn.className = 'action';
  extractBtn.textContent = 'Extract frames';
  extractBtn.disabled = true;
  host.appendChild(extractBtn);

  const statusBar = createStatusBar();
  host.appendChild(statusBar.element);

  function refresh(): void {
    if (!videoFile || !videoDetails) {
      summary.textContent = 'Select a video to begin.';
      extractBtn.disabled = true;
      return;
    }
    const count = computeFrameCount(range.startMs, range.endMs, fpsSlider.value);
    const spanMs = Math.max(0, range.endMs - range.startMs);
    summary.textContent =
      `Will extract ${count} frame(s) from ${formatMs(range.startMs)} to ` +
      `${formatMs(range.endMs)} (${(spanMs / 1000).toFixed(1)}s @ ${fpsSlider.value} fps).`;
    extractBtn.disabled = count === 0;
  }

  extractBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails) return;
    extractBtn.disabled = true;
    const startMs = range.startMs;
    const endMs = range.endMs;
    const fps = fpsSlider.value;
    const total = computeFrameCount(startMs, endMs, fps);
    const intervalMs = 1000 / fps;
    const baseName = videoFile.name.replace(/\.[^.]+$/, '');

    statusBar.setStatus('Loading video for capture…');
    let video: HTMLVideoElement | null = null;
    try {
      video = await loadVideoElement(videoFile);
      for (let i = 0; i < total; i++) {
        const ms = Math.min(endMs, startMs + i * intervalMs);
        statusBar.setProgress(
          Math.round(((i + 1) / total) * 100),
          `Capturing frame ${i + 1}/${total} at ${formatMs(ms)}`
        );
        const blob = await captureFrameAt(video, ms / 1000);
        const fileName = `${baseName}-frame-${String(i + 1).padStart(4, '0')}.png`;
        downloadBlob(blob, fileName);
      }
      statusBar.setStatus(`Done. Extracted ${total} frame(s).`);
    } catch (err) {
      statusBar.setError(`Extract failed: ${(err as Error).message}`);
    } finally {
      if (video) {
        URL.revokeObjectURL(video.src);
      }
      extractBtn.disabled = false;
    }
  });
}
