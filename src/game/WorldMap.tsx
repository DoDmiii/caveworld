import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MAP, CAMP_POS, BIOME_NAME, biomeAt, FORDS, riverX } from './biomes';
import { FOLK_HOMES } from './tribe-registry';
import { CAVES, CAVE_IDS } from './caves';
import { TERRACES, cliffPoints } from './terrain';
import { ARUUN_LAKES, ARUUN_RIVERS } from './aruun';
import { WATERHOLES, OUTCROPS } from './desert';
import { MapSigils } from './MapSigils';
import { cellAt, cellCenter, EXPLORE_CELL, EXPLORE_COLS, EXPLORE_ROWS, initialExploration } from './exploration';
import { boundCamera, overviewCamera, wheelMap, zoomMap, type MapCamera } from './map-camera';
import type { GameStatus } from './world';

const REGION_LABELS = [
  ['nordics', 300, -700], ['dragon', 2450, -700], ['wenjaWest', 1000, 1300],
  ['wenjaEast', 2450, 1200], ['dry', -350, 3200], ['jungle', 2450, 3000], ['velka', -1700, -1000],
] as const;
const xy = (x: number, y: number) => ({ left: `${(x - MAP.x) / MAP.w * 100}%`, top: `${(y - MAP.y) / MAP.h * 100}%` });
const resourceName = { wood: 'Holzbestand', stone: 'Gestein · Stein und Feuerstein', berries: 'Beerensträucher' };
const cliffs = TERRACES.flatMap(t => cliffPoints(t, 24)).filter(p => !p.open);

