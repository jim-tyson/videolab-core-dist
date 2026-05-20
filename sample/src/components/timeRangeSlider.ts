/**
 * Start/end time range slider component.
 *
 * Two sliders that share a duration bound. The start handle is constrained
 * to be at least `minGapMs` before the end handle, and vice versa. Values
 * are in milliseconds.
 */

import { formatMs } from '../util';
import { createSlider, type Slider } from './slider';

export interface TimeRangeSlider {
  /** Root DOM node to append into the scenario. */
  element: HTMLElement;
  /** Current start time in ms. */
  readonly startMs: number;
  /** Current end time in ms. */
  readonly endMs: number;
  /** Update the maximum duration and reset start=0, end=durationMs. */
  setDuration(durationMs: number): void;
  /** Disable/enable both handles. */
  setDisabled(disabled: boolean): void;
}

export interface TimeRangeSliderOptions {
  startLabel?: string;
  endLabel?: string;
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
  const startLabel = options.startLabel ?? 'Start';
  const endLabel = options.endLabel ?? 'End';

  const wrapper = document.createElement('div');

  let durationMs = 0;
  let startSlider: Slider;
  let endSlider: Slider;

  function emit(): void {
    options.onChange?.(startSlider.value, endSlider.value);
  }

  startSlider = createSlider({
    label: startLabel,
    min: 0,
    max: 0,
    step,
    value: 0,
    format: formatMs,
    onChange: (v) => {
      if (v >= endSlider.value) {
        const clamped = Math.max(0, endSlider.value - minGap);
        startSlider.setValue(clamped);
      }
      emit();
    },
  });

  endSlider = createSlider({
    label: endLabel,
    min: 0,
    max: 0,
    step,
    value: 0,
    format: formatMs,
    onChange: (v) => {
      if (v <= startSlider.value) {
        const clamped = Math.min(durationMs, startSlider.value + minGap);
        endSlider.setValue(clamped);
      }
      emit();
    },
  });

  wrapper.appendChild(startSlider.element);
  wrapper.appendChild(endSlider.element);

  return {
    element: wrapper,
    get startMs(): number {
      return startSlider.value;
    },
    get endMs(): number {
      return endSlider.value;
    },
    setDuration(d: number): void {
      durationMs = d;
      startSlider.setRange(0, d, step);
      endSlider.setRange(0, d, step);
      startSlider.setValue(0);
      endSlider.setValue(d);
    },
    setDisabled(disabled: boolean): void {
      startSlider.setDisabled(disabled);
      endSlider.setDisabled(disabled);
    },
  };
}
