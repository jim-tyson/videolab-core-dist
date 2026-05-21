/**
 * Scenario - Extract audio.
 *
 * Pick a video, click a button to extract its audio track as a WAV file,
 * and download it. Uses `AudioExtractionService.extractAudioAsWAV` directly
 * (no composer / no export pipeline).
 */

import { AudioExtractionService } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { demuxerFor, downloadBlob } from '../util';

export function renderExtractAudioScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Extracts the audio track from the selected video and downloads it as
      a WAV file. If the video has no audio track the extraction is
      reported as failed.
    </p>
  `;

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'ea',
    onChange: ({ file, details }) => {
      videoFile = file;
      videoDetails = details;
      extractBtn.disabled = !file || !details;
    },
  });
  host.appendChild(picker.element);

  const extractBtn = document.createElement('button');
  extractBtn.className = 'action';
  extractBtn.textContent = 'Extract audio';
  extractBtn.disabled = true;
  host.appendChild(extractBtn);

  const statusBar = createStatusBar();
  host.appendChild(statusBar.element);

  extractBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails) return;
    extractBtn.disabled = true;
    statusBar.setStatus('Extracting audio…');

    try {
      const demuxer = demuxerFor(videoFile);
      const details = await demuxer.getDetails();
      if (!details.audioCodec) {
        statusBar.setError('This video has no audio track.');
        return;
      }
      const extracted = await AudioExtractionService.extractAudioAsWAV({
        demuxer,
        videoFileName: videoFile.name,
      });
      const baseName = videoFile.name.replace(/\.[^.]+$/, '');
      const outName = `${baseName}-audio.wav`;
      downloadBlob(extracted.file, outName);
      statusBar.setStatus(
        `Done. Saved ${outName} (${(extracted.file.size / 1024 / 1024).toFixed(2)} MB, ` +
          `${(extracted.duration / 1000).toFixed(1)}s, ${extracted.channels}ch @ ${extracted.sampleRate} Hz).`
      );
    } catch (err) {
      statusBar.setError(`Extract failed: ${(err as Error).message}`);
    } finally {
      extractBtn.disabled = false;
    }
  });
}
