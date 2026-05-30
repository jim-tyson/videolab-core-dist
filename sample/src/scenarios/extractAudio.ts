/**
 * Scenario - Extract audio.
 *
 * Pick a video, click a button to extract its audio track as a WAV file,
 * and download it. Uses `AudioExtractionService.extractAudioFromFile`
 * directly (no composer / no export pipeline).
 */

import {
  AudioExtractionService,
  formatAudioExtractionError,
} from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { downloadBlob } from '../util';

export function renderExtractAudioScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Extracts the audio track from the selected video and downloads it as
      a WAV file. If the video has no audio track the extraction is
      reported as failed. For long or multi-channel sources, use the
      <em>Channels</em> selector to fold to stereo and the <em>Memory budget</em>
      selector to allow a larger decoded-PCM working set.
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

  // ── options (match converter.ts field styling) ─────────────────────
  const optionsHost = document.createElement('div');
  optionsHost.innerHTML = `
    <div class="field">
      <label for="ea-channels">Channels</label>
      <select id="ea-channels">
        <option value="">Source (no downmix)</option>
        <option value="2">Stereo (5.1/7.1 -> 2 via ITU-R BS.775)</option>
        <option value="1">Mono</option>
      </select>
    </div>

    <div class="field">
      <label for="ea-budget">Memory budget (decoded PCM)</label>
      <select id="ea-budget">
        <option value="">Default (500 MB)</option>
        <option value="1000000000">1 GB</option>
        <option value="2000000000">2 GB</option>
        <option value="4000000000">4 GB</option>
        <option value="8000000000">8 GB</option>
        <option value="16000000000">16 GB</option>
      </select>
    </div>

    <div class="field">
      <label for="ea-source-cap">Source size cap (compressed file)</label>
      <select id="ea-source-cap">
        <option value="">Default (1.5 GB)</option>
        <option value="2500000000">2.5 GB</option>
        <option value="4000000000">4 GB</option>
        <option value="8000000000">8 GB</option>
        <option value="16000000000">16 GB</option>
      </select>
    </div>
  `;
  host.appendChild(optionsHost);
  const channelsSelect = optionsHost.querySelector<HTMLSelectElement>('#ea-channels')!;
  const budgetSelect = optionsHost.querySelector<HTMLSelectElement>('#ea-budget')!;
  const sourceCapSelect = optionsHost.querySelector<HTMLSelectElement>('#ea-source-cap')!;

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
      const targetChannels = channelsSelect.value
        ? Number(channelsSelect.value)
        : undefined;
      const memoryBudgetBytes = budgetSelect.value
        ? Number(budgetSelect.value)
        : undefined;
      const compressedSourceBudgetBytes = sourceCapSelect.value
        ? Number(sourceCapSelect.value)
        : undefined;

      const extracted = await AudioExtractionService.extractAudioFromFile(videoFile, {
        targetChannels,
        memoryBudgetBytes,
        compressedSourceBudgetBytes,
      });
      downloadBlob(extracted.file, extracted.file.name);
      statusBar.setStatus(
        `Done. Saved ${extracted.file.name} (${(extracted.file.size / 1024 / 1024).toFixed(2)} MB, ` +
          `${(extracted.duration / 1000).toFixed(1)}s, ${extracted.channels}ch @ ${extracted.sampleRate} Hz).`
      );
    } catch (err) {
      statusBar.setError(formatAudioExtractionError(err));
    } finally {
      extractBtn.disabled = false;
    }
  });
}
