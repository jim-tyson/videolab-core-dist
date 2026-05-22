/**
 * Scenario 5 — Transitions.
 *
 * Loads a single video and applies an optional "start" transition (FadeIn,
 * WipeDownIn, …) at the head and an optional "end" transition (FadeOut,
 * WipeUpOut, …) at the tail. The transition duration is fixed at 1 second.
 */

import { VideolabComposer } from '@videolab/core';
import type { TransitionType, VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import {
  downloadBlob,
  outputFileNameFor,
  runExport,
} from '../util';

const START_TRANSITIONS: TransitionType[] = [
  'FadeIn',
  'WipeDownIn',
  'WipeUpIn',
  'WipeLeftIn',
  'WipeRightIn',
  'ExplodeIn',
];

const END_TRANSITIONS: TransitionType[] = [
  'FadeOut',
  'WipeDownOut',
  'WipeUpOut',
  'WipeLeftOut',
  'WipeRightOut',
  'ImplodeOut',
];

const DEFAULT_TRANSITION_DURATION_MS = 2000;
const MIN_TRANSITION_DURATION_MS = 250;
const MAX_TRANSITION_DURATION_MS = 10000;

function buildOptions(values: readonly string[]): string {
  return [
    '<option value="">(none)</option>',
    ...values.map((v) => `<option value="${v}">${v}</option>`),
  ].join('');
}

export function renderTransitionsScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Applies optional start and end transitions to a single video. Use the
      slider next to each transition to set its duration
      (${MIN_TRANSITION_DURATION_MS / 1000}s to ${MAX_TRANSITION_DURATION_MS / 1000}s).
    </p>

    <div id="tr-picker-host"></div>

    <div class="field">
      <label for="tr-start">Start transition</label>
      <div class="range-row">
        <select id="tr-start">${buildOptions(START_TRANSITIONS)}</select>
        <input type="range" id="tr-start-duration"
          min="${MIN_TRANSITION_DURATION_MS}" max="${MAX_TRANSITION_DURATION_MS}"
          step="250" value="${DEFAULT_TRANSITION_DURATION_MS}" />
        <span class="value" id="tr-start-duration-value">${(DEFAULT_TRANSITION_DURATION_MS / 1000).toFixed(2)}s</span>
      </div>
    </div>

    <div class="field">
      <label for="tr-end">End transition</label>
      <div class="range-row">
        <select id="tr-end">${buildOptions(END_TRANSITIONS)}</select>
        <input type="range" id="tr-end-duration"
          min="${MIN_TRANSITION_DURATION_MS}" max="${MAX_TRANSITION_DURATION_MS}"
          step="250" value="${DEFAULT_TRANSITION_DURATION_MS}" />
        <span class="value" id="tr-end-duration-value">${(DEFAULT_TRANSITION_DURATION_MS / 1000).toFixed(2)}s</span>
      </div>
    </div>

    <button class="action" id="tr-export" disabled>Export with transitions</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const startSelect = host.querySelector<HTMLSelectElement>('#tr-start')!;
  const endSelect = host.querySelector<HTMLSelectElement>('#tr-end')!;
  const startDuration = host.querySelector<HTMLInputElement>('#tr-start-duration')!;
  const startDurationValue = host.querySelector<HTMLSpanElement>('#tr-start-duration-value')!;
  const endDuration = host.querySelector<HTMLInputElement>('#tr-end-duration')!;
  const endDurationValue = host.querySelector<HTMLSpanElement>('#tr-end-duration-value')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#tr-export')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  const formatSeconds = (ms: number) => `${(ms / 1000).toFixed(2)}s`;
  const clampDuration = (raw: string): number => {
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return DEFAULT_TRANSITION_DURATION_MS;
    return Math.min(
      MAX_TRANSITION_DURATION_MS,
      Math.max(MIN_TRANSITION_DURATION_MS, parsed)
    );
  };
  // Mirror the createSlider component's progress-fill behavior so these
  // inline range inputs share the same visual treatment as standalone
  // sliders elsewhere in the sample.
  const updateProgress = (input: HTMLInputElement): void => {
    const min = Number(input.min);
    const max = Number(input.max);
    const span = max - min;
    const pct = span > 0 ? ((Number(input.value) - min) / span) * 100 : 0;
    input.style.setProperty('--progress', `${pct}%`);
  };
  updateProgress(startDuration);
  updateProgress(endDuration);
  startDuration.addEventListener('input', () => {
    startDurationValue.textContent = formatSeconds(clampDuration(startDuration.value));
    updateProgress(startDuration);
  });
  endDuration.addEventListener('input', () => {
    endDurationValue.textContent = formatSeconds(clampDuration(endDuration.value));
    updateProgress(endDuration);
  });

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'tr',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      exportEstimate.update(d);
      exportBtn.disabled = !(f && d);
    },
  });
  host.querySelector<HTMLDivElement>('#tr-picker-host')!.replaceWith(picker.element);

  exportBtn.addEventListener('click', async () => {
    if (!file || !details) return;
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Transitions sample');

      // Add the source video, full length, to the timeline.
      composer.addVideoMedia(
        file.name,
        file.size,
        0,
        details.duration,
        details,
        file,
        file.type || 'video/mp4'
      );

      // Attach the chosen transitions. `addTransition` figures out the
      // correct anchor time on the parent video for start vs end kinds, so
      // we can pass time 0 for both and it does the right thing.
      const startKind = startSelect.value as TransitionType | '';
      const endKind = endSelect.value as TransitionType | '';
      if (startKind) {
        composer.addTransition(startKind, 0, clampDuration(startDuration.value));
      }
      if (endKind) {
        composer.addTransition(endKind, 0, clampDuration(endDuration.value));
      }

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(
        composer,
        (p) =>
          statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'transitions');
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
