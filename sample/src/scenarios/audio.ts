/**
 * Scenario 3 — Custom audio replacement.
 *
 * Replaces the video's audio with a supplied audio file over a chosen
 * range. If the range covers the full video, exports a single file.
 * Otherwise the source is split into up to three parts (head with
 * original audio, middle with replacement audio, tail with original
 * audio); each part is exported separately and downloaded.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import { createTimeRangeSlider } from '../components/timeRangeSlider';
import {
  downloadBlob,
  formatMs,
  outputFileNameFor,
  runExport,
  stitchExportedBlobs,
} from '../util';

/** Minimum source length (ms) of any individual part to keep exports valid. */
const MIN_PART_MS = 100;

interface Part {
  label: string;
  sourceStartMs: number;
  sourceEndMs: number;
  replaceAudio: boolean;
}

function buildParts(
  totalMs: number,
  segStartMs: number,
  segEndMs: number
): Part[] {
  const parts: Part[] = [];
  if (segStartMs > 0) {
    parts.push({
      label: 'part1-head',
      sourceStartMs: 0,
      sourceEndMs: segStartMs,
      replaceAudio: false,
    });
  }
  parts.push({
    label: parts.length === 0 ? 'part1-replaced' : `part${parts.length + 1}-replaced`,
    sourceStartMs: segStartMs,
    sourceEndMs: segEndMs,
    replaceAudio: true,
  });
  if (segEndMs < totalMs) {
    parts.push({
      label: `part${parts.length + 1}-tail`,
      sourceStartMs: segEndMs,
      sourceEndMs: totalMs,
      replaceAudio: false,
    });
  }
  return parts;
}

