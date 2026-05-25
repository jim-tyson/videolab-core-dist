/**
 * Scenario - Convert a video.
 *
 * Picks a single video and produces a new file with optional overrides:
 *   - Output container (MP4 always available; WebM only when the source
 *     is already WebM).
 *   - Resize to a standard resolution preset (preserving aspect ratio)
 *     or keep the source resolution.
 *   - Target video bitrate (kbps).
 *   - Target frame rate (fps).
 *
 * Fast path: when the source is MKV or MOV and no override forces
 * re-encoding, the scenario calls `remuxFile()` to rewrap the source
 * packets into MP4 (or WebM, when codecs allow) without transcoding.
 *
 * Slow path: any other case re-encodes via `runExport`.
 */

import {
  VideolabComposer,
  buildResolutionPresets,
  remuxFile,
  isRemuxable,
  BITRATE_PRESETS,
  FPS_PRESETS,
  formatFps,
  isMp4Source,
  isWebMSource,
  requiresReencode,
} from '@videolab/core';
import type { VideoDetails, ExportResolution, RemuxStrategy, StreamingType } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import { downloadBlob, runExportWithOptions, formatEta } from '../util';

type OutputFormat = 'auto' | 'mp4' | 'webm';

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

    <div class="field">
      <label for="cv-encoder-speed">Encoder speed</label>
      <select id="cv-encoder-speed">
        <option value="quality">Quality (default)</option>
        <option value="realtime">Realtime (faster, larger file)</option>
      </select>
    </div>

    <div class="field">
      <label for="cv-streaming">Streaming target</label>
      <select id="cv-streaming">
        <option value="">None (download)</option>
        <option value="webrtc">WebRTC</option>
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
  // codec-level remux capability for the currently-loaded file, probed once
  // when the picker hands us a new file. null means "no remux path" (either
  // the source is already native, or the codec combo needs a full transcode).
  let remuxStrategy: RemuxStrategy | null = null;

  const exportBtn = host.querySelector<HTMLButtonElement>('#cv-export')!;
  const formatSelect = host.querySelector<HTMLSelectElement>('#cv-format')!;
  const resolutionSelect = host.querySelector<HTMLSelectElement>('#cv-resolution')!;
  const bitrateSelect = host.querySelector<HTMLSelectElement>('#cv-bitrate')!;
  const fpsSelect = host.querySelector<HTMLSelectElement>('#cv-fps')!;
  const encoderSpeedSelect = host.querySelector<HTMLSelectElement>('#cv-encoder-speed')!;
  const streamingSelect = host.querySelector<HTMLSelectElement>('#cv-streaming')!;

  function selectedStreaming(): StreamingType | undefined {
    return streamingSelect.value === 'webrtc' ? 'webrtc' : undefined;
  }

  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  function selectedOverrides(): {
    width?: number;
    height?: number;
    bitrate?: number;
    frameRate?: number;
  } {
    const overrides: {
      width?: number;
      height?: number;
      bitrate?: number;
      frameRate?: number;
    } = {};
    const resIdx = Number(resolutionSelect.value);
    if (
      !resolutionSelect.disabled &&
      Number.isFinite(resIdx) &&
      presets[resIdx] &&
      resIdx > 0
    ) {
      overrides.width = presets[resIdx].width;
      overrides.height = presets[resIdx].height;
    }
    if (bitrateSelect.value !== 'source') {
      const parsed = Number(bitrateSelect.value);
      if (Number.isFinite(parsed) && parsed > 0) overrides.bitrate = parsed;
    }
    if (fpsSelect.value !== 'source') {
      const parsed = Number(fpsSelect.value);
      if (Number.isFinite(parsed) && parsed > 0) overrides.frameRate = parsed;
    }
    return overrides;
  }

  function passthroughBroken(): boolean {
    // any override that forces the library to re-encode rather than copy.
    return requiresReencode(selectedOverrides(), {
      width: details?.videoWidth,
      height: details?.videoHeight,
    });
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

    // WebM is offered when the source itself is WebM (passthrough remux)
    // or when the probed remux strategy targets WebM (e.g. vp9/opus in an
    // MKV container). For sources that can only reach MP4, the export
    // pipeline cannot encode WebM, so we hide the option.
    const remuxTargetsWebM =
      remuxStrategy?.kind === 'remux-webm' ||
      remuxStrategy?.kind === 'remux-webm-transcode-audio';
    if (file && (isWebMSource(file) || remuxTargetsWebM)) {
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
      ? `Source (${formatFps(sourceFps)})`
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
      opt.textContent = formatFps(fps);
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
    const { width, height, frameRate } = selectedOverrides();
    // when a remux path is available and the user's overrides don't force
    // a re-encode, the export collapses to a container-level copy. Tell the
    // estimator so its remux formula is used instead of the per-frame
    // transcode cost (which for H.265 dwarfs the real ~seconds remux time).
    const willRemux = !!remuxStrategy && !passthroughBroken();
    exportEstimate.update(details, {
      width,
      height,
      frameRate,
      willTranscode: willRemux ? false : undefined,
      canRemux: willRemux ? true : undefined,
      remuxStrategy: willRemux ? remuxStrategy : null,
    });
  }

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'cv',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      remuxStrategy = null;
      exportBtn.disabled = !(f && d);
      refreshFormatOptions();
      refreshResolutionOptions();
      refreshBitrateOptions();
      refreshFpsOptions();
      refreshEstimate();
      reprobeRemux();
    },
  });

  // probe remux capability in the background; when it resolves, refresh
  // the format dropdown so WebM appears for vp8/vp9+opus MKV sources.
  // guard against stale probes if the user picks another file or toggles
  // the streaming target while a probe is in flight.
  function reprobeRemux(): void {
    if (!file) return;
    const probedFile = file;
    const probedStreaming = selectedStreaming();
    isRemuxable(probedFile, { streaming: probedStreaming })
      .then((strategy) => {
        if (file !== probedFile || selectedStreaming() !== probedStreaming) return;
        remuxStrategy = strategy;
        refreshFormatOptions();
        refreshEstimate();
      })
      .catch(() => {
        // probe failed; leave remuxStrategy null and stick with defaults.
      });
  }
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
  encoderSpeedSelect.addEventListener('change', refreshEstimate);
  streamingSelect.addEventListener('change', () => {
    reprobeRemux();
    refreshEstimate();
  });

  refreshFormatOptions();
  refreshResolutionOptions();
  refreshBitrateOptions();
  refreshFpsOptions();

  exportBtn.addEventListener('click', async () => {
    if (!file || !details) return;

    const containerChoice = formatSelect.value as OutputFormat;
    const { width, height, bitrate, frameRate } = selectedOverrides();

    let containerFormat: 'mp4' | 'webm' | undefined;
    if (containerChoice === 'mp4' || containerChoice === 'webm') {
      containerFormat = containerChoice;
    }

    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    const startedAt = Date.now();
    const streaming = selectedStreaming();
    try {
      // ============================================================
      //  Fast path: MKV/MOV with no re-encoding overrides can be
      //  remuxed into MP4 or WebM without touching encoded samples.
      // ============================================================
      if (containerChoice !== 'webm') {
        statusBar.setStatus('Probing for remux…');
        const strategy = await isRemuxable(file, {
          overrides: selectedOverrides(),
          source: { width: details.videoWidth, height: details.videoHeight },
          streaming,
        });
        if (strategy) {
          const transcodingAudio =
            strategy.kind === 'remux-mp4-transcode-audio' ||
            strategy.kind === 'remux-webm-transcode-audio';
          const label = transcodingAudio
            ? `Remuxing (video copy + audio → ${strategy.targetAudioCodec})`
            : 'Remuxing';
          statusBar.setProgress(0, label);
          const result = await remuxFile(file, {
            streaming,
            onProgress: (p) => statusBar.setProgress(p, label),
          });
          if (result) {
            const baseName = file.name.replace(/\.[^.]+$/, '');
            const fileName = `${baseName}-remuxed.${result.extension}`;
            downloadBlob(result.blob, fileName);
            const mode = transcodingAudio
              ? `remux + audio transcode (${strategy.targetAudioCodec})`
              : 'remux, no re-encode';
            const elapsed = formatEta(Date.now() - startedAt);
            statusBar.setStatus(
              `Done (${mode}). Saved ${fileName} ` +
                `(${(result.blob.size / 1024 / 1024).toFixed(2)} MB) in ${elapsed}.`
            );
            return;
          }
          // remuxFile() returned null (e.g. audio extract failed) - fall
          // through to the transcode path below.
        }
      }

      // ============================================================
      //  Slow path: re-encode via the export pipeline.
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
      const encoderSpeed = encoderSpeedSelect.value === 'realtime' ? 'realtime' : 'quality';
      const { blob, fileExtension } = await runExportWithOptions(
        composer,
        {
          width,
          height,
          bitrate,
          frameRate,
          containerFormat,
          encoderSpeed,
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
      const elapsed = formatEta(Date.now() - startedAt);
      statusBar.setStatus(
        `Done (transcode, ${encoderSpeed}). Saved ${fileName} ` +
          `(${(blob.size / 1024 / 1024).toFixed(2)} MB) in ${elapsed}.`
      );
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}
