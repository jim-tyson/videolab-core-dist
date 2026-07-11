/**
 * Scenario - Crop a region of a video.
 *
 * Pick a video, choose a range with the slider, and draw a rectangle over the
 * preview to select the region to keep. The whole video is always exported; the
 * range only decides which frames are cropped.
 *
 * The output frame is sized one of two ways:
 *
 *  - Partial range (not the whole clip): the output keeps the source video's
 *    frame size. Frames inside the range are drawn as the cropped region
 *    centered on black at native size; frames outside the range are unaffected.
 *  - Whole clip: the output is a standard resolution close to the region
 *    (portrait or landscape based on the region's shape). Every frame is drawn
 *    as the region centered on black.
 */

import { VideolabComposer, pickStandardCropSize } from '@videolab/core';
import type { CropConfig, VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import { createTimeRangeSlider } from '../components/timeRangeSlider';
import { createRegionSelector, type Region } from '../components/regionSelector';
import {
  downloadBlob,
  outputFileNameFor,
  runExportWithOptions,
} from '../util';

// treat the range as the whole clip when both handles are within this many
// milliseconds of the clip's ends, so tiny slider rounding doesn't flip modes.
const WHOLE_CLIP_EPSILON_MS = 20;

export function renderCropScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Crops a rectangular region out of a video. Pick a video, set the crop
      range with the slider, then draw the region on the preview. The whole
      video is exported; only frames inside the range are cropped onto black,
      frames outside it are left unaffected. Cropping the whole clip produces a
      standard-size frame close to the region; a partial range keeps the source
      frame size.
    </p>
  `;

  let videoFile: File | null = null;
  let videoDetails: VideoDetails | null = null;
  let region: Region | undefined;

  const exportEstimate = createExportEstimate();

  // the whole video is always exported, so the estimate runs the full duration.
  // the chosen output size depends on the crop range (whole-clip crops render at
  // a standard size). crop always transcodes, so willTranscode is forced true.
  // crop adds no meaningful per-frame cost beyond a centered drawImage, so no
  // extra multiplier.
  function refreshEstimate(): void {
    if (!videoDetails) {
      exportEstimate.update(null);
      return;
    }
    const durationMs = videoDetails.duration;
    const isWholeClip =
      range.startMs <= WHOLE_CLIP_EPSILON_MS &&
      range.endMs >= videoDetails.duration - WHOLE_CLIP_EPSILON_MS;
    let width = videoDetails.videoWidth;
    let height = videoDetails.videoHeight;
    if (region && isWholeClip) {
      const size = pickStandardCropSize(region.x2 - region.x1, region.y2 - region.y1);
      width = size.width;
      height = size.height;
    }
    exportEstimate.update(videoDetails, {
      willTranscode: true,
      width,
      height,
      durationMs,
    });
  }

  const range = createTimeRangeSlider({
    label: 'Crop range',
    onChange: () => refreshEstimate(),
  });

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'crop',
    onChange: ({ file, details }) => {
      videoFile = file;
      videoDetails = details;
      if (details) {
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

  // region selector: the rectangle to keep, in source video pixels
  const controls = document.createElement('div');
  controls.className = 'field';
  controls.innerHTML = `
    <label>Region</label>
    <div class="crop-region-row" style="display:flex; align-items:center; gap:8px;">
      <span id="crop-region-hint" style="font-size:12px; opacity:0.7;">Draw a region on the preview</span>
    </div>
  `;
  host.appendChild(controls);

  const regionHint = controls.querySelector<HTMLSpanElement>('#crop-region-hint')!;
  const regionRow = controls.querySelector<HTMLDivElement>('.crop-region-row')!;

  const regionSelector = createRegionSelector({
    getVideo: () => picker.element.querySelector<HTMLVideoElement>('video.vp-video'),
    onSelect: (r) => {
      region = r;
      regionHint.textContent = `${r.x1},${r.y1} to ${r.x2},${r.y2} (${r.x2 - r.x1}x${r.y2 - r.y1})`;
      clearRegionBtn.style.display = '';
      refreshEstimate();
      updateExportEnabled();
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
    regionHint.textContent = 'Draw a region on the preview';
    clearRegionBtn.style.display = 'none';
    refreshEstimate();
    updateExportEnabled();
  });

  regionRow.insertBefore(regionSelector.element, regionHint);
  regionRow.insertBefore(clearRegionBtn, regionHint);

  const exportBtn = document.createElement('button');
  exportBtn.className = 'action';
  exportBtn.textContent = 'Export cropped video';
  exportBtn.disabled = true;
  host.appendChild(exportBtn);
  exportEstimate.attachTo(exportBtn);

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  function updateExportEnabled(): void {
    exportBtn.disabled = !(videoFile && videoDetails && region);
  }

  exportBtn.addEventListener('click', async () => {
    if (!videoFile || !videoDetails || !region) {
      statusBar.setError('Pick a video and draw a region first.');
      return;
    }
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition...');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const startMs = range.startMs;
      const endMs = range.endMs;

      // whole clip when the range spans the full duration (within a small
      // rounding tolerance). this decides how the output frame is sized and
      // whether the crop is time-limited.
      const isWholeClip =
        startMs <= WHOLE_CLIP_EPSILON_MS &&
        endMs >= videoDetails.duration - WHOLE_CLIP_EPSILON_MS;

      // always export the whole video; the range only limits which frames crop.
      const durationMs = videoDetails.duration;

      const composer = new VideolabComposer('Crop sample');
      const videoGuid = composer.addVideoMedia(
        videoFile.name,
        videoFile.size,
        0,
        durationMs,
        videoDetails,
        videoFile,
        videoFile.type || 'video/mp4'
      );

      // attach the crop region. for a partial range, limit cropping to that
      // range (frames outside it are left unaffected); for the whole clip, omit
      // the range so every frame is cropped.
      const crop: CropConfig = {
        x1: region.x1,
        y1: region.y1,
        x2: region.x2,
        y2: region.y2,
        ...(isWholeClip ? {} : { startMs, endMs }),
      };
      composer.updateMedia(videoGuid, {
        durationMs,
        crop,
      });

      // size the output frame. whole clip -> standard size close to the region;
      // partial range -> keep the source frame size. both draw the region
      // centered on black.
      const regionWidth = region.x2 - region.x1;
      const regionHeight = region.y2 - region.y1;
      const output = isWholeClip
        ? pickStandardCropSize(regionWidth, regionHeight)
        : { width: videoDetails.videoWidth, height: videoDetails.videoHeight };

      statusBar.setProgress(
        0,
        `Exporting at ${output.width}x${output.height}${isWholeClip ? ' (standard)' : ' (source size)'}`
      );
      const { blob } = await runExportWithOptions(
        composer,
        { width: output.width, height: output.height },
        (p) =>
          statusBar.setProgress(
            p.percentage,
            `Exporting segment ${p.currentSegment}/${p.totalSegments}`
          )
      );

      const fileName = outputFileNameFor(composer, 'crop');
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
