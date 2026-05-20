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

// Source code of each scenario, loaded as a raw string at build time by Vite.
import trimSource from './scenarios/trim.ts?raw';
import imageOverlaySource from './scenarios/imageOverlay.ts?raw';
import videoOverlaySource from './scenarios/videoOverlay.ts?raw';
import audioSource from './scenarios/audio.ts?raw';
import stitchSource from './scenarios/stitch.ts?raw';
import transitionsSource from './scenarios/transitions.ts?raw';
import titlesSource from './scenarios/titles.ts?raw';
import bleepsSource from './scenarios/bleeps.ts?raw';
import filtersSource from './scenarios/filters.ts?raw';
import freezeSource from './scenarios/freeze.ts?raw';
import extractSource from './scenarios/extract.ts?raw';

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
  source: string;
};

const scenarios: Scenario[] = [
  { id: 'bleeps', label: 'Bleeps', render: renderBleepsScenario, source: bleepsSource },
  { id: 'audio', label: 'Custom audio', render: renderAudioScenario, source: audioSource },
  { id: 'extract', label: 'Extract frames', render: renderExtractScenario, source: extractSource },
  { id: 'filters', label: 'Filters', render: renderFiltersScenario, source: filtersSource },
  { id: 'freeze', label: 'Freeze frame', render: renderFreezeScenario, source: freezeSource },
  { id: 'overlay', label: 'Image overlay', render: renderOverlayScenario, source: imageOverlaySource },
  { id: 'trim', label: 'Tip and tail', render: renderTrimScenario, source: trimSource },
  { id: 'titles', label: 'Titles', render: renderTitlesScenario, source: titlesSource },
  { id: 'transitions', label: 'Transitions', render: renderTransitionsScenario, source: transitionsSource },
  { id: 'video-overlay', label: 'Video overlay', render: renderVideoOverlayScenario, source: videoOverlaySource },
  { id: 'stitch', label: 'Video stitching', render: renderStitchScenario, source: stitchSource },
];

const nav = document.getElementById('nav')!;
const main = document.getElementById('main')!;

function renderScenarioWithTabs(scenario: Scenario): void {
  main.innerHTML = '';

  const tabBar = document.createElement('div');
  tabBar.className = 'tab-bar';

  const scenarioTab = document.createElement('button');
  scenarioTab.className = 'tab active';
  scenarioTab.textContent = scenario.label;

  const sourceTab = document.createElement('button');
  sourceTab.className = 'tab';
  sourceTab.textContent = 'Source';

  tabBar.appendChild(scenarioTab);
  tabBar.appendChild(sourceTab);
  main.appendChild(tabBar);

  const scenarioPanel = document.createElement('div');
  scenarioPanel.className = 'tab-panel';
  main.appendChild(scenarioPanel);

  const sourcePanel = document.createElement('div');
  sourcePanel.className = 'tab-panel hidden';
  const pre = document.createElement('pre');
  pre.className = 'source-view';
  const code = document.createElement('code');
  code.textContent = scenario.source;
  pre.appendChild(code);
  sourcePanel.appendChild(pre);
  main.appendChild(sourcePanel);

  scenario.render(scenarioPanel);

  scenarioTab.addEventListener('click', () => {
    scenarioTab.classList.add('active');
    sourceTab.classList.remove('active');
    scenarioPanel.classList.remove('hidden');
    sourcePanel.classList.add('hidden');
  });
  sourceTab.addEventListener('click', () => {
    sourceTab.classList.add('active');
    scenarioTab.classList.remove('active');
    sourcePanel.classList.remove('hidden');
    scenarioPanel.classList.add('hidden');
  });
}

function activate(id: string): void {
  const scenario = scenarios.find((s) => s.id === id) ?? scenarios[0];
  for (const btn of nav.querySelectorAll('button')) {
    btn.classList.toggle('active', btn.dataset.id === scenario.id);
  }
  renderScenarioWithTabs(scenario);
}

for (const scenario of scenarios) {
  const btn = document.createElement('button');
  btn.textContent = scenario.label;
  btn.dataset.id = scenario.id;
  btn.addEventListener('click', () => activate(scenario.id));
  nav.appendChild(btn);
}

activate(scenarios[0].id);
