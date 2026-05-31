/**
 * Debug log component.
 *
 * Subscribes to the library's `processingLogger` and appends every emitted
 * message (including `emit(..., 'debug')` calls) to a fixed-height scrollable
 * list. Auto-scrolls to the newest entry. Designed to be appended once into a
 * scenario's host element and toggled on/off around an export run.
 */

import { processingLogger } from '@videolab/core';

export interface DebugLog {
  /** Root DOM node to append into the scenario. */
  element: HTMLElement;
  /** Show the panel, clear previous entries, and start receiving messages. */
  start(): void;
  /** Stop receiving messages. Leaves existing entries visible. */
  stop(): void;
  /** Remove all entries. */
  clear(): void;
}

export function createDebugLog(): DebugLog {
  const wrapper = document.createElement('div');
  wrapper.className = 'debug-panel';
  wrapper.style.display = 'none';

  const header = document.createElement('div');
  header.className = 'debug-panel-header';

  const title = document.createElement('span');
  title.className = 'debug-panel-title';
  title.textContent = 'Library debug log';
  header.appendChild(title);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'debug-panel-copy';
  copyBtn.textContent = 'Copy';
  copyBtn.title = 'Copy log to clipboard';
  header.appendChild(copyBtn);

  wrapper.appendChild(header);

  const list = document.createElement('div');
  list.className = 'debug-panel-list';
  wrapper.appendChild(list);

  let unsubscribe: (() => void) | null = null;

  function append(text: string, type: string): void {
    const line = document.createElement('div');
    line.className = `debug-line debug-${type}`;
    const ts = new Date().toLocaleTimeString();
    line.textContent = `[${ts}] ${type.toUpperCase()} — ${text}`;
    list.appendChild(line);
    list.scrollTop = list.scrollHeight;
  }

  copyBtn.addEventListener('click', async () => {
    const lines = Array.from(list.querySelectorAll('.debug-line'))
      .map((el) => el.textContent ?? '')
      .join('\n');
    if (!lines) return;
    try {
      await navigator.clipboard.writeText(lines);
      const prev = copyBtn.textContent;
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = prev; }, 1200);
    } catch {
      copyBtn.textContent = 'Copy failed';
      setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
    }
  });

  return {
    element: wrapper,
    start(): void {
      this.clear();
      wrapper.style.display = 'flex';
      unsubscribe = processingLogger.onMessage((msg) => {
        append(msg.text, msg.type);
      });
    },
    stop(): void {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    },
    clear(): void {
      list.innerHTML = '';
    },
  };
}
