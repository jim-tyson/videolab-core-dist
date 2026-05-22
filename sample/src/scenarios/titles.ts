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
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import {
  downloadBlob,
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
    (v) =>
      `<option value="${v}"${v === 'perspectiveCrawl' ? ' selected' : ''}>${v}</option>`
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

    <div id="ti-picker-host"></div>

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
  const exportBtn = host.querySelector<HTMLButtonElement>('#ti-export')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'ti',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      exportEstimate.update(d);
      exportBtn.disabled = !(f && d);
    },
  });
  host.querySelector<HTMLDivElement>('#ti-picker-host')!.replaceWith(picker.element);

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
      composer.addVideoMedia(
        file.name,
        file.size,
        0,
        details.duration,
        details,
        file,
        file.type || 'video/mp4'
      );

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
      const blob = await runExport(
        composer,
        (p) =>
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
