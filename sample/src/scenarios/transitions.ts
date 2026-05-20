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
import {
  attachSourceAudio,
  downloadBlob,
  formatMs,
  loadVideoMetadata,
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

const TRANSITION_DURATION_MS = 1000;

function buildOptions(values: readonly string[]): string {
  return [
    '<option value="">(none)</option>',
    ...values.map((v) => `<option value="${v}">${v}</option>`),
  ].join('');
}

export function renderTransitionsScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Applies optional start and end transitions to a single video. Each
      transition lasts ${TRANSITION_DURATION_MS / 1000}s.
    </p>

    <div class="field">
      <label for="tr-file">Video file</label>
      <input type="file" id="tr-file" accept="video/*" />
      <div class="file-name" id="tr-meta">No file loaded.</div>
    </div>

    <div class="field">
      <label for="tr-start">Start transition</label>
      <select id="tr-start">${buildOptions(START_TRANSITIONS)}</select>
    </div>

    <div class="field">
      <label for="tr-end">End transition</label>
      <select id="tr-end">${buildOptions(END_TRANSITIONS)}</select>
    </div>

    <button class="action" id="tr-export" disabled>Export with transitions</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const fileInput = host.querySelector<HTMLInputElement>('#tr-file')!;
  const meta = host.querySelector<HTMLDivElement>('#tr-meta')!;
  const startSelect = host.querySelector<HTMLSelectElement>('#tr-start')!;
  const endSelect = host.querySelector<HTMLSelectElement>('#tr-end')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#tr-export')!;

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
      const composer = new VideolabComposer('Transitions sample');

      // Add the source video, full length, to the timeline.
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

      // Attach the chosen transitions. `addTransition` figures out the
      // correct anchor time on the parent video for start vs end kinds, so
      // we can pass time 0 for both and it does the right thing.
      const startKind = startSelect.value as TransitionType | '';
      const endKind = endSelect.value as TransitionType | '';
      if (startKind) {
        composer.addTransition(startKind, 0, TRANSITION_DURATION_MS);
      }
      if (endKind) {
        composer.addTransition(endKind, 0, TRANSITION_DURATION_MS);
      }

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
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
