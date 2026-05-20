/**
 * Scenario — Bleeps.
 *
 * Pick a video, select a start/end window, and bleep that window's audio.
 * The original video plays end-to-end. Within the selected window the audio
 * is either replaced with silence ("silent") or a censor tone ("tone").
 */

import { VideolabComposer } from '@videolab/core';
import type { BleepKind, VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createTimeRangeSlider } from '../components/timeRangeSlider';
import { attachSourceAudio, downloadBlob, outputFileNameFor, runExport } from '../util';

export function renderBleepsScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Mutes or replaces a window of the video's audio with a censor tone.
      The video plays through unchanged; only the selected range of the
      audio track is replaced.
    </p>
  `;

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'bleep',
    onChange: (file, details) => {
      videoFile = file;
      videoDetails = details;
      if (details) {
        range.setDuration(details.duration);
        range.setDisabled(false);
      } else {
        range.setDuration(0);
        range.setDisabled(true);
      }
      refreshButton();
    },
  });
  host.appendChild(picker.element);

  const kindField = document.createElement('div');
  kindField.className = 'field';
  kindField.innerHTML = `
    <label for="bleep-kind">Bleep kind</label>
    <select id="bleep-kind">
      <option value="tone">Tone (high-pitched censor)</option>
      <option value="silent">Silent</option>
    </select>
  `;
  host.appendChild(kindField);
  const kindSelect = kindField.querySelector<HTMLSelectElement>('#bleep-kind')!;

  const range = createTimeRangeSlider({
    startLabel: 'Bleep start',
    endLabel: 'Bleep end',
    onChange: () => refreshButton(),
  });
  range.setDisabled(true);
  host.appendChild(range.element);

  const exportBtn = document.createElement('button');
  exportBtn.className = 'action';
  exportBtn.textContent = 'Export with bleep';
  exportBtn.disabled = true;
  host.appendChild(exportBtn);

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  function refreshButton(): void {
    exportBtn.disabled = !(videoFile && videoDetails && range.endMs > range.startMs);
  }

  exportBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails) return;
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Bleeps sample');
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

      // Bleep startTime is parent-relative; with trimStartMs=0 it equals
      // the wall-clock position on the source video.
      composer.addBleep(
        videoGuid,
        kindSelect.value as BleepKind,
        range.startMs,
        range.endMs - range.startMs
      );

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
        statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'bleeped');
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
