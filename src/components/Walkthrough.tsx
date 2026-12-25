import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from 'lucide-react';
import { villageScenes, villages, sceneLatLng, type Scene } from '../data/site';
import { SceneIcon } from './icons';
import {
  createBasemap,
  createLabelsLayer,
  sceneMarkerIcon,
} from '../lib/map';

interface WalkthroughProps {
  villageId: string;
  onVillageChange: (id: string) => void;
}

const PLAY_MS = 9000;

export function Walkthrough({ villageId, onVillageChange }: WalkthroughProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  const village = villages.find((v) => v.id === villageId) ?? villages[0];
  const scenes = useMemo(
    () => villageScenes.find((v) => v.villageId === village.id)?.scenes ?? [],
    [village.id],
  );
  const safeIndex = Math.min(sceneIndex, scenes.length - 1);
  const scene = scenes[safeIndex];

  const setScene = useCallback((index: number) => {
    setSceneIndex(((index % scenes.length) + scenes.length) % scenes.length);
  }, [scenes.length]);

  /* always enter a village at its first scene */
  useEffect(() => {
    setPlaying(false);
    setSceneIndex(0);
  }, [villageId]);

  /* init map */
  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const map = L.map(mapEl.current, {
      zoomControl: false,
      attributionControl: false,
      minZoom: 9,
      maxZoom: 19,
      zoomSnap: 0.25,
      wheelPxPerZoomLevel: 100,
    });
    map.createPane('basePane');
    if (map.getPane('basePane')) map.getPane('basePane')!.style.zIndex = '150';
    map.createPane('labelsPane');
    if (map.getPane('labelsPane')) {
      map.getPane('labelsPane')!.style.zIndex = '260';
      map.getPane('labelsPane')!.style.pointerEvents = 'none';
    }
    L.control.zoom({ position: 'topright' }).addTo(map);
    L.control.attribution({ position: 'bottomright', prefix: false }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 100 }).addTo(map);

    const base = createBasemap('satellite');
    base.options.pane = 'basePane';
    base.addTo(map);
    const labels = createLabelsLayer();
    labels.options.pane = 'labelsPane';
    labels.addTo(map);
    markersRef.current = L.layerGroup().addTo(map);
    map.setView([village.lat, village.lng], 15.2, { animate: false });
    mapRef.current = map;

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(mapEl.current);
    const t = window.setTimeout(() => setMapReady(true), 100);

    return () => {
      window.clearTimeout(t);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* markers + fly */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !markersRef.current || !scene) return;
    const layer = markersRef.current;
    layer.clearLayers();
    scenes.forEach((s, i) => {
      const [lat, lng] = sceneLatLng(village, s);
      const iconSvg = renderToStaticMarkup(<SceneIcon name={s.icon} size={15} strokeWidth={2} />);
      const marker = L.marker([lat, lng], {
        icon: sceneMarkerIcon(i + 1, s.title, i === safeIndex, iconSvg),
        zIndexOffset: i === safeIndex ? 900 : 100,
      });
      marker.on('click', () => {
        setPlaying(false);
        setScene(i);
      });
      marker.addTo(layer);
    });
    const [lat, lng] = sceneLatLng(village, scene);
    map.flyTo([lat, lng], scene.zoom, { duration: 2.1, easeLinearity: 0.2 });
  }, [village, scenes, safeIndex, scene, mapReady, setScene]);

  /* autoplay */
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      setSceneIndex((i) => (i + 1) % scenes.length);
    }, PLAY_MS);
    return () => window.clearTimeout(t);
  }, [playing, safeIndex, scenes.length]);

  const changeVillage = (id: string) => {
    setPlaying(false);
    setSceneIndex(0);
    onVillageChange(id);
  };

  if (!scene) return null;

  return (
    <section id="walkthrough" className="section walkthrough-section">
      <div className="container">
        <header className="section-head split reveal">
          <div>
            <p className="eyebrow eyebrow-light">
              <span className="live-dot" /> Participatory village walkthrough
            </p>
            <h2>
              Walk alongside. <em>See how a village day unfolds.</em>
            </h2>
          </div>
          <div className="section-lede section-lede-light">
            <p>
              Five scenes in each village, at the scale of a field edge, a verandah, a school ground. These are
              co-design prompts for discussion with residents — not a claim about what is happening at each coordinate
              today. The village decides where each scene belongs.
            </p>
            <p className="walkthrough-hint">
              Press play to move through the village, or choose a scene below. Each jump lands at satellite zoom.
            </p>
          </div>
        </header>

        <div className="walk-village-tabs reveal" role="tablist" aria-label="Choose a village to walk through">
          {villages.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={v.id === village.id}
              className={`walk-village-tab ${v.id === village.id ? 'is-active' : ''}`}
              onClick={() => changeVillage(v.id)}
            >
              <span className="walk-village-num">{String(v.number).padStart(2, '0')}</span>
              <span>
                <strong>{v.name}</strong>
                <small>{v.plusCode}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="walk-layout reveal">
          <div className="walk-map-col">
            <div className="map-frame walk-frame">
              <div ref={mapEl} className="leaflet-host" aria-label={`Satellite walkthrough map for ${village.name}`} />

              <div className="walk-overlay-top">
                <span className="walk-chapter">
                  SCENE {String(safeIndex + 1).padStart(2, '0')} / {String(scenes.length).padStart(2, '0')}
                </span>
                <span className="walk-place">{village.name}</span>
              </div>

              <div className="walk-controls">
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setScene(safeIndex - 1);
                  }}
                  aria-label="Previous scene"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="walk-play"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}
                >
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                  <span>{playing ? 'Pause' : 'Play walk'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setScene(safeIndex + 1);
                  }}
                  aria-label="Next scene"
                >
                  <ChevronRight size={18} />
                </button>
                <div className="walk-dots" aria-hidden="true">
                  {scenes.map((s, i) => (
                    <span key={s.id} className={i === safeIndex ? 'is-active' : ''} />
                  ))}
                </div>
              </div>

              <div className="walk-siting-note">Illustrative siting · final location agreed with the village</div>
            </div>

            <div className="scene-rail" aria-label="Scenes in this village">
              {scenes.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  className={`scene-rail-item ${i === safeIndex ? 'is-active' : ''}`}
                  onClick={() => {
                    setPlaying(false);
                    setScene(i);
                  }}
                >
                  <span className="scene-rail-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="scene-rail-icon">
                    <SceneIcon name={s.icon} size={17} />
                  </span>
                  <span className="scene-rail-text">
                    <strong>{s.title}</strong>
                    <small>{s.time}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="story-card" key={`${village.id}-${scene.id}`}>
            <div className="story-top">
              <span className="story-count">
                Scene {safeIndex + 1} of {scenes.length}
              </span>
              <span className="story-module">{scene.module}</span>
            </div>
            <p className="story-time">{scene.time}</p>
            <h3>{scene.title}</h3>
            <p className="story-body">{scene.body}</p>

            <div className="story-design">
              <span className="story-design-label">
                <Sparkles size={14} /> How the commons responds
              </span>
              <p>{scene.design}</p>
            </div>

            <div className="story-tags">
              {scene.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>

            <div className="story-footer">
              <button
                type="button"
                className="story-next"
                onClick={() => {
                  setPlaying(false);
                  setScene(safeIndex + 1);
                }}
              >
                {safeIndex === scenes.length - 1 ? 'Back to first scene' : 'Next scene'}
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                className="story-play-link"
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
                {playing ? 'Pause' : 'Auto-play'}
              </button>
            </div>

            <p className="story-footnote">
              <span className="live-dot" /> {village.plusCode} · proposed field scene
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
