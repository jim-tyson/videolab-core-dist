/**
 * Scenario - Green screen (chroma key).
 *
 * Pick a video shot against a solid-color backdrop, pick a background image,
 * choose the key color and tune tolerance, edge softness, and spill
 * suppression. During export the key color is removed from every frame and the
 * background image shows through.
 *
 * The keying runs per-pixel in the frame compositor, so it is applied to the
 * full-frame base video (not a picture-in-picture overlay).
 */

import { VideolabComposer } from '@videolab/core';
import type { ChromaKeyConfig, VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import { createTimeRangeSlider } from '../components/timeRangeSlider';
import { createColorEyedropper } from '../components/colorEyedropper';
import { createRegionSelector, type Region } from '../components/regionSelector';
import { downloadBlob, outputFileNameFor, runExport } from '../util';

export function renderGreenScreenScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Removes a solid backdrop color from a video and shows a background image
      through it. Pick a video, pick a background image, choose the key color,
      then tune tolerance, edge softness, and spill suppression. Use the range
      slider to limit keying to a portion of the video.
    </p>
  `;

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;
  let backgroundFile: File | null = null;

  // recompute the pre-export estimate, weighting the green screen cost by how
  // much of the clip (time range) and how much of the frame (region) it covers.
  // defined as a hoisted declaration so the picker/range/region handlers below
  // can call it; the vars it reads are initialized before any handler fires.
  function refreshEstimate(): void {
    if (!videoDetails) {
      exportEstimate.update(null);
      return;
    }
    const total = videoDetails.duration || 0;
    const affectedMs = Math.max(0, range.endMs - range.startMs);
    const durationFraction = total > 0 ? affectedMs / total : 1;
    let regionFraction = 1;
    if (region) {
      const rw = Math.abs(region.x2 - region.x1);
      const rh = Math.abs(region.y2 - region.y1);
      const area = (videoDetails.videoWidth || 0) * (videoDetails.videoHeight || 0);
      regionFraction = area > 0 ? (rw * rh) / area : 1;
    }
    exportEstimate.update(videoDetails, {
      hasChromaKey: true,
      chromaKeyDurationFraction: durationFraction,
      chromaKeyRegionFraction: regionFraction,
    });
  }

  const range = createTimeRangeSlider({
    label: 'Green screen active range',
    onChange: () => refreshEstimate(),
  });

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'gs',
    onChange: ({ file, details }) => {
      videoFile = file;
      videoDetails = details;
      if (details) {
        // default to keying the whole clip
        range.setDuration(details.duration);
        range.setRange(0, details.duration);
      } else {
        range.setDuration(0);
      }
      refreshEstimate();
      updateExportEnabled();
    },
  });
  host.appendChild(picker.element);
  host.appendChild(range.element);
  range.bindPreview(picker);

  // background image picker
  const bgField = document.createElement('div');
  bgField.className = 'field';
  bgField.innerHTML = `
    <label for="gs-bg">Background image</label>
    <input type="file" id="gs-bg" accept="image/*" />
    <img id="gs-bg-preview" alt="" style="display:none; max-width:220px; margin-top:8px; border-radius:6px;" />
  `;
  host.appendChild(bgField);
  const bgInput = bgField.querySelector<HTMLInputElement>('#gs-bg')!;
  const bgPreview = bgField.querySelector<HTMLImageElement>('#gs-bg-preview')!;
  let bgPreviewUrl: string | null = null;
  bgInput.addEventListener('change', () => {
    backgroundFile = bgInput.files?.[0] ?? null;
    if (bgPreviewUrl) {
      URL.revokeObjectURL(bgPreviewUrl);
      bgPreviewUrl = null;
    }
    if (backgroundFile) {
      bgPreviewUrl = URL.createObjectURL(backgroundFile);
      bgPreview.src = bgPreviewUrl;
      bgPreview.style.display = 'block';
    } else {
      bgPreview.style.display = 'none';
    }
    updateExportEnabled();
  });

  // key color + tuning controls
  const controls = document.createElement('div');
  controls.className = 'field';
  controls.innerHTML = `
    <label for="gs-color">Key color</label>
    <div class="gs-color-row" style="display:flex; align-items:center; gap:8px;">
      <input type="color" id="gs-color" value="#00ff00" />
      <span id="gs-pick-hint" style="font-size:12px; opacity:0.7;"></span>
    </div>

    <label>Region</label>
    <div class="gs-region-row" style="display:flex; align-items:center; gap:8px;">
      <span id="gs-region-hint" style="font-size:12px; opacity:0.7;">Whole frame</span>
    </div>

    <label for="gs-tolerance">Tolerance: <span id="gs-tolerance-val">2</span></label>
    <input type="range" id="gs-tolerance" min="0" max="100" value="2" />

    <label for="gs-softness">Edge softness: <span id="gs-softness-val">15</span></label>
    <input type="range" id="gs-softness" min="0" max="100" value="15" />

    <label for="gs-spill">Spill suppression: <span id="gs-spill-val">10</span></label>
    <input type="range" id="gs-spill" min="0" max="100" value="10" />
  `;
  host.appendChild(controls);

  const colorInput = controls.querySelector<HTMLInputElement>('#gs-color')!;
  const pickHint = controls.querySelector<HTMLSpanElement>('#gs-pick-hint')!;
  const toleranceInput = controls.querySelector<HTMLInputElement>('#gs-tolerance')!;
  const softnessInput = controls.querySelector<HTMLInputElement>('#gs-softness')!;
  const spillInput = controls.querySelector<HTMLInputElement>('#gs-spill')!;
  const toleranceVal = controls.querySelector<HTMLSpanElement>('#gs-tolerance-val')!;
  const softnessVal = controls.querySelector<HTMLSpanElement>('#gs-softness-val')!;
  const spillVal = controls.querySelector<HTMLSpanElement>('#gs-spill-val')!;

  // eyedropper: sample the key color from the preview
  const eyedropper = createColorEyedropper({
    getVideo: () => picker.element.querySelector<HTMLVideoElement>('video.vp-video'),
    onPick: (hex) => {
      colorInput.value = hex;
    },
    onStatus: (message) => {
      pickHint.textContent = message;
    },
  });
  controls
    .querySelector<HTMLDivElement>('.gs-color-row')!
    .insertBefore(eyedropper.element, pickHint);

  // region: optional rectangle limiting where keying is applied
  let region: Region | undefined;
  const regionHint = controls.querySelector<HTMLSpanElement>('#gs-region-hint')!;
  const regionRow = controls.querySelector<HTMLDivElement>('.gs-region-row')!;

  const regionSelector = createRegionSelector({
    getVideo: () => picker.element.querySelector<HTMLVideoElement>('video.vp-video'),
    onSelect: (r) => {
      region = r;
      regionHint.textContent = `${r.x1},${r.y1} to ${r.x2},${r.y2}`;
      clearRegionBtn.style.display = '';
      refreshEstimate();
    },
    onStatus: (message) => {
      regionHint.textContent = message;
    },
  });

  const clearRegionBtn = document.createElement('button');
  clearRegionBtn.type = 'button';
  clearRegionBtn.className = 'action';
  clearRegionBtn.textContent = 'Clear';
  clearRegionBtn.style.margin = '0';
  clearRegionBtn.style.display = 'none';
  clearRegionBtn.addEventListener('click', () => {
    region = undefined;
    regionHint.textContent = 'Whole frame';
    clearRegionBtn.style.display = 'none';
    refreshEstimate();
  });

  regionRow.insertBefore(regionSelector.element, regionHint);
  regionRow.insertBefore(clearRegionBtn, regionHint);

  toleranceInput.addEventListener('input', () => {
    toleranceVal.textContent = toleranceInput.value;
  });
  softnessInput.addEventListener('input', () => {
    softnessVal.textContent = softnessInput.value;
  });
  spillInput.addEventListener('input', () => {
    spillVal.textContent = spillInput.value;
  });

  const exportBtn = document.createElement('button');
  exportBtn.className = 'action';
  exportBtn.textContent = 'Export with green screen';
  exportBtn.disabled = true;
  host.appendChild(exportBtn);

  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  function updateExportEnabled(): void {
    exportBtn.disabled = !(videoFile && videoDetails && backgroundFile);
  }

  exportBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails || !backgroundFile) {
      statusBar.setError('Pick a video and a background image first.');
      return;
    }
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition...');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Green screen sample');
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

      // Configure the green screen: key color, tuning, and the background image
      // shown through the keyed regions.
      const chromaKey: ChromaKeyConfig = {
        color: colorInput.value,
        tolerance: Number(toleranceInput.value),
        softness: Number(softnessInput.value),
        spillSuppression: Number(spillInput.value),
        startMs: range.startMs,
        endMs: range.endMs,
        region,
        backgroundImageFile: backgroundFile,
        backgroundImageFileName: backgroundFile.name,
      };
      composer.updateMedia(videoGuid, { chromaKey });

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
        statusBar.setProgress(
          p.percentage,
          `Exporting segment ${p.currentSegment}/${p.totalSegments}`
        )
      );

      const fileName = outputFileNameFor(composer, 'greenscreen');
      downloadBlob(blob, fileName);
      statusBar.setStatus(
        `Done. Saved ${fileName} (${(blob.size / 1024 / 1024).toFixed(2)} MB).`
      );
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}
