/**
 * Scenario - Convert a video.
 *
 * Picks a single video and re-encodes it with optional overrides:
 *   - Output container (MP4 always available; WebM only when the source
 *     is already WebM).
 *   - Resize to a standard resolution preset (preserving aspect ratio)
 *     or keep the source resolution.
 *   - Target video bitrate (kbps).
 *   - Target frame rate (fps).
 *
 * Empty/unchanged settings export at source resolution / auto bitrate /
 * source frame rate. When the source is not already MP4, the MP4 option
 * forces transcoding into MP4.
 */

import { VideolabComposer, buildResolutionPresets } from '@videolab/core';
import type { VideoDetails, ExportResolution } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import { downloadBlob, runExportWithOptions } from '../util';

type OutputFormat = 'auto' | 'mp4' | 'webm';

// Common target bitrates in bits/sec, ordered high-to-low. Shown only when
// less than or equal to the source bitrate.
const BITRATE_PRESETS: { bps: number; label: string }[] = [
  { bps: 20_000_000, label: '20 Mbps' },
  { bps: 15_000_000, label: '15 Mbps' },
  { bps: 10_000_000, label: '10 Mbps' },
  { bps: 8_000_000, label: '8 Mbps' },
  { bps: 6_000_000, label: '6 Mbps' },
  { bps: 4_000_000, label: '4 Mbps' },
  { bps: 3_000_000, label: '3 Mbps' },
  { bps: 2_000_000, label: '2 Mbps' },
  { bps: 1_500_000, label: '1.5 Mbps' },
  { bps: 1_000_000, label: '1 Mbps' },
  { bps: 750_000, label: '750 kbps' },
  { bps: 500_000, label: '500 kbps' },
];

// Common target frame rates, ordered high-to-low. Shown only when less than
// or equal to the source frame rate.
const FPS_PRESETS: number[] = [120, 60, 50, 30, 29.97, 25, 24, 15];

function fpsLabel(fps: number): string {
  return Number.isInteger(fps) ? `${fps} fps` : `${fps.toFixed(2)} fps`;
}

function sourceExt(file: File): string {
  return file.name.match(/\.([^.]+)$/)?.[1]?.toLowerCase() ?? '';
}

function isWebMSource(file: File): boolean {
  // Only true .webm sources can passthrough into a WebM container today.
  // MKV containers can hold codecs the library cannot re-mux into WebM
  // safely (notably H.264), so MKV is excluded here. See
  // documentation/mkv-passthrough-plan.md.
  return sourceExt(file) === 'webm';
}

function isMp4Source(file: File): boolean {
  const ext = sourceExt(file);
  return ext === 'mp4' || ext === 'm4v';
}

