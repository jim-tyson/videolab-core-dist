/**
 * Sample app demonstrating @videolab/core integration.
 *
 * Pure TypeScript + Vite. Left-side navigation switches between four
 * scenarios, each rendered into the #main element.
 */

import { configure } from '@videolab/core';
import { renderTrimScenario } from './scenarios/trim';
import { renderOverlayScenario } from './scenarios/imageOverlay';
import { renderVideoOverlayScenario } from './scenarios/videoOverlay';
import { renderAudioScenario } from './scenarios/audio';
import { renderStitchScenario } from './scenarios/stitch';
import { renderTransitionsScenario } from './scenarios/transitions';
import { renderTitlesScenario } from './scenarios/titles';
import { renderBleepsScenario } from './scenarios/bleeps';
import { renderFiltersScenario } from './scenarios/filters';
import { renderFreezeScenario } from './scenarios/freeze';
import { renderExtractScenario } from './scenarios/extract';

// configure the library: forward library log + progress events to the console
configure({
  logger: {
    message: (msg) => console.log(`[videolab] ${msg.type}: ${msg.text}`),
    progress: (info) =>
      console.log(`[videolab] progress: ${info.percentage}%`),
  },
});

type Scenario = {
  id: string;
  label: string;
  render: (host: HTMLElement) => void;
};

const scenarios: Scenario[] = [
  { id: 'bleeps', label: 'Bleeps', render: renderBleepsScenario },
  { id: 'audio', label: 'Custom audio', render: renderAudioScenario },
  { id: 'extract', label: 'Extract frames', render: renderExtractScenario },
  { id: 'filters', label: 'Filters', render: renderFiltersScenario },
  { id: 'freeze', label: 'Freeze frame', render: renderFreezeScenario },
  { id: 'overlay', label: 'Image overlay', render: renderOverlayScenario },
  { id: 'trim', label: 'Tip and tail', render: renderTrimScenario },
  { id: 'titles', label: 'Titles', render: renderTitlesScenario },
  { id: 'transitions', label: 'Transitions', render: renderTransitionsScenario },
  { id: 'video-overlay', label: 'Video overlay', render: renderVideoOverlayScenario },
  { id: 'stitch', label: 'Video stitching', render: renderStitchScenario },
];

const nav = document.getElementById('nav')!;
const main = document.getElementById('main')!;

function activate(id: string): void {
  const scenario = scenarios.find((s) => s.id === id) ?? scenarios[0];
  for (const btn of nav.querySelectorAll('button')) {
    btn.classList.toggle('active', btn.dataset.id === scenario.id);
  }
  main.innerHTML = '';
  scenario.render(main);
}

for (const scenario of scenarios) {
  const btn = document.createElement('button');
  btn.textContent = scenario.label;
  btn.dataset.id = scenario.id;
  btn.addEventListener('click', () => activate(scenario.id));
  nav.appendChild(btn);
}

activate(scenarios[0].id);
