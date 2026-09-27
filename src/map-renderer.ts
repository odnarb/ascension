import type { State } from './model';
import { homeTerrain } from './home-terrain';
import {
  MAP_WIDTH,
  MAP_HEIGHT,
  water,
  terrainAt,
  fixturesForBuildings,
  roads,
  type Point,
} from './world';
import { roadPresentation } from './map-presentation';
import { localMapDestinations, journeyMapDestination } from './world-guide';

const cssColor = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

export type LiveMapActors = {
  ordinary?: readonly (Point & { id: string })[];
  regional: Point;
};

/** Match live motion to stable IDs; absent live entries keep their saved positions. */
export function localMapThreats(s: State, live?: LiveMapActors) {
  const positions = new Map(live?.ordinary?.map((boar) => [boar.id, boar]));
  return [
    ...s.boars.map((boar) => ({
      id: boar.id,
      visible: boar.hp > 0,
      position: positions.get(boar.id) ?? boar,
      color: '#e49b7f',
    })),
    {
      id: 'regional-boss',
      visible: s.campaign.regionalBoss.hp > 0,
      position: live?.regional ?? s.campaign.regionalBoss,
      color: '#d7a5e6',
    },
  ].filter((danger) => danger.visible);
}

/** Same isometric orientation and world coordinates in the overview and HUD. */
export function drawLocalMap(
  canvas: HTMLCanvasElement,
  s: State,
  selectedId?: string | null,
  overview = false,
  live?: LiveMapActors,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width,
    h = canvas.height;
  const margin = overview ? 24 : 10;
  const terrain = homeTerrain(s.buildings);
  const scale = Math.min(
    (w - margin * 2) / ((MAP_WIDTH + MAP_HEIGHT) * 40),
    (h - margin * 2) / ((MAP_WIDTH + MAP_HEIGHT) * 20),
  );
  const screenPoint = (p: Point) => ({
    x: w / 2 + (p.x - (MAP_WIDTH - MAP_HEIGHT) * 20) * scale,
    y: h / 2 + (p.y - (MAP_WIDTH + MAP_HEIGHT) * 10) * scale,
  });
  const point = (x: number, y: number) => screenPoint(terrain.project(x, y));
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#203d38';
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < MAP_WIDTH; x++)
    for (let y = 0; y < MAP_HEIGHT; y++) {
      if (water(x, y)) continue;
      ctx.fillStyle = {
        woodland: '#526b4d',
        meadow: '#758650',
        upland: '#7b7f69',
        wetland: '#4a6955',
      }[terrainAt(x, y)];
      ctx.beginPath();
      terrain.tileCorners(x, y).forEach(({ screen }, index) => {
        const p = screenPoint(screen);
        if (!index) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fill();
    }
  for (const face of terrain.cliffFaces()) {
    ctx.fillStyle = '#414d3c';
    ctx.beginPath();
    face.screen.forEach((screen, index) => {
      const p = screenPoint(screen);
      if (!index) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fill();
  }
  for (const road of roads) {
    const style = roadPresentation(road);
    ctx.strokeStyle = cssColor(style.color);
    ctx.lineWidth = Math.max(overview ? 2 : 1, style.radius * 65 * scale);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    const start = point(road.points[0].x, road.points[0].y);
    ctx.moveTo(start.x, start.y);
    for (let index = 1; index < road.points.length; index++) {
      const a = road.points[index - 1],
        b = road.points[index];
      const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 4);
      for (let step = 1; step <= steps; step++) {
        const p = point(
          a.x + ((b.x - a.x) * step) / steps,
          a.y + ((b.y - a.y) * step) / steps,
        );
        ctx.lineTo(p.x, p.y);
      }
    }
    ctx.stroke();
  }
  for (const fixture of fixturesForBuildings(s.buildings)) {
    const p = point(fixture.x, fixture.y);
    const tree = fixture.kind === 'tree';
    ctx.fillStyle = tree
      ? '#2b4534'
      : ['iron', 'rock'].includes(fixture.kind)
        ? '#bdc0a6'
        : '#d4b780';
    const size = overview ? (tree ? 5 : 3) : 1.4;
    ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
  }
  for (const building of s.buildings) {
    const p = point(building.x, building.y),
      size = overview ? 7 : 3;
    ctx.fillStyle = '#ead098';
    ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
  }
  for (const danger of localMapThreats(s, live)) {
    const p = point(danger.position.x, danger.position.y);
    ctx.beginPath();
    ctx.arc(p.x, p.y, overview ? 4 : 2, 0, Math.PI * 2);
    ctx.fillStyle = danger.color;
    ctx.fill();
  }
  const destinations = localMapDestinations(s);
  const selected =
    destinations.find((d) => d.id === selectedId) ?? journeyMapDestination(s);
  const shownGroups = new Set<string>();
  // Draw the selected point last and replace its district cluster. Nearby
  // service pins keep their true positions without masking the chosen station.
  const ordered = destinations
    .map((destination, index) => ({ destination, index }))
    .sort(
      (a, b) =>
        Number(a.destination.id === selected?.id) -
        Number(b.destination.id === selected?.id),
    );
  ordered.forEach(({ destination, index }) => {
    const isSelected = destination.id === selected?.id;
    if (destination.id === 'craft-yard' && selected?.group === 'craft-yard')
      return;
    if (destination.group && !isSelected) {
      if (
        destination.group === 'craft-yard' ||
        destination.group === selected?.group ||
        shownGroups.has(destination.group)
      )
        return;
      shownGroups.add(destination.group);
    }
    const p = point(destination.point.x, destination.point.y);
    const radius = overview ? (isSelected ? 12 : 9) : isSelected ? 4 : 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = isSelected
      ? '#efce84'
      : destination.status === 'locked'
        ? '#4d3b4e'
        : '#172a23';
    ctx.fill();
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.strokeStyle = destination.status === 'locked' ? '#d3b9ce' : '#e4cd9b';
    ctx.stroke();
    if (overview) {
      ctx.font = `${isSelected ? 'bold ' : ''}12px "Segoe UI", sans-serif`;
      ctx.fillStyle = isSelected ? '#17251c' : '#f1e4c6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(index + 1), p.x, p.y);
    }
  });
  if (s.journey.location === 'home') {
    const p = point(s.player.x, s.player.y);
    ctx.fillStyle = '#f8f1d7';
    ctx.strokeStyle = '#18291f';
    ctx.lineWidth = 2;
    const r = overview ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - r);
    ctx.lineTo(p.x + r, p.y);
    ctx.lineTo(p.x, p.y + r);
    ctx.lineTo(p.x - r, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Geographic north is world -Y, which projects to the upper right.
  const nx = w - (overview ? 42 : 25),
    ny = overview ? 42 : 23,
    length = overview ? 22 : 11;
  ctx.strokeStyle = '#ead7a7';
  ctx.lineWidth = overview ? 2 : 1;
  ctx.beginPath();
  ctx.moveTo(nx - length, ny + length / 2);
  ctx.lineTo(nx, ny);
  ctx.lineTo(nx - 7, ny);
  ctx.moveTo(nx, ny);
  ctx.lineTo(nx - 4, ny + 6);
  ctx.stroke();
  ctx.fillStyle = '#ead7a7';
  ctx.font = `${overview ? 13 : 9}px "Segoe UI", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText('N', nx + 3, ny + 1);
}
