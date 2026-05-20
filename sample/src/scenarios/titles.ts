/**
 * Scenario 6 — Titles.
 *
 * Overlays an animated title on top of a single video. The title is a
 * transparent-background title card placed at time 0 with a higher
 * z-index than the video, so it renders over the first half of the
 * playback.
 */

import { VideolabComposer } from '@videolab/core';
import type { TitleAnimationType, TitleConfig, VideoDetails } from '@videolab/core';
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

const TITLE_ANIMATIONS: TitleAnimationType[] = [
  'none',
  'topDown',
  'bottomUp',
  'fromLeft',
  'fromRight',
  'perspectiveCrawl',
  'captionsTop',
  'captionsMiddle',
  'captionsBottom',
];

function buildAnimationOptions(): string {
  return TITLE_ANIMATIONS.map(
    (v) => `<option value="${v}">${v}</option>`
  ).join('');
}

export function renderTitlesScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Overlays an animated title on top of the video for the first half of
      its duration. The title card has a transparent background so the
      video shows through.
    </p>

    <div class="field">
      <label for="ti-text">Title text</label>
      <textarea id="ti-text" rows="3" placeholder="Enter title text…">Hello, world</textarea>
    </div>

    <div class="field">
      <label for="ti-animation">Animation</label>
      <select id="ti-animation">${buildAnimationOptions()}</select>
    </div>

    <div class="field">
      <label for="ti-file">Video file</label>
      <input type="file" id="ti-file" accept="video/*" />
      <div class="file-name" id="ti-meta">No file loaded.</div>
    </div>

    <button class="action" id="ti-export" disabled>Export with title</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const textInput = host.querySelector<HTMLTextAreaElement>('#ti-text')!;
  const animationSelect = host.querySelector<HTMLSelectElement>('#ti-animation')!;
  const fileInput = host.querySelector<HTMLInputElement>('#ti-file')!;
  const meta = host.querySelector<HTMLDivElement>('#ti-meta')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#ti-export')!;

  fileInput.addEventListener('change', async () => {
    const picked = fileInput.files?.[0];
    if (!picked) return;
    file = picked;
    meta.textContent = `Loading ${picked.name}…`;
    try {
      details = await loadVideoMetadata(picked);
      meta.textContent = `${picked.name} — ${details.videoWidth}×${details.videoHeight}, ${formatMs(
        details.duration
      )}`;
      exportBtn.disabled = false;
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
      const composer = new VideolabComposer('Titles sample');

      // Add the video FIRST so the title's auto-computed z-index lands
      // above it (computeAutoZIndex returns max(peers.zIndex)+1 on overlap).
      const videoGuid = composer.addVideoMedia(
        file.name,
        file.size,
        0,
        details.duration,
        details,
        file,
        file.type || 'video/mp4'
      );

      statusBar.setStatus('Extracting source audio…');
      await attachSourceAudio(composer, videoGuid, file, {
        startTimeOnTimelineMs: 0,
        trimStartMs: 0,
        durationMs: details.duration,
      });

      const titleConfig: TitleConfig = {
        text: textInput.value || 'Title',
        font: 'sans-serif',
        fontSize: 72,
        backgroundColor: 'transparent',
        textColor: '#ffffff',
        animation: animationSelect.value as TitleAnimationType,
        textAlign: 'center',
        bold: true,
        italic: false,
        strikethrough: false,
        shadowEnabled: false,
        shadowOffset: 0,
        shadowColor: '#000000',
      };

      const titleDurationMs = Math.floor(details.duration / 2);
      // Add the title card over the first half of the video.
      composer.addTitleMedia('Title card', 0, titleDurationMs, titleConfig);

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
        statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'titles');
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
