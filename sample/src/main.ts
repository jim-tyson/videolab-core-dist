/**
 * Sample app demonstrating @videolab/core integration.
 *
 * Pure TypeScript + Vite. Left-side navigation switches between four
 * scenarios, each rendered into the #main element.
 */

import { configure } from '@videolab/core';
import { marked } from 'marked';
import { renderTrimScenario } from './scenarios/trim';
import { renderOverlayScenario } from './scenarios/imageOverlay';
import { renderVideoOverlayScenario } from './scenarios/videoOverlay';
import { renderAudioScenario } from './scenarios/audio';
import { renderReverseScenario } from './scenarios/reverse';
import { renderStitchScenario } from './scenarios/stitch';
import { renderSplitScenario } from './scenarios/split';
import { renderSpeedScenario } from './scenarios/speed';
import { renderTransitionsScenario } from './scenarios/transitions';
import { renderTitlesScenario } from './scenarios/titles';
import { renderTextScenario } from './scenarios/text';
import { renderBleepsScenario } from './scenarios/bleeps';
import { renderClipScenario } from './scenarios/clip';
import { renderConverterScenario } from './scenarios/converter';
import { renderFiltersScenario } from './scenarios/filters';
import { renderGreenScreenScenario } from './scenarios/greenScreen';
import { renderCropScenario } from './scenarios/crop';
import { renderFreezeScenario } from './scenarios/freeze';
import { renderExtractScenario } from './scenarios/extract';
import { renderExtractAudioScenario } from './scenarios/extractAudio';

// Source code of each scenario, loaded as a raw string at build time by Vite.
import trimSource from './scenarios/trim.ts?raw';
import imageOverlaySource from './scenarios/imageOverlay.ts?raw';
import videoOverlaySource from './scenarios/videoOverlay.ts?raw';
import audioSource from './scenarios/audio.ts?raw';
import reverseSource from './scenarios/reverse.ts?raw';
import stitchSource from './scenarios/stitch.ts?raw';
import splitSource from './scenarios/split.ts?raw';
import speedSource from './scenarios/speed.ts?raw';
import transitionsSource from './scenarios/transitions.ts?raw';
import titlesSource from './scenarios/titles.ts?raw';
import textSource from './scenarios/text.ts?raw';
import bleepsSource from './scenarios/bleeps.ts?raw';
import clipSource from './scenarios/clip.ts?raw';
import converterSource from './scenarios/converter.ts?raw';
import filtersSource from './scenarios/filters.ts?raw';
import greenScreenSource from './scenarios/greenScreen.ts?raw';
import cropSource from './scenarios/crop.ts?raw';
import freezeSource from './scenarios/freeze.ts?raw';
import extractSource from './scenarios/extract.ts?raw';
import extractAudioSource from './scenarios/extractAudio.ts?raw';

// Documentation pages, loaded as raw markdown by Vite.
import videolabCoreDoc from '../../documentation/videolab-core.md?raw';

// configure the library: forward library log + progress events to the console
configure({
  logger: {
    message: (msg) => console.log(`[videolab] ${msg.type}: ${msg.text}`),
    progress: (info) =>
      console.log(`[videolab] progress: ${info.percentage}%`),
  },
});

// Show a top-of-page banner if the browser is missing WebCodecs.
// @videolab/core requires VideoEncoder/VideoDecoder/AudioEncoder/AudioDecoder.
function checkWebCodecsSupport(): void {
  const missing: string[] = [];
  const g = globalThis as Record<string, unknown>;
  if (typeof g.VideoEncoder === 'undefined') missing.push('VideoEncoder');
  if (typeof g.VideoDecoder === 'undefined') missing.push('VideoDecoder');
  if (typeof g.AudioEncoder === 'undefined') missing.push('AudioEncoder');
  if (typeof g.AudioDecoder === 'undefined') missing.push('AudioDecoder');
  if (missing.length === 0) return;

  const banner = document.createElement('div');
  banner.className = 'webcodecs-banner';
  banner.setAttribute('role', 'alert');
  const missingNote = missing.length
    ? ` Missing: ${missing.join(', ')}.`
    : '';
  banner.innerHTML =
    `<strong>WebCodecs not supported.</strong> ` +
    `@videolab/core requires a recent Chromium-based browser ` +
    `(Chrome, Edge, or Opera 94+).${missingNote}`;
  document.body.prepend(banner);
  // Make the app area shrink by the banner's height so it doesn't
  // get clipped off the bottom of the viewport.
  requestAnimationFrame(() => {
    document.body.style.setProperty('--banner-h', `${banner.offsetHeight}px`);
  });
}
checkWebCodecsSupport();

type Scenario = {
  id: string;
  label: string;
  /** Monochrome text-presentation Unicode glyph shown left of the label. */
  icon: string;
  render: (host: HTMLElement) => void;
  source: string;
};