async function probeAudioDurationMs(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.src = url;
    audio.addEventListener('loadedmetadata', () => {
      URL.revokeObjectURL(url);
      resolve(Math.round(audio.duration * 1000));
    });
    audio.addEventListener('error', () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Failed to read audio duration for ${file.name}`));
    });
  });
}

export function renderAudioScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Replaces the video's audio with a supplied audio file over a
      chosen range. With the range at the full duration, exports a
      single file. With a sub-range, splits the source on the segment
      boundaries and downloads each part separately (the middle part
      uses the replacement audio), or enable "Stitch output" to
      concatenate them into a single file.
    </p>

    <div id="aud-video-host"></div>

    <div class="field">
      <label for="aud-audio">Audio file</label>
      <input type="file" id="aud-audio" accept="audio/*" />
      <div class="file-name" id="aud-audio-meta">No audio loaded.</div>
    </div>

    <div id="aud-range-host"></div>

    <div class="field">
      <label>
        <input type="checkbox" id="aud-stitch" />
        Stitch output to single video
      </label>
    </div>

    <button class="action" id="aud-export" disabled>Export all parts</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;
  let audioFile: File | null = null;
  let audioDurationMs = 0;

  const audioInput = host.querySelector<HTMLInputElement>('#aud-audio')!;
  const audioMeta = host.querySelector<HTMLDivElement>('#aud-audio-meta')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#aud-export')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);
  const stitchCheckbox = host.querySelector<HTMLInputElement>('#aud-stitch')!;

  function refreshExportLabel(): void {
    const singleOutput = stitchCheckbox.checked || stitchCheckbox.disabled;
    exportBtn.textContent = singleOutput ? 'Export video' : 'Export all parts';
  }

  function refreshStitchAvailable(): void {
    const totalMs = videoDetails?.duration ?? 0;
    const multiPart = totalMs > 0 && (range.startMs > 0 || range.endMs < totalMs);
    const wasDisabled = stitchCheckbox.disabled;
    stitchCheckbox.disabled = !multiPart;
    if (!multiPart) stitchCheckbox.checked = true;
    else if (wasDisabled) stitchCheckbox.checked = true;
    refreshExportLabel();
  }

  stitchCheckbox.addEventListener('change', refreshExportLabel);

  const range = createTimeRangeSlider({
    label: 'Replace audio in range',
    onChange: () => refreshStitchAvailable(),
  });
  host.querySelector<HTMLDivElement>('#aud-range-host')!.replaceWith(range.element);
  refreshStitchAvailable();

  function refreshButton(): void {
    exportBtn.disabled = !(videoFile && videoDetails && audioFile);
  }

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'aud',
    onChange: ({ file: f, details: d }) => {
      videoFile = f;
      videoDetails = d;
      exportEstimate.update(d);
      if (f && d) {
        range.setDuration(d.duration);
        range.setRange(0, d.duration);
      } else {
        range.setDuration(0);
      }
      refreshButton();
      refreshStitchAvailable();
    },
  });
  host.querySelector<HTMLDivElement>('#aud-video-host')!.replaceWith(picker.element);
  range.bindPreview(picker);

  audioInput.addEventListener('change', async () => {
    const picked = audioInput.files?.[0];
    if (!picked) {
      audioFile = null;
      audioDurationMs = 0;
      audioMeta.textContent = 'No audio loaded.';
    } else {
      audioFile = picked;
      audioMeta.textContent = `Loading ${picked.name}…`;
      try {
        audioDurationMs = await probeAudioDurationMs(picked);
        audioMeta.textContent = `${picked.name} — ${formatMs(audioDurationMs)}`;
      } catch (err) {
        audioMeta.textContent = `Failed to read audio: ${(err as Error).message}`;
        audioFile = null;
        audioDurationMs = 0;
      }
    }
    refreshButton();
  });

  async function exportOne(
    part: Part,
    index: number,
    total: number
  ): Promise<{ blob: Blob; fileName: string }> {
    // ============================================================
    //  This is where the magic begins
    // ============================================================
    const composer = new VideolabComposer(`Custom audio sample - ${part.label}`);
    const partDuration = part.sourceEndMs - part.sourceStartMs;

    const videoGuid = composer.addVideoMedia(
      videoFile!.name,
      videoFile!.size,
      0,
      partDuration,
      videoDetails!,
      videoFile!,
      videoFile!.type || 'video/mp4'
    );
    composer.updateMedia(videoGuid, {
      trimStartMs: part.sourceStartMs,
      durationMs: partDuration,
    });

    if (part.replaceAudio && audioFile) {
      // Mute the source video's audio on this part only.
      composer.updateMedia(videoGuid, { videoAudioVolume: 0 });
      // Add the replacement audio capped to this part's duration.
      const audioPlayMs = Math.min(audioDurationMs, partDuration);
      composer.addAudioMedia(
        audioFile.name,
        audioFile.size,
        audioFile,
        /* startTimeMs */ 0,
        audioPlayMs,
        /* maxDurationMs */ audioDurationMs,
        /* volume */ 100,
        /* zIndex */ 0,
        audioFile.type || 'audio/wav'
      );
    }

    const blob = await runExport(
      composer,
      (p) =>
        statusBar.setProgress(
          p.percentage,
          `Exporting ${part.label} (${index}/${total}) - segment ${p.currentSegment}/${p.totalSegments}`
        )
    );
    const fileName = outputFileNameFor(composer, part.label);
    return { blob, fileName };
  }

  exportBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails || !audioFile) return;
    const totalMs = videoDetails.duration;

    let segStart = Math.max(0, Math.min(totalMs, range.startMs));
    let segEnd = Math.max(segStart, Math.min(totalMs, range.endMs));
    if (segEnd - segStart < MIN_PART_MS) {
      segStart = 0;
      segEnd = totalMs;
    }
    if (segStart > 0 && segStart < MIN_PART_MS) segStart = 0;
    if (segEnd < totalMs && totalMs - segEnd < MIN_PART_MS) segEnd = totalMs;

    const parts = buildParts(totalMs, segStart, segEnd);

    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      const results: { blob: Blob; fileName: string }[] = [];
      for (let i = 0; i < parts.length; i++) {
        statusBar.setProgress(0, `Exporting ${parts[i].label}`);
        const r = await exportOne(parts[i], i + 1, parts.length);
        results.push(r);
      }
      if (stitchCheckbox.checked && results.length > 1) {
        statusBar.setProgress(0, 'Stitching parts');
        const stitched = await stitchExportedBlobs(
          results,
          'custom-audio-stitched',
          (p) =>
            statusBar.setProgress(
              p.percentage,
              `Stitching - segment ${p.currentSegment}/${p.totalSegments}`
            )
        );
        downloadBlob(stitched.blob, stitched.fileName);
        statusBar.setStatus(
          `Done. Saved ${stitched.fileName} (${(stitched.blob.size / 1024 / 1024).toFixed(2)} MB).`
        );
      } else {
        for (const r of results) downloadBlob(r.blob, r.fileName);
        const summary = results
          .map((r) => `${r.fileName} (${(r.blob.size / 1024 / 1024).toFixed(2)} MB)`)
          .join(', ');
        statusBar.setStatus(`Done. Saved ${summary}.`);
      }
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}
