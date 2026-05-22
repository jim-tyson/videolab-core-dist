/**
 * Status bar component.
 *
 * Combines a single-line status message with an optional progress bar.
 * Hidden by default; `setStatus`/`setProgress`/`setError` reveal it.
 */

export interface StatusBar {
  /** Root DOM node to append into the scenario. */
  element: HTMLElement;
  /** Show a plain informational message and hide the progress bar. */
  setStatus(message: string): void;
  /**
   * Show a progress update with a 0..100 percentage and an optional
   * descriptive label. The bar is drawn alongside the message.
   */
  setProgress(percentage: number, message?: string): void;
  /** Show an error message; styled distinctly from a normal status. */
  setError(message: string): void;
  /** Reset to the initial hidden state. */
  hide(): void;
}

export function createStatusBar(): StatusBar {
  const wrapper = document.createElement('div');
  wrapper.className = 'status';
  wrapper.style.display = 'none';

  const text = document.createElement('div');
  text.className = 'status-text';
  wrapper.appendChild(text);

  const progressWrap = document.createElement('div');
  progressWrap.className = 'status-progress';
  progressWrap.style.display = 'none';
  const progressFill = document.createElement('div');
  progressFill.className = 'status-progress-fill';
  progressWrap.appendChild(progressFill);
  wrapper.appendChild(progressWrap);

  function showInfo(): void {
    wrapper.style.display = 'block';
    wrapper.classList.remove('error');
  }

  return {
    element: wrapper,
    setStatus(message: string): void {
      showInfo();
      text.textContent = message;
      progressWrap.style.display = 'none';
    },
    setProgress(percentage: number, message?: string): void {
      showInfo();
      const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
      progressWrap.style.display = 'block';
      progressFill.style.width = `${clamped}%`;
      text.textContent = message
        ? `${message} - ${clamped}%`
        : `Exporting... ${clamped}%`;
    },
    setError(message: string): void {
      wrapper.style.display = 'block';
      wrapper.classList.add('error');
      text.textContent = message;
      progressWrap.style.display = 'none';
    },
    hide(): void {
      wrapper.style.display = 'none';
      wrapper.classList.remove('error');
      progressWrap.style.display = 'none';
      progressFill.style.width = '0%';
      text.textContent = '';
    },
  };
}