// All icons use VS15 (\uFE0E) where applicable to force text-style
// rendering, and are limited to glyphs covered by Segoe UI Symbol /
// Apple Symbols / Noto Symbols 2 so they render monochrome in
// Chromium and inherit the current color.
const scenarios: Scenario[] = [
  { id: 'bleeps', label: 'Bleep audio', icon: '\u26A0\uFE0E', render: renderBleepsScenario, source: bleepsSource },
  { id: 'clip', label: 'Clip segment', icon: '\u2702\uFE0E', render: renderClipScenario, source: clipSource },
  { id: 'converter', label: 'Converter', icon: '\u21C6\uFE0E', render: renderConverterScenario, source: converterSource },
  { id: 'crop', label: 'Crop', icon: '\u25F1\uFE0E', render: renderCropScenario, source: cropSource },
  { id: 'extract-audio', label: 'Extract audio', icon: '\u266A\uFE0E', render: renderExtractAudioScenario, source: extractAudioSource },
  { id: 'extract', label: 'Extract frames', icon: '\u25A6\uFE0E', render: renderExtractScenario, source: extractSource },
  { id: 'filters', label: 'Filters', icon: '\u25D0\uFE0E', render: renderFiltersScenario, source: filtersSource },
  { id: 'freeze', label: 'Freeze frame', icon: '\u2744\uFE0E', render: renderFreezeScenario, source: freezeSource },
  { id: 'green-screen', label: 'Green screen', icon: '\u25A9\uFE0E', render: renderGreenScreenScenario, source: greenScreenSource },
  { id: 'overlay', label: 'Image overlay', icon: '\u25A3\uFE0E', render: renderOverlayScenario, source: imageOverlaySource },
  { id: 'audio', label: 'Replace audio', icon: '\u266B\uFE0E', render: renderAudioScenario, source: audioSource },
  { id: 'reverse', label: 'Reverse', icon: '\u21A9\uFE0E', render: renderReverseScenario, source: reverseSource },
  { id: 'speed', label: 'Speed change', icon: '\u23E9\uFE0E', render: renderSpeedScenario, source: speedSource },
  { id: 'split', label: 'Split', icon: '\u2980\uFE0E', render: renderSplitScenario, source: splitSource },
  { id: 'stitch', label: 'Stitch videos', icon: '\u2630\uFE0E', render: renderStitchScenario, source: stitchSource },
  { id: 'text', label: 'Text', icon: '\u2710\uFE0E', render: renderTextScenario, source: textSource },
  { id: 'titles', label: 'Titles', icon: '\u2605\uFE0E', render: renderTitlesScenario, source: titlesSource },
  { id: 'transitions', label: 'Transitions', icon: '\u21C4\uFE0E', render: renderTransitionsScenario, source: transitionsSource },
  { id: 'trim', label: 'Trim', icon: '\u2700\uFE0E', render: renderTrimScenario, source: trimSource },
  { id: 'video-overlay', label: 'Video overlay', icon: '\u25A4\uFE0E', render: renderVideoOverlayScenario, source: videoOverlaySource },
];

type Doc = {
  id: string;
  label: string;
  markdown: string;
};

const docs: Doc[] = [
  { id: 'doc-videolab-core', label: 'Documentation', markdown: videolabCoreDoc },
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

function renderDoc(doc: Doc): void {
  main.innerHTML = '';

  // Toolbar with a pop-out button that opens the rendered doc in a new tab.
  const toolbar = document.createElement('div');
  toolbar.className = 'doc-toolbar';
  const title = document.createElement('span');
  title.className = 'doc-title';
  title.textContent = doc.label;
  toolbar.appendChild(title);
  const popout = document.createElement('button');
  popout.className = 'doc-popout';
  popout.title = 'Open in new tab';
  popout.setAttribute('aria-label', 'Open in new tab');
  popout.textContent = 'Open in new tab \u2197';
  toolbar.appendChild(popout);
  main.appendChild(toolbar);

  const body = document.createElement('div');
  body.className = 'doc-body';
  body.innerHTML = marked.parse(doc.markdown) as string;
  main.appendChild(body);

  popout.addEventListener('click', () => {
    const html =
      `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(doc.label)}</title>` +
      `<style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;` +
      `max-width:820px;margin:32px auto;padding:0 20px;color:#222;line-height:1.55}` +
      `pre{background:#f4f4f4;padding:12px;border-radius:4px;overflow:auto}` +
      `code{font-family:Consolas,Menlo,Monaco,monospace;font-size:0.95em}` +
      `h1,h2,h3{line-height:1.25}a{color:#0e639c}</style></head><body>` +
      (marked.parse(doc.markdown) as string) +
      `</body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    // Free the blob URL after the new tab has had a chance to load it.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  });
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>\"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
  );
}

function activate(id: string): void {
  const scenario = scenarios.find((s) => s.id === id);
  if (scenario) {
    for (const btn of nav.querySelectorAll('button')) {
      btn.classList.toggle('active', btn.dataset.id === scenario.id);
    }
    renderScenarioWithTabs(scenario);
    return;
  }
  const doc = docs.find((d) => d.id === id);
  if (doc) {
    for (const btn of nav.querySelectorAll('button')) {
      btn.classList.toggle('active', btn.dataset.id === doc.id);
    }
    renderDoc(doc);
    return;
  }
  // Fallback: first scenario.
  activate(scenarios[0].id);
}

for (const scenario of scenarios) {
  const btn = document.createElement('button');
  const iconEl = document.createElement('span');
  iconEl.className = 'nav-icon';
  iconEl.textContent = scenario.icon;
  btn.appendChild(iconEl);
  btn.appendChild(document.createTextNode(scenario.label));
  btn.dataset.id = scenario.id;
  btn.addEventListener('click', () => activate(scenario.id));
  nav.appendChild(btn);
}

// Divider between scenarios and documentation links.
const divider = document.createElement('hr');
divider.className = 'nav-divider';
nav.appendChild(divider);

for (const doc of docs) {
  const btn = document.createElement('button');
  btn.className = 'nav-doc';
  btn.textContent = doc.label;
  btn.dataset.id = doc.id;
  btn.addEventListener('click', () => activate(doc.id));
  nav.appendChild(btn);
}

activate(scenarios[0].id);
