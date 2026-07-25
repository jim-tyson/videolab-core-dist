/**
 * Scenario - Text overlay.
 *
 * Renders a positioned text overlay on top of a single video. Unlike the
 * Titles scenario (a fullscreen animated title card), a text overlay is a
 * regular image overlay: the library's `renderTextEffectToImage` rasterizes
 * the text to a transparent PNG, which we add via `addImageMedia` with
 * `effectType: 'text'`, so it gets the same position, size, and rotation
 * controls as any other image overlay. The user picks a color preset
 * (high-contrast text with a drop shadow), types their text, chooses where
 * it sits and how it's rotated, and uses the range slider to choose when it
 * appears.
 */

import { VideolabComposer, renderTextEffectToImage } from '@videolab/core';
import type { TextEffectConfig, VideoDetails } from '@videolab/core';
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

interface ColorPreset {
  id: string;
  label: string;
  textColor: string;
  shadowColor: string;
  shadowOffset: number;
}

const COLOR_PRESETS: ColorPreset[] = [
  { id: 'white-black', label: 'White on black shadow', textColor: '#ffffff', shadowColor: '#000000', shadowOffset: 4 },
  { id: 'yellow-black', label: 'Bright yellow on black', textColor: '#ffeb3b', shadowColor: '#000000', shadowOffset: 4 },
  { id: 'cyan-navy', label: 'Cyan on navy', textColor: '#00e5ff', shadowColor: '#0d1b3d', shadowOffset: 4 },
  { id: 'lime-black', label: 'Lime on black', textColor: '#9eff00', shadowColor: '#000000', shadowOffset: 4 },
  { id: 'magenta-black', label: 'Hot magenta on black', textColor: '#ff2bd6', shadowColor: '#000000', shadowOffset: 4 },
  { id: 'black-white', label: 'Black on white shadow', textColor: '#000000', shadowColor: '#ffffff', shadowOffset: 4 },
];

const DEFAULT_WINDOW_MS = 5000;
/** Text box width as a percentage of the video frame; height is derived from the rasterized text's aspect ratio. */
const DEFAULT_WIDTH_PCT = 40;
/** Padding from the video edge as a percentage of the video frame. */
const EDGE_PAD_PCT = 5;
/** Fallback aspect ratio used if the source video's dimensions aren't available. */
const FALLBACK_VIDEO_ASPECT = 16 / 9;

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

/** Computes overlay x/y (percentages) for a 3x3 anchor position given the overlay's own size. */
function positionToXY(p: Position, widthPct: number, heightPct: number): { x: number; y: number } {
  const leftX = EDGE_PAD_PCT;
  const centerX = (100 - widthPct) / 2;
  const rightX = 100 - widthPct - EDGE_PAD_PCT;
  const topY = EDGE_PAD_PCT;
  const middleY = (100 - heightPct) / 2;
  const bottomY = 100 - heightPct - EDGE_PAD_PCT;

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
      Overlays text on top of the video as a positioned image overlay (not a
      fullscreen title card). Pick a color preset, type your text, choose
      where it sits and how it's rotated, and use the range slider to choose
      when it appears. Defaults to a 5-second window centered in the video.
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

    <div class="field">
      <label><input type="checkbox" id="tx-bold" checked /> Bold</label>
      <label><input type="checkbox" id="tx-italic" /> Italic</label>
    </div>

    <div class="field">
      <label for="tx-position">Position</label>
      <select id="tx-position">${buildPositionOptions('middle-center')}</select>
    </div>

    <div id="tx-width-host"></div>
    <div id="tx-rotation-host"></div>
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
  const boldInput = host.querySelector<HTMLInputElement>('#tx-bold')!;
  const italicInput = host.querySelector<HTMLInputElement>('#tx-italic')!;
  const positionSelect = host.querySelector<HTMLSelectElement>('#tx-position')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#tx-export')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  const widthSlider = createSlider({
    label: 'Width (% of video)',
    min: 10,
    max: 80,
    step: 1,
    value: DEFAULT_WIDTH_PCT,
    format: (v) => `${v}%`,
  });
  host.querySelector<HTMLDivElement>('#tx-width-host')!.replaceWith(widthSlider.element);

  const rotationSlider = createSlider({
    label: 'Rotation',
    min: -180,
    max: 180,
    step: 1,
    value: 0,
    format: (v) => `${v}°`,
  });
  host.querySelector<HTMLDivElement>('#tx-rotation-host')!.replaceWith(rotationSlider.element);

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
    statusBar.setStatus('Rendering text…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Text overlay sample');

      // Add the video first so the overlay's z-index lands above it.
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
      const textEffectConfig: TextEffectConfig = {
        text: textInput.value || 'Text',
        font: 'sans-serif',
        fontSize: 72,
        color: preset.textColor,
        bold: boldInput.checked,
        italic: italicInput.checked,
        strikethrough: false,
        shadowEnabled: true,
        shadowColor: preset.shadowColor,
        shadowOffsetX: preset.shadowOffset,
        shadowOffsetY: preset.shadowOffset,
        shadowBlur: 0,
        outlineEnabled: false,
        outlineColor: '#000000',
        outlineWidth: 0,
      };

      // The library doesn't rasterize text itself for positioned overlays
      // (only for fullscreen title cards) — renderTextEffectToImage handles
      // that, and we add the result like any other image overlay.
      const rendered = await renderTextEffectToImage(textEffectConfig);
      const textImageFile = new File([rendered.blob], 'text-overlay.png', { type: 'image/png' });

      const widthPct = widthSlider.value;
      const videoWidth = details.videoDisplayWidth || details.videoWidth || 0;
      const videoHeight = details.videoDisplayHeight || details.videoHeight || 0;
      const videoAspect = videoWidth > 0 && videoHeight > 0 ? videoWidth / videoHeight : FALLBACK_VIDEO_ASPECT;
      const textAspect = rendered.width / rendered.height;
      // preserve the rasterized text's aspect ratio once mapped onto the video frame
      const heightPct = widthPct / textAspect / videoAspect;
      const { x, y } = positionToXY(positionSelect.value as Position, widthPct, heightPct);

      const startMs = range.startMs;
      const endMs = range.endMs;
      const durationMs = Math.max(0, endMs - startMs);

      statusBar.setStatus('Building composition…');
      const overlayGuid = composer.addImageMedia(
        textImageFile.name,
        textImageFile.size,
        textImageFile,
        startMs,
        durationMs,
        x,
        y,
        widthPct,
        heightPct,
        /* zIndex */ 1,
        'image/png',
        'text',
        /* border */ undefined,
        /* shadow */ undefined,
        rotationSlider.value || undefined
      );
      composer.updateMedia(overlayGuid, { textEffectConfig });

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

