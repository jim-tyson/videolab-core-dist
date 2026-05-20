/**
 * Scenario 1 — Tip & Tail trim and export.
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

export function renderTrimScenario(host: HTMLElement): void {
  host.innerHTML = `

    <p class="desc">
      Trims the head and tail off a single video. Adjust the start and end
      handles, then export.
    </p>

    <div class="field">
      <label for="trim-file">Video file</label>
      <input type="file" id="trim-file" accept="video/*" />
      <div class="file-name" id="trim-meta">No file loaded.</div>
    </div>

    <div class="field" id="trim-controls" style="display: none;">
      <label>Start</label>
      <div class="range-row">
        <input type="range" id="trim-start" min="0" max="100" value="0" step="1" />
        <span class="value" id="trim-start-val">00:00</span>
      </div>
      <label>End</label>
      <div class="range-row">
        <input type="range" id="trim-end" min="0" max="100" value="100" step="1" />
        <span class="value" id="trim-end-val">00:00</span>
      </div>
    </div>

    <button class="action" id="trim-export" disabled>Export trimmed video</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;
  let startMs = 0;
  let endMs = 0;

  const fileInput = host.querySelector<HTMLInputElement>('#trim-file')!;
  const meta = host.querySelector<HTMLDivElement>('#trim-meta')!;
  const controls = host.querySelector<HTMLDivElement>('#trim-controls')!;
  const startInput = host.querySelector<HTMLInputElement>('#trim-start')!;
  const endInput = host.querySelector<HTMLInputElement>('#trim-end')!;
  const startVal = host.querySelector<HTMLSpanElement>('#trim-start-val')!;
  const endVal = host.querySelector<HTMLSpanElement>('#trim-end-val')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#trim-export')!;

  function syncSlidersFromDuration(durationMs: number): void {
    startInput.min = '0';
    startInput.max = String(durationMs);
    startInput.step = '100';
    startInput.value = '0';
    endInput.min = '0';
    endInput.max = String(durationMs);
    endInput.step = '100';
    endInput.value = String(durationMs);
    startMs = 0;
    endMs = durationMs;
    startVal.textContent = formatMs(startMs);
    endVal.textContent = formatMs(endMs);
  }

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
      syncSlidersFromDuration(details.duration);
      controls.style.display = 'flex';
      exportBtn.disabled = false;
    } catch (err) {
      meta.textContent = `Failed to read video: ${(err as Error).message}`;
      controls.style.display = 'none';
      exportBtn.disabled = true;
    }
  });

  startInput.addEventListener('input', () => {
    startMs = Number(startInput.value);
    if (startMs >= endMs) {
      startMs = Math.max(0, endMs - 100);
      startInput.value = String(startMs);
    }
    startVal.textContent = formatMs(startMs);
  });

  endInput.addEventListener('input', () => {
    endMs = Number(endInput.value);
    if (endMs <= startMs) {
      endMs = Math.min(Number(endInput.max), startMs + 100);
      endInput.value = String(endMs);
    }
    endVal.textContent = formatMs(endMs);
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
      const composer = new VideolabComposer('Trim sample');
      const durationMs = endMs - startMs;
      // Add the source video to the timeline for the trimmed length.
      const guid = composer.addVideoMedia(
        file.name,
        file.size,
        0,
        durationMs,
        details,
        file,
        file.type || 'video/mp4'
      );
      // Apply the trim by cropping the source from startMs.
      composer.updateMedia(guid, {
        trimStartMs: startMs,
        durationMs,
      });

      statusBar.setStatus('Extracting source audio…');
      await attachSourceAudio(composer, guid, file, {
        startTimeOnTimelineMs: 0,
        trimStartMs: startMs,
        durationMs,
      });

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
        statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'trimmed');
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