export function renderConverterScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Re-encodes a video with optional resize, bitrate, and frame-rate
      overrides. Leave a control on its default to keep the source value.
      For non-MP4 sources you can additionally force MP4 output.
    </p>

    <div id="cv-picker-host"></div>

    <div class="field">
      <label for="cv-format">Output format</label>
      <select id="cv-format">
        <option value="auto">Auto (match source)</option>
      </select>
    </div>

    <div class="field">
      <label for="cv-resolution">Resolution</label>
      <select id="cv-resolution" disabled>
        <option value="source">Source</option>
      </select>
    </div>

    <div class="field">
      <label for="cv-bitrate">Video bitrate</label>
      <select id="cv-bitrate" disabled>
        <option value="source">Source</option>
      </select>
    </div>

    <div class="field">
      <label for="cv-fps">Frame rate</label>
      <select id="cv-fps" disabled>
        <option value="source">Source</option>
      </select>
    </div>

    <button class="action" id="cv-export" disabled>Export</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;
  let presets: ExportResolution[] = [];

  const exportBtn = host.querySelector<HTMLButtonElement>('#cv-export')!;
  const formatSelect = host.querySelector<HTMLSelectElement>('#cv-format')!;
  const resolutionSelect = host.querySelector<HTMLSelectElement>('#cv-resolution')!;
  const bitrateSelect = host.querySelector<HTMLSelectElement>('#cv-bitrate')!;
  const fpsSelect = host.querySelector<HTMLSelectElement>('#cv-fps')!;

  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  function passthroughBroken(): boolean {
    // any override that forces the library to re-encode rather than copy.
    // Resolution preset index 0 is "source" - any other selected preset
    // requires re-encoding. Explicit bitrate / fps choices also force it.
    const resIdx = Number(resolutionSelect.value);
    const resizing =
      !resolutionSelect.disabled &&
      Number.isFinite(resIdx) &&
      resIdx > 0;
    return (
      resizing ||
      bitrateSelect.value !== 'source' ||
      fpsSelect.value !== 'source'
    );
  }

  function refreshFormatOptions(): void {
    // "Auto (match source)" can only honor the source container on a
    // passthrough export. For non-MP4 sources, any override that forces
    // re-encoding makes matching impossible (the library can mux MP4 and
    // passthrough-WebM, but cannot encode into WebM or .mov). In that case
    // collapse the dropdown to MP4 only.
    formatSelect.innerHTML = '';

    const nonMp4Source = !!file && !isMp4Source(file);
    const lockToMp4 = nonMp4Source && passthroughBroken();

    if (lockToMp4) {
      const mp4Opt = document.createElement('option');
      mp4Opt.value = 'mp4';
      mp4Opt.textContent = 'MP4';
      formatSelect.appendChild(mp4Opt);
      formatSelect.value = 'mp4';
      formatSelect.disabled = true;
      return;
    }

    formatSelect.disabled = false;

    const autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = 'Auto (match source)';
    formatSelect.appendChild(autoOpt);

    const mp4Opt = document.createElement('option');
    mp4Opt.value = 'mp4';
    mp4Opt.textContent = 'MP4';
    formatSelect.appendChild(mp4Opt);

    if (file && isWebMSource(file)) {
      const webmOpt = document.createElement('option');
      webmOpt.value = 'webm';
      webmOpt.textContent = 'WebM';
      formatSelect.appendChild(webmOpt);
    }

    formatSelect.value = 'auto';
  }

  function refreshResolutionOptions(): void {
    resolutionSelect.innerHTML = '';
    if (!details || !details.videoWidth || !details.videoHeight) {
      const opt = document.createElement('option');
      opt.value = 'source';
      opt.textContent = 'Source';
      resolutionSelect.appendChild(opt);
      resolutionSelect.disabled = true;
      presets = [];
      return;
    }
    presets = buildResolutionPresets(details.videoWidth, details.videoHeight);
    presets.forEach((preset, index) => {
      const opt = document.createElement('option');
      opt.value = String(index);
      opt.textContent =
        index === 0
          ? `Source (${preset.width}x${preset.height})`
          : `${preset.label} (${preset.width}x${preset.height})`;
      resolutionSelect.appendChild(opt);
    });
    resolutionSelect.value = '0';
    resolutionSelect.disabled = false;
  }

  function refreshBitrateOptions(): void {
    bitrateSelect.innerHTML = '';
    const sourceOpt = document.createElement('option');
    sourceOpt.value = 'source';
    const sourceBps = details?.videoBitrate ?? 0;
    sourceOpt.textContent = sourceBps
      ? `Source (~${(sourceBps / 1_000_000).toFixed(1)} Mbps)`
      : 'Source';
    bitrateSelect.appendChild(sourceOpt);

    if (!details) {
      bitrateSelect.disabled = true;
      return;
    }

    // Without a known source bitrate, fall back to a generous cap so the
    // user still gets useful choices.
    const cap = sourceBps > 0 ? sourceBps : 20_000_000;
    for (const preset of BITRATE_PRESETS) {
      if (preset.bps > cap) continue;
      const opt = document.createElement('option');
      opt.value = String(preset.bps);
      opt.textContent = preset.label;
      bitrateSelect.appendChild(opt);
    }
    bitrateSelect.value = 'source';
    bitrateSelect.disabled = false;
  }

  function refreshFpsOptions(): void {
    fpsSelect.innerHTML = '';
    const sourceFps = details?.videoFrameRate ?? 0;
    const sourceOpt = document.createElement('option');
    sourceOpt.value = 'source';
    sourceOpt.textContent = sourceFps
      ? `Source (${fpsLabel(sourceFps)})`
      : 'Source';
    fpsSelect.appendChild(sourceOpt);

    if (!details) {
      fpsSelect.disabled = true;
      return;
    }

    const cap = sourceFps > 0 ? sourceFps : 120;
    // Allow a tiny tolerance so e.g. 29.97 source still surfaces a "30 fps"
    // entry only if it actually fits.
    for (const fps of FPS_PRESETS) {
      if (fps > cap + 0.05) continue;
      const opt = document.createElement('option');
      opt.value = String(fps);
      opt.textContent = fpsLabel(fps);
      fpsSelect.appendChild(opt);
    }
    fpsSelect.value = 'source';
    fpsSelect.disabled = false;
  }

  function refreshEstimate(): void {
    if (!details) {
      exportEstimate.update(null);
      return;
    }
    let width: number | undefined;
    let height: number | undefined;
    const presetIndex = Number(resolutionSelect.value);
    if (
      !resolutionSelect.disabled &&
      Number.isFinite(presetIndex) &&
      presets[presetIndex] &&
      presetIndex > 0
    ) {
      width = presets[presetIndex].width;
      height = presets[presetIndex].height;
    }
    let frameRate: number | undefined;
    const fpsValue = fpsSelect.value;
    if (fpsValue !== 'source') {
      const parsed = Number(fpsValue);
      if (Number.isFinite(parsed) && parsed > 0) frameRate = parsed;
    }
    exportEstimate.update(details, { width, height, frameRate });
  }

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'cv',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      exportBtn.disabled = !(f && d);
      refreshFormatOptions();
      refreshResolutionOptions();
      refreshBitrateOptions();
      refreshFpsOptions();
      refreshEstimate();
    },
  });
  host.querySelector<HTMLDivElement>('#cv-picker-host')!.replaceWith(picker.element);

  resolutionSelect.addEventListener('change', () => {
    refreshFormatOptions();
    refreshEstimate();
  });
  fpsSelect.addEventListener('change', () => {
    refreshFormatOptions();
    refreshEstimate();
  });
  bitrateSelect.addEventListener('change', () => {
    refreshFormatOptions();
    refreshEstimate();
  });
  formatSelect.addEventListener('change', refreshEstimate);

  refreshFormatOptions();
  refreshResolutionOptions();
  refreshBitrateOptions();
  refreshFpsOptions();

  exportBtn.addEventListener('click', async () => {
    if (!file || !details) return;

    const containerChoice = formatSelect.value as OutputFormat;
    const bitrateValue = bitrateSelect.value;
    const fpsValue = fpsSelect.value;

    let bitrate: number | undefined;
    if (bitrateValue !== 'source') {
      const parsed = Number(bitrateValue);
      if (Number.isFinite(parsed) && parsed > 0) bitrate = parsed;
    }

    let frameRate: number | undefined;
    if (fpsValue !== 'source') {
      const parsed = Number(fpsValue);
      if (Number.isFinite(parsed) && parsed > 0) frameRate = parsed;
    }

    let width: number | undefined;
    let height: number | undefined;
    const presetIndex = Number(resolutionSelect.value);
    if (
      !resolutionSelect.disabled &&
      Number.isFinite(presetIndex) &&
      presets[presetIndex] &&
      presetIndex > 0
    ) {
      width = presets[presetIndex].width;
      height = presets[presetIndex].height;
    }

    let containerFormat: 'mp4' | 'webm' | undefined;
    if (containerChoice === 'mp4' || containerChoice === 'webm') {
      containerFormat = containerChoice;
    }

    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Converter sample');
      composer.addVideoMedia(
        file.name,
        file.size,
        0,
        details.duration,
        details,
        file,
        file.type || 'video/mp4'
      );

      statusBar.setProgress(0, 'Exporting');
      const { blob, fileExtension } = await runExportWithOptions(
        composer,
        {
          width,
          height,
          bitrate,
          frameRate,
          containerFormat,
        },
        (p) =>
          statusBar.setProgress(
            p.percentage,
            `Exporting segment ${p.currentSegment}/${p.totalSegments}`
          )
      );

      const baseName = file.name.replace(/\.[^.]+$/, '');
      const fileName = `${baseName}-converted.${fileExtension}`;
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
