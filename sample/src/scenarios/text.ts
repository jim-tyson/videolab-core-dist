/**
 * Scenario - Text overlay.
 *
 * Renders a centered text overlay on top of a single video. The user
 * picks a video, types text, chooses a color preset (bright,
 * high-contrast text with a drop shadow for visibility), and selects
 * a placement window on the timeline using a 2-head range slider
 * (default: a 5-second window centered in the middle of the video).
 *
 * Implementation note: the library's TitleConfig supports a drop
 * shadow but does not have a separate text-outline option, so we
 * lean on a thick, dark, offset shadow to keep the text readable
 * against any background.
 */

import { VideolabComposer } from '@videolab/core';
import type { TitleConfig, VideoDetails } from '@videolab/core';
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

interface ColorPreset {
  id: string;
  label: string;
  textColor: string;
  shadowColor: string;
  shadowOffset: number;
}

const COLOR_PRESETS: ColorPreset[] = [
  { id: 'white-black', label: 'White on black shadow', textColor: '#ffffff', shadowColor: '#000000', shadowOffset: 6 },
  { id: 'yellow-black', label: 'Bright yellow on black', textColor: '#ffeb3b', shadowColor: '#000000', shadowOffset: 6 },
  { id: 'cyan-navy', label: 'Cyan on navy', textColor: '#00e5ff', shadowColor: '#0d1b3d', shadowOffset: 6 },
  { id: 'lime-black', label: 'Lime on black', textColor: '#9eff00', shadowColor: '#000000', shadowOffset: 6 },
  { id: 'magenta-black', label: 'Hot magenta on black', textColor: '#ff2bd6', shadowColor: '#000000', shadowOffset: 6 },
  { id: 'black-white', label: 'Black on white shadow', textColor: '#000000', shadowColor: '#ffffff', shadowOffset: 6 },
];

const DEFAULT_WINDOW_MS = 5000;

function buildPresetOptions(): string {
  return COLOR_PRESETS.map(
    (p, i) =>
      `<option value="${p.id}"${i === 0 ? ' selected' : ''}>${p.label}</option>`
  ).join('');
}

function presetById(id: string): ColorPreset {
  return COLOR_PRESETS.find((p) => p.id === id) ?? COLOR_PRESETS[0];
}

/**
 * Compute a default placement window: `DEFAULT_WINDOW_MS` centered in the
 * video. If the video is shorter than the default window, use the full
 * video duration instead.
 */
function defaultWindow(durationMs: number): { startMs: number; endMs: number } {
  if (durationMs <= DEFAULT_WINDOW_MS) {
    return { startMs: 0, endMs: durationMs };
  }
  const startMs = Math.floor((durationMs - DEFAULT_WINDOW_MS) / 2);
  return { startMs, endMs: startMs + DEFAULT_WINDOW_MS };
}

export function renderTextScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Overlays a text title on top of the video. Pick a color preset
      (high-contrast text with a drop shadow), type your text, and use
      the range slider to choose when it appears. Defaults to a
      5-second window centered in the video.
    </p>

    <div id="tx-picker-host"></div>

    <div class="field">
      <label for="tx-text">Text</label>
      <textarea id="tx-text" rows="3" placeholder="Enter overlay text…">Hello, world</textarea>
    </div>

    <div class="field">
      <label for="tx-preset">Color preset</label>
      <select id="tx-preset">${buildPresetOptions()}</select>
    </div>

    <div id="tx-range-host"></div>

    <button class="action" id="tx-export" disabled>Export with text overlay</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const textInput = host.querySelector<HTMLTextAreaElement>('#tx-text')!;
  const presetSelect = host.querySelector<HTMLSelectElement>('#tx-preset')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#tx-export')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  const range = createTimeRangeSlider({
    label: 'Placement (when the text is visible)',
  });
  host.querySelector<HTMLDivElement>('#tx-range-host')!.replaceWith(range.element);

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'tx',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      exportEstimate.update(d);
      if (f && d) {
        range.setDuration(d.duration);
        const win = defaultWindow(d.duration);
        range.setRange(win.startMs, win.endMs);
        exportBtn.disabled = false;
      } else {
        range.setDuration(0);
        exportBtn.disabled = true;
      }
    },
  });
  host.querySelector<HTMLDivElement>('#tx-picker-host')!.replaceWith(picker.element);
  range.bindPreview(picker);

  exportBtn.addEventListener('click', async () => {
    if (!file || !details) return;
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Text overlay sample');

      // Add the video first so the title's auto-computed z-index lands
      // above it during the overlap.
      composer.addVideoMedia(
        file.name,
        file.size,
        0,
        details.duration,
        details,
        file,
        file.type || 'video/mp4'
      );

      const preset = presetById(presetSelect.value);
      const startMs = range.startMs;
      const endMs = range.endMs;
      const durationMs = Math.max(0, endMs - startMs);

      const titleConfig: TitleConfig = {
        text: textInput.value || 'Text',
        font: 'sans-serif',
        fontSize: 72,
        backgroundColor: 'transparent',
        textColor: preset.textColor,
        animation: 'none',
        textAlign: 'center',
        bold: true,
        italic: false,
        strikethrough: false,
        shadowEnabled: true,
        shadowOffset: preset.shadowOffset,
        shadowColor: preset.shadowColor,
      };

      composer.addTitleMedia('Text overlay', startMs, durationMs, titleConfig);

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(
        composer,
        (p) =>
          statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'text');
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