/** Read-only atlas: real world objects, permanent discovery, one camera for every input. */
export function WorldMap({ status, image }: { status: GameStatus; image: string }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [camera, setCamera] = useState(overviewCamera);
  const cameraRef = useRef(camera); cameraRef.current = camera;
  const [filter, setFilter] = useState<'all' | 'places' | 'resources'>('all');
  const [inspect, setInspect] = useState('Das bekannte Tal. Dahinter wartet die Wildnis.');
  const [dragging, setDragging] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ camera: MapCamera; x: number; y: number; distance: number } | null>(null);
  const travelled = useRef(false);
  const mask = `map-${useId().replaceAll(':', '')}`;
  const explored = useMemo(() => status.explored ?? initialExploration(), [status.explored]);
  const known = useMemo(() => new Set(explored), [explored]);
  const visible = (x: number, y: number) => known.has(cellAt(x, y));
  const resources = (status.mapResources ?? []).filter(p => visible(p.x, p.y));
  const player = status.caves?.current ? CAVES[status.caves.current] : status.indoors ?? status;
  const detailed = camera.zoom >= 2, close = camera.zoom >= 3;
  const places = filter !== 'resources', goods = filter !== 'places';
  const dimensions = () => { const r = viewport.current?.getBoundingClientRect(); return { w: r?.width ?? 1, h: r?.height ?? 1 }; };
  const commit = (c: MapCamera) => { cameraRef.current = c; setCamera(c); };
  const buttonZoom = (factor: number) => { const { w, h } = dimensions(); commit(zoomMap(cameraRef.current, cameraRef.current.zoom * factor, w / 2, h / 2, w, h)); };
  const centre = () => { const { w, h } = dimensions(), zoom = Math.max(3, cameraRef.current.zoom); commit(boundCamera({ zoom, x: w / 2 - (player.x - MAP.x) / MAP.w * w * zoom, y: h / 2 - (player.y - MAP.y) / MAP.h * h * zoom }, w, h)); };
  useEffect(() => {
    const el = viewport.current; if (!el) return;
    const wheel = (e: WheelEvent) => { e.preventDefault(); e.stopPropagation(); const r = el.getBoundingClientRect(); const next = wheelMap(cameraRef.current, e.deltaY, e.deltaMode, e.clientX - r.left, e.clientY - r.top, r.width, r.height); cameraRef.current = next; setCamera(next); };
    const resize = new ResizeObserver(() => { const r = el.getBoundingClientRect(); setCamera(c => { const next = boundCamera(c, r.width, r.height); cameraRef.current = next; return next; }); pointers.current.clear(); gesture.current = null; setDragging(false); });
    el.addEventListener('wheel', wheel, { passive: false }); resize.observe(el);
    return () => { el.removeEventListener('wheel', wheel); resize.disconnect(); };
  }, []);
  const resetGesture = () => {
    const a = [...pointers.current.values()]; const first = a[0]; if (!first) { gesture.current = null; return; }
    const second = a[1];
    gesture.current = { camera: cameraRef.current, x: second ? (first.x + second.x) / 2 : first.x, y: second ? (first.y + second.y) / 2 : first.y, distance: second ? Math.hypot(first.x - second.x, first.y - second.y) : 0 };
  };
  return <section className="world-atlas" aria-label="Erkundungskarte">
    <div className="atlas-toolbar">
      <div className="atlas-filters" aria-label="Kartenebenen">{([['all', 'Alles'], ['places', 'Orte'], ['resources', 'Ressourcen']] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}</div>
      <output aria-label="Kartenzoom">{Math.round(camera.zoom * 100)} %</output>
    </div>
    <div ref={viewport} className={`atlas-viewport ${dragging ? 'is-dragging' : ''}`} data-testid="map-viewport" tabIndex={0} role="region" aria-label="Weltkarte: ziehen und zoomen"
      onKeyDown={e => { const { w, h } = dimensions(); if (e.key === '+' || e.key === '=') buttonZoom(1.25); else if (e.key === '-') buttonZoom(.8); else if (e.key === 'Home') centre(); else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) commit(boundCamera({ ...cameraRef.current, x: cameraRef.current.x + (e.key === 'ArrowLeft' ? 60 : e.key === 'ArrowRight' ? -60 : 0), y: cameraRef.current.y + (e.key === 'ArrowUp' ? 60 : e.key === 'ArrowDown' ? -60 : 0) }, w, h)); else return; e.preventDefault(); e.stopPropagation(); }}
      onPointerDown={e => { if (e.button !== 0) return; travelled.current = false; pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); resetGesture(); setDragging(true); if (!(e.target as HTMLElement).closest('button')) e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => { if (!pointers.current.has(e.pointerId)) return; pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); const g = gesture.current, a = [...pointers.current.values()], first = a[0]; if (!g || !first) return; const second = a[1]; const cx = second ? (first.x + second.x) / 2 : first.x, cy = second ? (first.y + second.y) / 2 : first.y; if (Math.hypot(cx - g.x, cy - g.y) > 4 || second) { travelled.current = true; e.currentTarget.setPointerCapture(e.pointerId); } const r = e.currentTarget.getBoundingClientRect(); let c = g.camera; if (second && g.distance > 0) c = zoomMap(c, g.camera.zoom * Math.hypot(first.x - second.x, first.y - second.y) / g.distance, g.x - r.left, g.y - r.top, r.width, r.height); commit(boundCamera({ ...c, x: c.x + cx - g.x, y: c.y + cy - g.y }, r.width, r.height)); }}
      onPointerUp={e => { pointers.current.delete(e.pointerId); resetGesture(); setDragging(pointers.current.size > 0); }}
      onPointerCancel={e => { pointers.current.delete(e.pointerId); resetGesture(); setDragging(pointers.current.size > 0); }}
      onClickCapture={e => { if (travelled.current) { e.preventDefault(); e.stopPropagation(); travelled.current = false; } }}>
      <div className="atlas-sheet" data-testid="map-sheet" style={{ transform: `translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.zoom})`, '--map-inverse': 1 / camera.zoom } as React.CSSProperties}>
        <svg className="atlas-ground" viewBox={`${MAP.x} ${MAP.y} ${MAP.w} ${MAP.h}`} aria-hidden="true">
          <defs><filter id={`${mask}-soft`} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="22" /></filter><mask id={mask} maskUnits="userSpaceOnUse" x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h}><rect x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} fill="black" /><g filter={`url(#${mask}-soft)`}>{explored.map(id => { const p = cellCenter(id); return <rect key={id} x={p.x - EXPLORE_CELL / 2 - 3} y={p.y - EXPLORE_CELL / 2 - 3} width={EXPLORE_CELL + 6} height={EXPLORE_CELL + 6} rx={18} fill="white" />; })}</g></mask></defs>
          <image href={image} x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} style={{ filter: 'grayscale(1) brightness(.42)' }} />
          <image href={image} x={MAP.x} y={MAP.y} width={MAP.w} height={MAP.h} mask={`url(#${mask})`} />
          {detailed && <g className="atlas-terrain" mask={`url(#${mask})`}>
            <g className="atlas-water">{ARUUN_RIVERS.map((r, i) => <polyline key={i} points={r.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" />)}{ARUUN_LAKES.map(l => <ellipse key={l.name} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} />)}{WATERHOLES.map(w => <circle key={w.name} cx={w.x} cy={w.y} r={w.r} />)}</g>
            {OUTCROPS.map((p, i) => <path key={`outcrop-${i}`} d={`M${p.x - p.r} ${p.y}l${p.r} ${-p.r}l${p.r} ${p.r}Zm${p.r} ${-p.r}v${p.r}`} />)}
            {resources.filter(p => p.kind === 'wood').map((p, i) => { const b = biomeAt(p.x, p.y), pine = b === 'velka' || b === 'nordics' || b === 'wenjaEast'; return <g key={i} transform={`translate(${p.x} ${p.y})`}><path d={b === 'dry' ? 'M0 20V-22M0-22Q-35-44-42-5M0-22Q35-44 42-5M0-22Q-20-48-30-32M0-22Q20-48 30-32' : pine ? 'M0-48L-22-12H-14L-32 16H32L14-12H22ZM0 16V34' : 'M-24 12Q-48-8-26-30Q-8-52 12-36Q42-38 38-8Q44 20 14 20H-10ZM0 20V38'} /></g>; })}
            {cliffs.map((p, i) => <path key={`cliff-${i}`} d={`M${p.x - 12} ${p.y - 7}l24 14m-12-7l-7 18`} />)}
          </g>}
        </svg>
        {places && <>
          <MapSigils lore={status.lore ?? {}} visible={visible} onInspect={setInspect} />
          {REGION_LABELS.filter(([, x, y]) => visible(x, y)).map(([biome, x, y]) => <span key={biome} className="atlas-region" style={xy(x, y)}>{BIOME_NAME[biome]}</span>)}
          {FOLK_HOMES.filter(p => visible(p.x, p.y)).map(p => <button type="button" key={p.name} className="atlas-place" aria-label={`Siedlung: ${p.name}`} style={xy(p.x, p.y)} onClick={() => setInspect(`Siedlung · ${p.name}`)}><span aria-hidden="true">⌂</span>{detailed && p.name}</button>)}
          {CAVE_IDS.filter(id => visible(CAVES[id].x, CAVES[id].y)).map(id => <button type="button" key={id} className="atlas-place is-cave" style={xy(CAVES[id].x, CAVES[id].y)} aria-label={`Höhle: ${CAVES[id].name}`} onClick={() => setInspect(`${CAVES[id].name} · Obsidian und Pigmente im Inneren`)}>◭{detailed && CAVES[id].name}</button>)}
          {detailed && FORDS.filter(y => visible(riverX(y), y)).map(y => <button type="button" key={y} className="atlas-place" style={xy(riverX(y), y)} onClick={() => setInspect('Furt · Seichtes Wasser, zu Fuß passierbar')}>≋ Furt</button>)}
          {detailed && [...ARUUN_LAKES, ...WATERHOLES].filter(p => visible(p.x, p.y)).map(p => <button type="button" key={p.name} className="atlas-place" style={xy(p.x, p.y)} onClick={() => setInspect(`${p.name} · Wasserstelle`)}>≈ {p.name}</button>)}
          {(status.border ?? []).filter(f => visible(f.x, f.y)).map(f => <button type="button" key={f.id} className={`atlas-place is-front ${f.fighting ? 'is-fighting' : ''}`} style={xy(f.x, f.y)} aria-label={`Umkämpfte Grenze: ${f.name}`} onClick={() => setInspect(`${f.name} · ${f.line}. ${f.cause}`)}><span aria-hidden="true">⚔</span>{detailed && f.name}</button>)}
          <button type="button" className="atlas-place is-camp" style={xy(CAMP_POS.x, CAMP_POS.y + 90)} onClick={() => setInspect('Wenja-Lager · Feuer, Vorräte und Heimat')}>♨ Lager</button>
        </>}
        {goods && close && resources.filter(p => filter === 'resources' || p.kind !== 'wood').map((p, i) => <button type="button" key={i} className={`atlas-resource is-${p.kind}`} style={xy(p.x, p.y)} aria-label={resourceName[p.kind]} onMouseEnter={() => setInspect(`${resourceName[p.kind]} · Erkundetes Vorkommen; Bestände können erschöpft sein.`)} onFocus={() => setInspect(resourceName[p.kind])} onClick={() => setInspect(`${resourceName[p.kind]} · Erkundetes Vorkommen; Bestände können erschöpft sein.`)}>{p.kind === 'berries' ? '✦' : p.kind === 'stone' ? '◆' : '♣'}</button>)}
        {goods && close && CAVE_IDS.filter(id => visible(CAVES[id].x, CAVES[id].y) && visible(CAVES[id].x - 100, CAVES[id].y)).map(id => <button type="button" key={`mineral-${id}`} className="atlas-resource is-mineral" style={xy(CAVES[id].x - 100, CAVES[id].y)} aria-label={`Obsidian und Pigmente: ${CAVES[id].name}`} onClick={() => setInspect(`${CAVES[id].name} · Endliche Obsidian- und Pigmentadern im Höhleninneren`)}>◇</button>)}
        <i className="map-player atlas-player" style={xy(player.x, player.y)} aria-label="Deine Position" />
      </div>
      <span className="atlas-compass" aria-hidden="true">N<br />↑</span>
      <div className="atlas-camera-tools">
        <button type="button" aria-label="Karte vergrößern" disabled={camera.zoom >= 5} onClick={() => buttonZoom(1.25)}>+</button>
        <button type="button" aria-label="Karte verkleinern" disabled={camera.zoom <= 1} onClick={() => buttonZoom(.8)}>−</button>
        <button type="button" aria-label="Auf Spielfigur zentrieren" onClick={centre}>⌖</button>
        <button type="button" aria-label="Kartenübersicht" onClick={() => commit(overviewCamera())}>↺</button>
      </div>
    </div>
    <div className="atlas-caption"><span>{Math.round(explored.length / (EXPLORE_COLS * EXPLORE_ROWS) * 100)} % erkundet</span><span>{close ? 'Vorkommen & Gelände' : detailed ? 'Region & Gelände' : 'Weltübersicht'}</span></div>
    <p className="atlas-inspection" role="status">{inspect}</p>
    <p className="atlas-help">Ziehen zum Verschieben · Mausrad / zwei Finger zum Zoomen<br />{close ? '✦ Beeren · ◆ Gestein · ♣ Holz' : 'Ab 200 % Gelände, ab 300 % Ressourcen sichtbar.'}</p>
  </section>;
}