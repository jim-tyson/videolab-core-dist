/**
 * Tiny pre-export estimate label.
 *
 * Renders a small "Est. 1m 45s" line that scenarios place under their
 * export button so the user knows roughly how long the export will take
 * before they click. Call `update(details)` whenever the source video
 * changes (or pass null to hide). The estimate uses the library's
 * `estimateExportTimeForVideo` helper.
 */

import { estimateExportTimeForVideo } from '@videolab/core';
import type { VideoDetails, RemuxStrategy } from '@videolab/core';
import { formatEta } from '../util';

export interface ExportEstimateOverrides {
  /** Override the export width (defaults to the source video width). */
  width?: number;
  /** Override the export height (defaults to the source video height). */
  height?: number;
  /** Override the duration to estimate (defaults to the source duration). */
  durationMs?: number;
  /** Override the export frame rate (defaults to the source frame rate). */
  frameRate?: number;
  /** Pass false when the export is known to be a pure passthrough/remux. */
  willTranscode?: boolean;
  /** Pass true when the caller intends to use the remux fast-path. */
  canRemux?: boolean;
  /**
   * The remux strategy that will be applied. When supplied the estimator
   * uses the remux cost model and distinguishes pure container-copy from
   * audio-transcode-remux. Implies `canRemux: true`.
   */
  remuxStrategy?: RemuxStrategy | null;
  /** Whether the export applies a green screen (chroma key) effect. */
  hasChromaKey?: boolean;
  /** Fraction (0-1) of the clip duration the green screen keying covers. */
  chromaKeyDurationFraction?: number;
  /** Fraction (0-1) of the frame area the green screen region covers. */
  chromaKeyRegionFraction?: number;
}

export interface ExportEstimate {
  /** Root DOM node. Append after the export button. */
  element: HTMLElement;
  /**
   * Wrap the given button and the estimate label in a flex column
   * container so the label sits centered directly under the button.
   * The button is removed from its current parent and re-inserted
   * inside the container at the same position.
   */
  attachTo(button: HTMLElement): void;
  /**
   * Recompute and show the estimate. Pass null to hide. Optional
   * overrides let the scenario reflect resolution / frame-rate
   * selections without re-fetching the source video.
   */
  update(details: VideoDetails | null, overrides?: ExportEstimateOverrides): void;
}

export function createExportEstimate(): ExportEstimate {
  const el = document.createElement('div');
  el.className = 'export-estimate';
  el.style.display = 'none';
  return {
    element: el,
    attachTo(button: HTMLElement): void {
      const cluster = document.createElement('div');
      cluster.className = 'export-cluster';
      const parent = button.parentNode;
      if (parent) {
        parent.insertBefore(cluster, button);
      }
      cluster.appendChild(button);
      cluster.appendChild(el);
    },
    update(details: VideoDetails | null, overrides?: ExportEstimateOverrides): void {
      if (!details) {
        el.style.display = 'none';
        el.textContent = '';
        return;
      }
      const ms = estimateExportTimeForVideo(details, overrides);
      if (ms <= 0) {
        el.style.display = 'none';
        el.textContent = '';
        return;
      }
      el.style.display = 'block';
      el.textContent = `Est. ${formatEta(ms)}`;
    },
  };
}
