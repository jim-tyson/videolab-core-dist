/**
 * Generic labeled slider component.
 *
 * Renders a label, a range input, and a numeric value readout in one row.
 * The `format` callback converts the numeric value into a display string
 * (e.g. `formatMs` for time values, `(n) => `${n}`` for counts).
 */

export interface Slider {
  /** Root DOM node to append into the scenario. */
  element: HTMLElement;
  /** Current numeric value. */
  readonly value: number;
  /** Programmatically set the slider value and re-format the readout. */
  setValue(value: number): void;
  /** Reconfigure the range without resetting the value (clamped to new range). */
  setRange(min: number, max: number, step?: number): void;
  /** Disable/enable user interaction. */
  setDisabled(disabled: boolean): void;
  /** Bind a video preview so dragging the handle seeks the preview to the current value (ms). */
  bindPreview(target: { seekTo(ms: number): void }): void;
}

export interface SliderOptions {
  label: string;
  min: number;
  max: number;
  step?: number;
  value?: number;
  format?: (value: number) => string;
  onChange?: (value: number) => void;
}

export function createSlider(options: SliderOptions): Slider {
  const wrapper = document.createElement('div');
  wrapper.className = 'field';

  const label = document.createElement('label');
  label.textContent = options.label;
  wrapper.appendChild(label);

  const row = document.createElement('div');
  row.className = 'range-row';
  wrapper.appendChild(row);

  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(options.min);
  input.max = String(options.max);
  input.step = String(options.step ?? 1);
  const initial = options.value ?? options.min;
  input.value = String(initial);
  row.appendChild(input);

  const readout = document.createElement('span');
  readout.className = 'value';
  const format = options.format ?? ((v: number) => String(v));
  readout.textContent = format(initial);
  row.appendChild(readout);

  let current = initial;

  function updateProgress(): void {
    const min = Number(input.min);
    const max = Number(input.max);
    const span = max - min;
    const pct = span > 0 ? ((current - min) / span) * 100 : 0;
    input.style.setProperty('--progress', `${pct}%`);
  }

  function apply(value: number): void {
    current = value;
    readout.textContent = format(value);
    updateProgress();
  }

  input.addEventListener('input', () => {
    apply(Number(input.value));
    options.onChange?.(current);
  });

  updateProgress();

  const slider: Slider = {
    element: wrapper,
    get value(): number {
      return current;
    },
    setValue(value: number): void {
      input.value = String(value);
      apply(Number(input.value));
    },
    setRange(min: number, max: number, step?: number): void {
      input.min = String(min);
      input.max = String(max);
      if (step !== undefined) input.step = String(step);
      // Browser re-clamps automatically when reading input.value, but we want
      // the readout to reflect any clamping.
      apply(Number(input.value));
    },
    setDisabled(disabled: boolean): void {
      input.disabled = disabled;
    },
    bindPreview(target: { seekTo(ms: number): void }): void {
      input.addEventListener('input', () => target.seekTo(current));
    },
  };

  return slider;
}
