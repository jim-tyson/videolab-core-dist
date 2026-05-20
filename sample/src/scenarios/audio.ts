/**
 * Scenario 3 — Custom audio replacement.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import {
  downloadBlob,
  formatMs,
  loadVideoMetadata,
  outputFileNameFor,
  runExport,
} from '../util';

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
      Mutes the video's original audio track and replaces it with a
      supplied audio file.
    </p>

    <div class="field">
      <label for="aud-video">Video file</label>
      <input type="file" id="aud-video" accept="video/*" />
      <div class="file-name" id="aud-video-meta">No video loaded.</div>
    </div>

    <div class="field">
      <label for="aud-audio">Audio file</label>
      <input type="file" id="aud-audio" accept="audio/*" />
      <div class="file-name" id="aud-audio-meta">No audio loaded.</div>
    </div>

    <button class="action" id="aud-export" disabled>Export with new audio</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;
  let audioFile: File | null = null;
  let audioDurationMs = 0;

  const videoInput = host.querySelector<HTMLInputElement>('#aud-video')!;
  const audioInput = host.querySelector<HTMLInputElement>('#aud-audio')!;
  const videoMeta = host.querySelector<HTMLDivElement>('#aud-video-meta')!;
  const audioMeta = host.querySelector<HTMLDivElement>('#aud-audio-meta')!;
  const exportBtn = host.querySelector<HTMLButtonElement>('#aud-export')!;

  function refreshButton(): void {
    exportBtn.disabled = !(videoFile && videoDetails && audioFile);
  }

  videoInput.addEventListener('change', async () => {
    const picked = videoInput.files?.[0];
    if (!picked) return;
    videoFile = picked;
    videoMeta.textContent = `Loading ${picked.name}…`;
    try {
      videoDetails = await loadVideoMetadata(picked);
      videoMeta.textContent = `${picked.name} — ${videoDetails.videoWidth}×${videoDetails.videoHeight}, ${formatMs(
        videoDetails.duration
      )}`;
    } catch (err) {
      videoMeta.textContent = `Failed to read video: ${(err as Error).message}`;
      videoFile = null;
      videoDetails = null;
    }
    refreshButton();
  });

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

  exportBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails || !audioFile) return;
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Custom audio sample');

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
      // Mute the source video's audio so only the custom audio plays.
      composer.updateMedia(videoGuid, { videoAudioVolume: 0 });

      const audioDuration = Math.min(audioDurationMs, videoDetails.duration);
      // Add the user's audio file as a standalone audio track.
      composer.addAudioMedia(
        audioFile.name,
        audioFile.size,
        audioFile,
        /* startTimeMs */ 0,
        audioDuration,
        /* maxDurationMs */ audioDurationMs,
        /* volume */ 100,
        /* zIndex */ 0,
        audioFile.type || 'audio/wav'
      );

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
        statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'custom-audio');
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
