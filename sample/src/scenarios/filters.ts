/**
 * Scenario — Filters.
 *
 * Pick a video, choose one of the library's `VideoFilterType` values from
 * a dropdown, and export the video with the filter applied. The filter is
 * applied during compositing via the CSS filter pipeline.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails, VideoFilterType } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import { downloadBlob, outputFileNameFor, runExport } from '../util';

const FILTER_OPTIONS: Array<{ value: VideoFilterType; label: string }> = [
  { value: 'BlackAndWhite', label: 'Black & White' },
  { value: 'Brightness', label: 'Brightness' },
  { value: 'Contrast', label: 'Contrast' },
  { value: 'CoolTone', label: 'Cool Tone' },
  { value: 'Dreamy', label: 'Dreamy' },
  { value: 'HighContrastBW', label: 'High Contrast B&W' },
  { value: 'HueRotate', label: 'Hue Rotate' },
  { value: 'Invert', label: 'Invert' },
  { value: 'Saturate', label: 'Saturate' },
  { value: 'Sepia', label: 'Sepia' },
  { value: 'Vintage', label: 'Vintage' },
  { value: 'WarmTone', label: 'Warm Tone' },
  { value: 'Blur-50' as VideoFilterType, label: 'Blur' },
  { value: 'TintRed-60' as VideoFilterType, label: 'Tint (Red)' },
  { value: 'TintGreen-60' as VideoFilterType, label: 'Tint (Green)' },
  { value: 'TintBlue-60' as VideoFilterType, label: 'Tint (Blue)' },
];

export function renderFiltersScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Applies one or more video filters to the source and re-exports.
      Selected filters are applied in the order shown below.
    </p>
  `;

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'flt',
    onChange: ({ file, details }) => {
      videoFile = file;
      videoDetails = details;
      exportEstimate.update(details);
      exportBtn.disabled = !(file && details);
    },
  });
  host.appendChild(picker.element);

  const filterField = document.createElement('div');
  filterField.className = 'field';
  filterField.innerHTML = `
    <label>Filters (select one or more)</label>
    <div id="flt-list" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 4px 12px; margin-top: 4px;">
      ${FILTER_OPTIONS.map(
        (o) => `
          <label style="display:flex; align-items:center; gap:6px; font-weight:normal;">
            <input type="checkbox" class="flt-check" value="${o.value}" />
            <span>${o.label}</span>
          </label>
        `
      ).join('')}
    </div>
  `;
  host.appendChild(filterField);
  const filterChecks = Array.from(
    filterField.querySelectorAll<HTMLInputElement>('input.flt-check')
  );

  const exportBtn = document.createElement('button');
  exportBtn.className = 'action';
  exportBtn.textContent = 'Export with filters';
  exportBtn.disabled = true;
  host.appendChild(exportBtn);

  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  exportBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails) return;
    const selectedFilters = filterChecks
      .filter((c) => c.checked)
      .map((c) => c.value as VideoFilterType);
    if (selectedFilters.length === 0) {
      statusBar.setError('Select at least one filter.');
      return;
    }
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Filters sample');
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
      // Apply the selected visual filters (in checkbox order).
      composer.updateMedia(videoGuid, {
        filters: selectedFilters,
      });

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(
        composer,
        (p) =>
          statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'filtered');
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
