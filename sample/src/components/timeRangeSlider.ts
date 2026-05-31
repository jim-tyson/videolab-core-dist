/**
 * Dual-handle time range slider.
 *
 * Renders one track with two thumbs that select a start and end time on
 * the same axis. The start handle is constrained to be at least `minGapMs`
 * before the end handle, and vice versa. Values are in milliseconds.
 *
 *   start                                  end
 *     o-----------------------------------o
 */

import { formatMs } from '../util';

export interface TimeRangeSlider {
  /** Root DOM node to append into the scenario. */
  element: HTMLElement;
  /** Current start time in ms. */
  readonly startMs: number;
  /** Current end time in ms. */
  readonly endMs: number;
  /** Update the maximum duration and reset start=0, end=durationMs. */
  setDuration(durationMs: number): void;
  /** Set the current start/end values without changing the duration. */
  setRange(startMs: number, endMs: number): void;
  /** Disable/enable both handles. */
  setDisabled(disabled: boolean): void;
  /** Bind a video preview so dragging either handle seeks to that handle's time. */
  bindPreview(target: { seekTo(ms: number): void }): void;
}

export interface TimeRangeSliderOptions {
  /** Field label shown above the slider. Default "Range". */
  label?: string;
  /** Minimum allowed gap between start and end, in ms. Default 100. */
  minGapMs?: number;
  /** Slider step in ms. Default 100. */
  stepMs?: number;
  /** Fires whenever either handle moves. */
  onChange?: (startMs: number, endMs: number) => void;
}

export function createTimeRangeSlider(
  options: TimeRangeSliderOptions = {}
): TimeRangeSlider {
  const minGap = options.minGapMs ?? 100;
  const step = options.stepMs ?? 100;
  const labelText = options.label ?? 'Range';

  const wrapper = document.createElement('div');
  wrapper.className = 'field';

  const labelEl = document.createElement('label');
  labelEl.textContent = labelText;
  wrapper.appendChild(labelEl);

  const row = document.createElement('div');
  row.className = 'dual-range-row';
  wrapper.appendChild(row);

  const startReadout = document.createElement('span');
  startReadout.className = 'value dr-readout';
  row.appendChild(startReadout);

  const dual = document.createElement('div');
  dual.className = 'dual-range';
  row.appendChild(dual);

  const track = document.createElement('div');
  track.className = 'dr-track';
  dual.appendChild(track);

  const fill = document.createElement('div');
  fill.className = 'dr-fill';
  dual.appendChild(fill);

  const minInput = document.createElement('input');
  minInput.type = 'range';
  minInput.className = 'dr-input dr-min';
  minInput.min = '0';
  minInput.max = '0';
  minInput.step = String(step);
  minInput.value = '0';
  dual.appendChild(minInput);

  const maxInput = document.createElement('input');
  maxInput.type = 'range';
  maxInput.className = 'dr-input dr-max';
  maxInput.min = '0';
  maxInput.max = '0';
  maxInput.step = String(step);
  maxInput.value = '0';
  dual.appendChild(maxInput);

  const endReadout = document.createElement('span');
  endReadout.className = 'value dr-readout';
  row.appendChild(endReadout);

  let durationMs = 0;
  let startMs = 0;
  let endMs = 0;

  function updateFill(): void {
    const span = Math.max(durationMs, 1);
    const startPct = (startMs / span) * 100;
    const endPct = (endMs / span) * 100;
    fill.style.left = `${startPct}%`;
    fill.style.right = `${100 - endPct}%`;
  }

  function updateReadouts(): void {
    startReadout.textContent = formatMs(startMs);
    endReadout.textContent = formatMs(endMs);
  }

  function emit(): void {
    options.onChange?.(startMs, endMs);
  }

  minInput.addEventListener('input', () => {
    let v = Number(minInput.value);
    if (v > endMs - minGap) {
      v = Math.max(0, endMs - minGap);
      minInput.value = String(v);
    }
    startMs = v;
    updateFill();
    updateReadouts();
    emit();
  });

  maxInput.addEventListener('input', () => {
    let v = Number(maxInput.value);
    if (v < startMs + minGap) {
      v = Math.min(durationMs, startMs + minGap);
      maxInput.value = String(v);
    }
    endMs = v;
    updateFill();
    updateReadouts();
    emit();
  });

  updateFill();
  updateReadouts();

  return {
    element: wrapper,
    get startMs(): number {
      return startMs;
    },
    get endMs(): number {
      return endMs;
    },
    setDuration(d: number): void {
      durationMs = d;
      minInput.min = '0';
      minInput.max = String(d);
      maxInput.min = '0';
      maxInput.max = String(d);
      minInput.value = '0';
      maxInput.value = String(d);
      startMs = 0;
      endMs = d;
      updateFill();
      updateReadouts();
    },
    setRange(s: number, e: number): void {
      const clampedStart = Math.max(0, Math.min(s, durationMs));
      const clampedEnd = Math.max(clampedStart + minGap, Math.min(e, durationMs));
      startMs = clampedStart;
      endMs = clampedEnd;
      minInput.value = String(startMs);
      maxInput.value = String(endMs);
      updateFill();
      updateReadouts();
      emit();
    },
    setDisabled(disabled: boolean): void {
      minInput.disabled = disabled;
      maxInput.disabled = disabled;
      dual.classList.toggle('dr-disabled', disabled);
    },
    bindPreview(target: { seekTo(ms: number): void }): void {
      minInput.addEventListener('input', () => target.seekTo(startMs));
      maxInput.addEventListener('input', () => target.seekTo(endMs));
    },
  };
}
