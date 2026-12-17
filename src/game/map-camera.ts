// Screen-space camera shared by wheel, pinch, buttons and dragging.
export type MapCamera = { x: number; y: number; zoom: number };
export const MIN_MAP_ZOOM = 1, MAX_MAP_ZOOM = 5;
export const overviewCamera = (): MapCamera => ({ x: 0, y: 0, zoom: 1 });
export function boundCamera(c: MapCamera, width: number, height: number): MapCamera {
  const zoom = Math.max(MIN_MAP_ZOOM, Math.min(MAX_MAP_ZOOM, c.zoom));
  return { zoom, x: Math.max(width * (1 - zoom), Math.min(0, c.x)), y: Math.max(height * (1 - zoom), Math.min(0, c.y)) };
}
export function zoomMap(c: MapCamera, zoom: number, px: number, py: number, width: number, height: number): MapCamera {
  const next = Math.max(MIN_MAP_ZOOM, Math.min(MAX_MAP_ZOOM, zoom));
  const k = next / c.zoom;
  return boundCamera({ zoom: next, x: px - (px - c.x) * k, y: py - (py - c.y) * k }, width, height);
}
export function wheelMap(c: MapCamera, delta: number, mode: number, px: number, py: number, width: number, height: number) {
  const dy = delta * (mode === 1 ? 16 : mode === 2 ? 100 : 1);
  return zoomMap(c, c.zoom * Math.exp(-dy * .0015), px, py, width, height);
}