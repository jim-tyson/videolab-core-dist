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
  header.textContent = 'Library debug log';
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
