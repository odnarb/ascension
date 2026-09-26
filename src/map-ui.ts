import type { GameUI } from './ui';
import { drawLocalMap } from './map-renderer';
import {
  journeyMapDestination,
  localMapDestinations,
  type MapDestination,
} from './world-guide';
import './map-ui.css';

const esc = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        character
      ]!,
  );

const sectionLabels: Record<MapDestination['category'], string> = {
  service: 'Village services',
  craft: 'Craft yard',
  resource: 'Woodland & ore',
  property: 'Building ground',
  campaign: 'Journey landmarks',
};
const statusLabels: Record<MapDestination['status'], string> = {
  available: 'Available',
  locked: 'Locked',
  complete: 'Complete',
};

/** A paused local reference; selecting a destination never moves the player. */
export function openLocalMap(ui: GameUI): void {
  const state = ui.store.state;
  const destinations = localMapDestinations(state);
  if (state.journey.location !== 'home' || !destinations.length) {
    ui.show(
      'map',
      `<div class="local-map-unavailable"><h2 id="dialog-title">Ember Glen map</h2><p>This map follows the paths around Ember Glen. Return home to choose a local destination.</p><button class="secondary" data-close>Return to your journey</button></div>`,
      true,
    );
    return;
  }

  const objective = journeyMapDestination(state);
  let selected =
    destinations.find(
      (destination) => destination.id === ui.trackedDestination,
    ) ??
    destinations.find((destination) => destination.id === objective?.id) ??
    destinations[0];
  const categories = [...new Set(destinations.map(({ category }) => category))];
  ui.show(
    'map',
    `<header class="local-map-heading"><h2 id="dialog-title">Ember Glen map</h2><p>The direction points toward your destination. Follow roads and signs to reach it.</p></header>
    <div class="local-map-layout"><div class="local-map-browse">
      <figure class="local-map-figure"><div class="local-map-drawing"><canvas id="local-map-canvas" width="640" height="420" role="img" aria-label="Map of Ember Glen. Numbered landmarks match the destination list."></canvas></div><figcaption><span>North: upper right. Diamond: you. Red: wildlife. Purple: regional threat.</span><span>Select a station or ore deposit to reveal its numbered pin.</span></figcaption></figure>
      <section class="local-map-legend" aria-labelledby="map-destinations-heading"><h3 id="map-destinations-heading">Destinations</h3><div class="local-map-destinations">${categories
        .map(
          (category) =>
            `<section class="local-map-group" aria-label="${sectionLabels[category]}"><h4>${sectionLabels[category]}</h4><ul>${destinations
              .filter((destination) => destination.category === category)
              .map(
                (destination) =>
                  `<li><button type="button" class="local-map-destination" data-map-destination="${esc(destination.id)}" aria-pressed="${destination.id === selected.id}" aria-controls="local-map-details"><span class="local-map-number" aria-hidden="true">${destinations.indexOf(destination) + 1}</span><span><strong>${esc(destination.label)}</strong><small>${statusLabels[destination.status]}${destination.id === ui.trackedDestination ? ' · Tracking' : ''}</small></span></button></li>`,
              )
              .join('')}</ul></section>`,
        )
        .join('')}</div></section>
    </div><section class="local-map-selection" aria-label="Selected destination"><div id="local-map-details" aria-live="polite" aria-atomic="true"></div><div class="local-map-actions"><button type="button" id="track-map-destination" class="primary">Track destination</button><button type="button" id="clear-map-tracking" class="secondary" ${ui.trackedDestination ? '' : 'disabled'}>Follow journey objective</button></div></section></div>`,
    true,
  );

  const canvas =
    document.querySelector<HTMLCanvasElement>('#local-map-canvas')!;
  const details = document.querySelector<HTMLElement>('#local-map-details')!;
  const buttons = [
    ...document.querySelectorAll<HTMLButtonElement>('[data-map-destination]'),
  ];
  const redraw = () => {
    // Render at the visible size so pin labels keep their authored pixel size.
    const width = Math.floor(canvas.clientWidth);
    const height = Math.floor(canvas.clientHeight);
    if (!width || !height) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    drawLocalMap(canvas, state, selected.id, true);
  };
  const resizeObserver = new ResizeObserver(() => {
    if (!canvas.isConnected) {
      resizeObserver.disconnect();
      return;
    }
    redraw();
  });
  resizeObserver.observe(canvas);
  const update = () => {
    for (const button of buttons)
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.mapDestination === selected.id),
      );
    details.innerHTML = `<h3><span class="local-map-number">${destinations.indexOf(selected) + 1}</span>${esc(selected.label)}</h3><p class="local-map-status">${statusLabels[selected.status]}${selected.id === ui.trackedDestination ? ' · Currently tracking' : ''}</p><p class="local-map-description">${esc(selected.details)}</p>`;
    canvas.setAttribute(
      'aria-label',
      `Map of Ember Glen. Selected landmark ${destinations.indexOf(selected) + 1}: ${selected.label}. ${selected.details}`,
    );
    redraw();
  };

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      selected = destinations.find(
        (destination) => destination.id === button.dataset.mapDestination,
      )!;
      update();
    });
    button.addEventListener('keydown', (event) => {
      const next =
        event.key === 'ArrowDown'
          ? Math.min(index + 1, buttons.length - 1)
          : event.key === 'ArrowUp'
            ? Math.max(index - 1, 0)
            : event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? buttons.length - 1
                : null;
      if (next === null) return;
      event.preventDefault();
      buttons[next].focus();
      buttons[next].click();
    });
  });
  document
    .querySelector('#track-map-destination')!
    .addEventListener('click', () => {
      ui.trackedDestination = selected.id;
      ui.close();
    });
  document
    .querySelector('#clear-map-tracking')!
    .addEventListener('click', () => {
      ui.trackedDestination = null;
      ui.close();
    });
  update();
}
