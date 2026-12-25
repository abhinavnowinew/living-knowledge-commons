import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Bug,
  Camera,
  ChevronLeft,
  ChevronRight,
  Coins,
  Droplets,
  FlaskConical,
  Footprints,
  GraduationCap,
  Landmark,
  Layers,
  Leaf,
  MapPin,
  NotebookPen,
  Plus,
  RefreshCw,
  Repeat,
  RotateCcw,
  Satellite,
  Scale,
  Sprout,
  Square,
  Users,
  Video,
  X,
} from 'lucide-react';
import { villages, haversineKm, villageScenes, offsetLatLng, modules } from '../data/site';
import {
  EXAMPLE_EVENTS,
  FINANCE_STEPS,
  PIN_TYPES,
  pinTypeById,
  type ExampleEvent,
  type PinTypeId,
} from '../data/events';
import {
  RESEARCH_OPPORTUNITIES,
  RESEARCH_SITES,
  RESEARCH_THREATS,
  TRANSITION_STEPS,
  type ResearchSite,
} from '../data/studies';
import { AMBASSADOR_DOMAINS, SOCIAL_FLOW, SOCIAL_INTERACTIONS } from '../data/social';
import { consentMeta, type ConsentLevel } from '../data/biochar';
import { blobToVideoDataUrl, pickVideoMimeType } from '../lib/observations';
import type { CommunityObservation } from '../lib/observations';
import { inat, uniqueObservations } from '../lib/inat';
import {
  BASEMAPS,
  OBS_LEGEND,
  communityMarkerIcon,
  createBasemap,
  createLabelsLayer,
  exampleMarkerIcon,
  formatCoord,
  observationColor,
  stageMarkerIcon,
  studyMarkerIcon,
  villageMarkerIcon,
  type BasemapKey,
} from '../lib/map';

interface AtlasProps {
  activeId: string;
  onSelect: (id: string) => void;
  onWalk: (id: string) => void;
  observations: CommunityObservation[];
  focusObs: { id: string; nonce: number } | null;
  onAddObservation: (villageId: string) => void;
  onQuickVideo?: (input: {
    villageId: string;
    video: string;
    note: string;
    consent: ConsentLevel;
    lat?: number;
    lng?: number;
  }) => void;
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

const observations = uniqueObservations();

const STAGE_ICONS = {
  leaf: Leaf,
  book: BookOpen,
  sprout: Sprout,
  landmark: Landmark,
  refresh: RefreshCw,
} as const;

const PIN_TYPE_ICONS: Record<PinTypeId, typeof FlaskConical> = {
  trial: FlaskConical,
  evidence: Camera,
  activity: NotebookPen,
  ecology: Leaf,
  culture: BookOpen,
  governance: Scale,
  finance: Coins,
  verification: BadgeCheck,
};

function photoGallery(e: ExampleEvent): string {
  const figs = e.photos
    .map(
      (p) => `<figure class="ev-photo">
        <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.alt)}" loading="lazy" />
        <figcaption><span>${escapeHtml(p.caption)}</span><a href="${escapeHtml(p.creditUrl)}" target="_blank" rel="noreferrer">${escapeHtml(p.credit)} ↗</a></figcaption>
      </figure>`,
    )
    .join('');
  return `<div class="ev-gallery">${figs}</div>`;
}

function examplePopup(e: ExampleEvent): string {
  const v = villages.find((x) => x.id === e.villageId);
  const t = pinTypeById(e.pinType);
  return `<div class="ev-pop">
    <span class="ev-pop-kicker" style="color:${t?.color ?? '#a8552a'}">${t?.label ?? 'Event'} pin · ${escapeHtml(v?.name ?? '')}</span>
    <strong>${escapeHtml(e.title)}</strong>
    <span class="ev-pop-when">${escapeHtml(e.whenLabel)} · marked by ${escapeHtml(e.markedBy)}</span>
    ${photoGallery(e)}
    <p class="ev-pop-summary">${escapeHtml(e.summary)}</p>
    <span class="ev-pop-label">How it went</span>
    <ol class="ev-pop-steps">${e.howItWent.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
    <div class="ev-pop-grid">
      <div><span>Inputs logged</span><p>${escapeHtml(e.inputs.join(' · '))}</p></div>
      <div><span>Result</span><p>${escapeHtml(e.result)}</p></div>
      <div><span>Verified by</span><p>${escapeHtml(e.verifiedBy)}</p></div>
      <div class="is-finance"><span>Finance unlocked</span><p>${escapeHtml(e.financeUnlocked)}</p></div>
    </div>
    <span class="ev-pop-note">Example event for the atlas, using open-licensed practice photos. It is not a record from this village yet: the ambassador documents the real version with consent.</span>
  </div>`;
}

function studyPopup(s: ResearchSite): string {
  return `<div class="study-pop">
    <span class="study-pop-kicker">${s.kind === 'ecology' ? 'Ecology study' : 'Culture study'} · ${escapeHtml(s.place)}</span>
    <strong>${escapeHtml(s.title)}</strong>
    <p class="study-pop-finding">${escapeHtml(s.finding)}</p>
    <div class="study-pop-signals">
      <div class="is-threat"><span>Threat</span><p>${escapeHtml(s.threat)}</p></div>
      <div class="is-opportunity"><span>Opportunity</span><p>${escapeHtml(s.opportunity)}</p></div>
    </div>
    ${
      s.href
        ? `<a href="${escapeHtml(s.href)}" target="_blank" rel="noreferrer">${escapeHtml(s.source)} ↗</a>`
        : `<span class="study-pop-source">${escapeHtml(s.source)}</span>`
    }
    <span class="study-pop-note">Indicative study area, not a surveyed site. Local names and sites to be confirmed with the village.</span>
  </div>`;
}

function communityPopup(o: CommunityObservation): string {
  const v = villages.find((x) => x.id === o.villageId);
  const m = modules.find((x) => x.id === o.wpId);
  const c = consentMeta(o.consent);
  const t = pinTypeById(o.pinType);
  const media = [
    o.photo ? `<img src="${escapeHtml(o.photo)}" alt="Field photo attached to this observation" />` : '',
    o.video ? `<video src="${escapeHtml(o.video)}" controls playsinline preload="metadata"></video>` : '',
  ]
    .filter(Boolean)
    .join('');
  return `<div class="obs-pop">
    <span class="obs-pop-kicker">Community observation · ${m ? `WP${m.number} ${m.short}` : ''} · ${escapeHtml(o.recordType)}${t ? ` · ${escapeHtml(t.label)} pin` : ''}</span>
    <p class="obs-pop-note">${escapeHtml(o.note)}</p>
    ${media ? `<div class="obs-pop-media">${media}</div>` : ''}
    ${
      o.outcome
        ? `<div class="obs-pop-outcome"><span>How it went</span><p>${escapeHtml(o.outcome)}</p></div>`
        : ''
    }
    <div class="obs-pop-meta">
      <span><b>Village</b> ${escapeHtml(v?.name ?? '')}</span>
      <span><b>Observed</b> ${escapeHtml(o.observedOn)}</span>
      <span><b>By</b> ${escapeHtml(o.contributor)}${o.role ? ` · ${escapeHtml(o.role)}` : ''}</span>
      <span><b>Knowledge</b> ${escapeHtml(o.knowledgeForm)}</span>
      ${o.capitalStocks.length ? `<span><b>Capitals</b> ${escapeHtml(o.capitalStocks.join(', '))}</span>` : ''}
      ${o.verifiedBy ? `<span><b>Verified by</b> ${escapeHtml(o.verifiedBy)}</span>` : ''}
      ${o.lat != null && o.lng != null ? `<span><b>Location</b> ${escapeHtml(formatCoord(o.lat, o.lng))}</span>` : ''}
      <span><b>Consent</b> ${escapeHtml(c.label)}</span>
    </div>
    ${
      t
        ? `<span class="obs-pop-finance"><b>Finance unlocked:</b> ${escapeHtml(t.unlock)}</span>`
        : ''
    }
    <span class="obs-pop-foot">${
      o.consent === 'community'
        ? 'Community-only record. Shown here from this browser’s local prototype only; not for public release.'
        : 'Saved in this browser only. The display pin sits 240 m+ from the village pin; exact GPS is captured in the field.'
    }</span>
  </div>`;
}

export function Atlas({
  activeId,
  onSelect,
  onWalk,
  observations: community,
  focusObs,
  onAddObservation,
  onQuickVideo,
}: AtlasProps) {
  const [basemap, setBasemap] = useState<BasemapKey>('satellite');
  const [showObs, setShowObs] = useState(true);
  const [showExamples, setShowExamples] = useState(true);
  const [socialIdx, setSocialIdx] = useState(0);
  const [recOpen, setRecOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const [videoData, setVideoData] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [recNote, setRecNote] = useState('');
  const [recConsent, setRecConsent] = useState<ConsentLevel>('public');
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number; villageId: string; label: string } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recTimerRef = useRef<number | null>(null);
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const [mapReady, setMapReady] = useState(false);
  const [stage, setStage] = useState(0);
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseRef = useRef<L.TileLayer | null>(null);
  const labelsRef = useRef<L.TileLayer | null>(null);
  const obsRef = useRef<L.LayerGroup | null>(null);
  const pinsRef = useRef<L.LayerGroup | null>(null);
  const studyLayerRef = useRef<L.LayerGroup | null>(null);
  const exampleLayerRef = useRef<L.LayerGroup | null>(null);
  const exampleMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const stageLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const didFly = useRef(false);

  const mappedCommunity = useMemo(() => community.filter((o) => o.consent !== 'private'), [community]);

  const active = villages.find((v) => v.id === activeId) ?? villages[0];
  const inatV = inat.villages[active.inatKey];

  const nearest = useMemo(() => {
    return villages
      .filter((v) => v.id !== active.id)
      .map((v) => ({ v, km: haversineKm(active, v) }))
      .sort((a, b) => a.km - b.km)[0];
  }, [active]);

  /* create map once */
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
    L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 110 }).addTo(map);

    mapRef.current = map;

    const bounds = L.latLngBounds(villages.map((v) => [v.lat, v.lng] as [number, number]));
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(bounds, { paddingTopLeft: [56, 62], paddingBottomRight: [56, 78], animate: false });
    };
    fit();

    const renderer = L.canvas({ padding: 0.5 });
    const obsLayer = L.layerGroup();
    observations.forEach((o) => {
      const name = o.taxon.common || o.taxon.name;
      const popup = `<div class="inat-pop">
        <span class="inat-pop-kicker">iNaturalist · research grade</span>
        <strong>${escapeHtml(name)}</strong>
        <em>${escapeHtml(o.taxon.name)}</em>
        <span class="inat-pop-meta">${escapeHtml(o.observed_on || '')}${o.user ? ` · @${escapeHtml(o.user)}` : ''}</span>
        <a href="${escapeHtml(o.uri)}" target="_blank" rel="noreferrer">View record ↗</a>
      </div>`;
      L.circleMarker([o.lat, o.lng], {
        renderer,
        pane: 'overlayPane',
        radius: 4.2,
        stroke: true,
        color: '#fffdf8',
        weight: 0.7,
        opacity: 0.9,
        fill: true,
        fillColor: observationColor(o.taxon.iconic),
        fillOpacity: 0.88,
      })
        .bindPopup(popup, { maxWidth: 250, closeButton: true, className: 'inat-popup' })
        .addTo(obsLayer);
    });
    obsRef.current = obsLayer;
    obsLayer.addTo(map);

    const userLayer = L.layerGroup().addTo(map);
    userLayerRef.current = userLayer;

    const pinLayer = L.layerGroup().addTo(map);
    pinsRef.current = pinLayer;

    const studyLayer = L.layerGroup().addTo(map);
    studyLayerRef.current = studyLayer;
    const exampleLayer = L.layerGroup().addTo(map);
    exampleLayerRef.current = exampleLayer;
    const stageLayer = L.layerGroup().addTo(map);
    stageLayerRef.current = stageLayer;

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(mapEl.current);
    const t = window.setTimeout(() => {
      fit();
      /* Open on a zoomed-in view: start a step wider and glide into the pins. */
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) {
        const targetZoom = map.getZoom();
        const center = map.getCenter();
        map.setZoom(Math.max(9, targetZoom - 0.9), { animate: false });
        map.flyTo(center, targetZoom, { duration: 1.25, easeLinearity: 0.3 });
      }
      setMapReady(true);
    }, 120);

    return () => {
      window.clearTimeout(t);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      userLayerRef.current = null;
      studyLayerRef.current = null;
      exampleLayerRef.current = null;
      exampleMarkersRef.current.clear();
      stageLayerRef.current = null;
      userMarkersRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* basemap */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (baseRef.current) map.removeLayer(baseRef.current);
    if (labelsRef.current) {
      map.removeLayer(labelsRef.current);
      labelsRef.current = null;
    }
    const layer = createBasemap(basemap);
    layer.options.pane = 'basePane';
    layer.addTo(map);
    baseRef.current = layer;
    if (basemap === 'satellite') {
      const labels = createLabelsLayer();
      labels.options.pane = 'labelsPane';
      labels.addTo(map);
      labelsRef.current = labels;
    }
  }, [basemap]);

  /* observation layer toggle */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !obsRef.current) return;
    if (showObs) obsRef.current.addTo(map);
    else map.removeLayer(obsRef.current);
  }, [showObs]);

  /* example villager-event pins */
  useEffect(() => {
    const layer = exampleLayerRef.current;
    if (!layer || !mapReady) return;
    layer.clearLayers();
    exampleMarkersRef.current.clear();
    EXAMPLE_EVENTS.forEach((e) => {
      const v = villages.find((x) => x.id === e.villageId);
      const t = pinTypeById(e.pinType);
      if (!v || !t) return;
      const [lat, lng] = offsetLatLng(v.lat, v.lng, e.offsetEast, e.offsetNorth);
      const marker = L.marker([lat, lng], { icon: exampleMarkerIcon(t.code, t.color), zIndexOffset: 1100 });
      marker.bindTooltip(`${t.label} · ${e.title}`, {
        direction: 'top',
        offset: [0, -10],
        className: 'study-tip',
      });
      marker.bindPopup(examplePopup(e), { maxWidth: 340, className: 'ev-popup' });
      marker.addTo(layer);
      exampleMarkersRef.current.set(e.id, marker);
    });
  }, [mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !exampleLayerRef.current) return;
    if (showExamples) exampleLayerRef.current.addTo(map);
    else map.removeLayer(exampleLayerRef.current);
  }, [showExamples, mapReady]);

  const focusExample = (pinType: PinTypeId) => {
    setShowExamples(true);
    const event = EXAMPLE_EVENTS.find((e) => e.pinType === pinType);
    const map = mapRef.current;
    if (!event || !map) return;
    const marker = exampleMarkersRef.current.get(event.id);
    const target = marker ? marker.getLatLng() : undefined;
    if (target) map.flyTo(target, 14, { duration: 1.4, easeLinearity: 0.25 });
    if (marker) window.setTimeout(() => marker.openPopup(), 1500);
  };

  const focusExampleById = useCallback((eventId: string) => {
    setShowExamples(true);
    document.querySelector('.atlas-frame')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const map = mapRef.current;
    const marker = exampleMarkersRef.current.get(eventId);
    if (!map || !marker) return;
    map.flyTo(marker.getLatLng(), 14, { duration: 1.4, easeLinearity: 0.25 });
    window.setTimeout(() => marker.openPopup(), 1500);
  }, []);

  const stopRecTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    setRecording(false);
  }, []);

  useEffect(() => () => stopRecTracks(), [stopRecTracks]);

  useEffect(() => {
    if (recording && liveVideoRef.current && streamRef.current) {
      liveVideoRef.current.srcObject = streamRef.current;
    }
  }, [recording]);

  const locateNow = useCallback(async () => {
    setLocating(true);
    const fallback = () => {
      const v = villages.find((x) => x.id === activeId) ?? villages[0];
      setCoords({
        lat: v.lat,
        lng: v.lng,
        villageId: v.id,
        label: `${formatCoord(v.lat, v.lng)} · ${v.name} pin (device GPS unavailable)`,
      });
    };
    if (!navigator.geolocation) {
      fallback();
      setLocating(false);
      return;
    }
    try {
      const pos = await Promise.race([
        new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000, maximumAge: 60000 }),
        ),
        new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('timeout')), 4500)),
      ]);
      const { latitude, longitude } = pos.coords;
      const near = [...villages]
        .map((v) => ({ v, km: haversineKm({ lat: latitude, lng: longitude }, v) }))
        .sort((a, b) => a.km - b.km)[0];
      setCoords({
        lat: latitude,
        lng: longitude,
        villageId: near?.v.id ?? activeId,
        label: `${formatCoord(latitude, longitude)} · nearest ${near?.v.name ?? ''} (${near?.km.toFixed(1) ?? '?'} km)`,
      });
    } catch {
      fallback();
    } finally {
      setLocating(false);
    }
  }, [activeId]);

  const closeRecorder = useCallback(() => {
    stopRecTracks();
    recorderRef.current = null;
    setRecOpen(false);
    setVideoData(null);
    setVideoError(null);
    setRecNote('');
    setRecSec(0);
  }, [stopRecTracks]);

  const openRecorder = () => {
    setVideoData(null);
    setVideoError(null);
    setRecNote('');
    setRecOpen(true);
    void locateNow();
  };

  const finishRecRecording = async () => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      stopRecTracks();
      return;
    }
    recorder.onstop = async () => {
      stopRecTracks();
      recorderRef.current = null;
      try {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' });
        chunksRef.current = [];
        setVideoData(await blobToVideoDataUrl(blob));
        setVideoError(null);
      } catch (err) {
        setVideoError(err instanceof Error ? err.message : 'Could not save that recording.');
        setVideoData(null);
      }
    };
    recorder.stop();
  };

  const startRecRecording = async () => {
    setVideoError(null);
    setVideoData(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVideoError('Live recording is not available in this browser.');
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: true });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;
      const mime = pickVideoMimeType();
      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 700_000 } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorderRef.current = recorder;
      recorder.start(250);
      setRecording(true);
      setRecSec(0);
      recTimerRef.current = window.setInterval(() => {
        setRecSec((s) => {
          if (s + 1 >= 20) {
            window.setTimeout(() => void finishRecRecording(), 50);
            return 20;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      stopRecTracks();
      setVideoError('The camera could not be opened. Allow camera access, or add evidence from the composer below.');
    }
  };

  const saveQuickVideo = () => {
    if (!videoData) return;
    onQuickVideo?.({
      villageId: coords?.villageId ?? activeId,
      video: videoData,
      note: recNote,
      consent: recConsent,
      lat: coords?.lat,
      lng: coords?.lng,
    });
    closeRecorder();
  };

  const focusStage = useCallback((index: number) => {
    const next = Math.max(0, Math.min(TRANSITION_STEPS.length - 1, index));
    setStage(next);
    const step = TRANSITION_STEPS[next];
    const map = mapRef.current;
    if (map && step) map.flyTo([step.lat, step.lng], step.zoom, { duration: 1.5, easeLinearity: 0.25 });
  }, []);

  /* markers */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pinsRef.current || !mapReady) return;
    pinsRef.current.clearLayers();
    villages.forEach((v) => {
      const marker = L.marker([v.lat, v.lng], {
        icon: villageMarkerIcon(v, v.id === activeId),
        zIndexOffset: v.id === activeId ? 1000 : 400,
      });
      marker.on('click', () => onSelect(v.id));
      marker.addTo(pinsRef.current!);
    });
  }, [activeId, mapReady, onSelect]);

  /* research study pins (ecology & culture) */
  useEffect(() => {
    const layer = studyLayerRef.current;
    if (!layer || !mapReady) return;
    layer.clearLayers();
    RESEARCH_SITES.forEach((s) => {
      const marker = L.marker([s.lat, s.lng], { icon: studyMarkerIcon(s.kind), zIndexOffset: 900 });
      marker.bindTooltip(`${s.kind === 'ecology' ? 'Ecology' : 'Culture'} · ${s.title}`, {
        direction: 'top',
        offset: [0, -10],
        className: 'study-tip',
      });
      marker.bindPopup(studyPopup(s), { maxWidth: 320, className: 'study-popup' });
      marker.addTo(layer);
    });
  }, [mapReady]);

  /* transition walkthrough pins */
  useEffect(() => {
    const layer = stageLayerRef.current;
    if (!layer || !mapReady) return;
    layer.clearLayers();
    TRANSITION_STEPS.forEach((s, i) => {
      const marker = L.marker([s.lat, s.lng], {
        icon: stageMarkerIcon(i + 1, i === stage),
        zIndexOffset: i === stage ? 1500 : 800,
      });
      marker.bindTooltip(`${i + 1}. ${s.label} · ${s.place}`, {
        direction: 'top',
        offset: [0, -10],
        className: 'stage-tip',
      });
      marker.on('click', () => focusStage(i));
      marker.addTo(layer);
    });
  }, [mapReady, stage, focusStage]);

  /* community (dMRV) observations added in this browser */
  useEffect(() => {
    const map = mapRef.current;
    const layer = userLayerRef.current;
    if (!map || !layer || !mapReady) return;
    layer.clearLayers();
    userMarkersRef.current.clear();
    const seen: Record<string, number> = {};
    const ordered = [...mappedCommunity].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    ordered.forEach((o) => {
      const v = villages.find((x) => x.id === o.villageId);
      if (!v) return;
      const i = seen[o.villageId] ?? 0;
      seen[o.villageId] = i + 1;
      const ring = Math.floor(i / 6);
      const angle = ((i % 6) * 60 - 60) * (Math.PI / 180);
      const radius = 250 + ring * 170;
      const [lat, lng] =
        o.lat != null && o.lng != null
          ? [o.lat, o.lng]
          : offsetLatLng(v.lat, v.lng, Math.cos(angle) * radius, Math.sin(angle) * radius);
      const wpNum = modules.find((m) => m.id === o.wpId)?.number ?? 0;
      const pt = pinTypeById(o.pinType);
      const marker = L.marker([lat, lng], {
        icon: communityMarkerIcon(o.consent === 'community' ? 'community' : 'public', pt?.code, pt?.color),
        zIndexOffset: 1600,
      });
      marker.bindTooltip(`WP${wpNum} · ${o.recordType}`, {
        direction: 'top',
        offset: [0, -10],
        className: 'user-obs-tip',
      });
      const wide = map.getSize().x >= 760;
      marker.bindPopup(communityPopup(o), {
        maxWidth: 300,
        closeButton: true,
        className: 'obs-popup',
        /* keep the popup clear of the basemap switch and, on wide maps, the legend */
        autoPanPaddingTopLeft: [wide ? 338 : 14, wide ? 82 : 72],
        autoPanPaddingBottomRight: [16, 18],
      });
      marker.addTo(layer);
      userMarkersRef.current.set(o.id, marker);
    });
  }, [mappedCommunity, mapReady]);

  /* fly to selected village */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (!didFly.current) {
      didFly.current = true;
      return;
    }
    const v = villages.find((x) => x.id === activeId);
    if (v) map.flyTo([v.lat, v.lng], 14.4, { duration: 1.5, easeLinearity: 0.25 });
  }, [activeId, mapReady]);

  /* open a specific community observation when sent from the composer */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !focusObs) return;
    const marker = userMarkersRef.current.get(focusObs.id);
    if (!marker) return;
    map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 16.2), { duration: 1.1 });
    const t = window.setTimeout(() => marker.openPopup(), 1200);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusObs?.nonce, mapReady]);

  const resetView = () => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = L.latLngBounds(villages.map((v) => [v.lat, v.lng] as [number, number]));
    map.flyToBounds(bounds, {
      paddingTopLeft: [56, 62],
      paddingBottomRight: [56, 78],
      duration: 1.4,
    });
  };

  const fitStudies = () => {
    const map = mapRef.current;
    if (!map) return;
    const pts: [number, number][] = [
      ...villages.map((v) => [v.lat, v.lng] as [number, number]),
      ...RESEARCH_SITES.map((s) => [s.lat, s.lng] as [number, number]),
    ];
    map.flyToBounds(L.latLngBounds(pts), { padding: [50, 50], duration: 1.4 });
  };

  const step = TRANSITION_STEPS[stage];

  return (
    <section id="atlas" className="section atlas-section">
      <div className="container">
        <div className="atlas-layout reveal" id="atlas-map">
          <div className="atlas-map-col">
            <div className="map-frame atlas-frame">
              <div ref={mapEl} className="leaflet-host" aria-label="Interactive map of the four village pins in the Northern Eastern Ghats" />

              <div className="map-top-left">LIVE ATLAS · WEST → EAST</div>

              <div className="map-basemap-switch" role="group" aria-label="Basemap">
                {BASEMAPS.map((b) => (
                  <button
                    key={b.key}
                    type="button"
                    className={basemap === b.key ? 'is-active' : ''}
                    onClick={() => setBasemap(b.key)}
                  >
                    {b.key === 'satellite' && <Satellite size={13} />}
                    {b.key === 'terrain' && <Layers size={13} />}
                    {b.label}
                  </button>
                ))}
                <button type="button" onClick={resetView} title="Fit all four pins">
                  <RotateCcw size={13} /> Fit all
                </button>
              </div>

              <div className="transition-stepper" role="group" aria-label="Transition walkthrough steps">
                <button
                  type="button"
                  className="ts-arrow"
                  onClick={() => focusStage(stage - 1)}
                  disabled={stage === 0}
                  aria-label="Previous transition step"
                >
                  <ChevronLeft size={14} />
                </button>
                {TRANSITION_STEPS.map((s, i) => {
                  const Icon = STAGE_ICONS[s.icon];
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`ts-chip ${i === stage ? 'is-active' : ''}`}
                      onClick={() => focusStage(i)}
                      aria-pressed={i === stage}
                    >
                      <Icon size={12} />
                      <span>{s.label}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="ts-arrow"
                  onClick={() => focusStage(stage + 1)}
                  disabled={stage === TRANSITION_STEPS.length - 1}
                  aria-label="Next transition step"
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              <button type="button" className="map-record-btn" onClick={openRecorder}>
                <Video size={15} /> Record video evidence
              </button>

              {recOpen && (
                <div className="map-recorder" role="dialog" aria-label="Record video evidence from the map">
                  <div className="map-recorder-head">
                    <strong>Record video evidence</strong>
                    <button type="button" onClick={closeRecorder} aria-label="Close recorder">
                      <X size={16} />
                    </button>
                  </div>
                  <p className="map-recorder-loc">
                    <MapPin size={13} />{' '}
                    {locating ? 'Finding your location…' : (coords?.label ?? 'Location will be taken from the nearest village pin')}
                  </p>
                  {recording ? (
                    <>
                      <video ref={liveVideoRef} className="map-live-video" autoPlay muted playsInline />
                      <div className="map-recorder-row">
                        <span className="bc-rec-dot" aria-hidden="true" />
                        <span className="bc-rec-time">{recSec}s / 20s</span>
                        <button type="button" className="bc-photo-btn obs-record-stop" onClick={() => void finishRecRecording()}>
                          <Square size={13} /> Stop recording
                        </button>
                      </div>
                    </>
                  ) : videoData ? (
                    <>
                      <video src={videoData} controls playsInline preload="metadata" className="map-kept-video" />
                      <label className="map-recorder-field" htmlFor="map-rec-note">
                        <span>What does this clip show?</span>
                        <input
                          id="map-rec-note"
                          type="text"
                          value={recNote}
                          onChange={(e) => setRecNote(e.target.value)}
                          placeholder="Kiln burn, spray check, seed lot…"
                          maxLength={140}
                        />
                      </label>
                      <label className="map-recorder-field" htmlFor="map-rec-consent">
                        <span>Consent</span>
                        <select
                          id="map-rec-consent"
                          value={recConsent}
                          onChange={(e) => setRecConsent(e.target.value as ConsentLevel)}
                        >
                          <option value="public">Public record</option>
                          <option value="community">Community-only</option>
                        </select>
                      </label>
                      <div className="map-recorder-actions">
                        <button type="button" className="btn btn-primary" onClick={saveQuickVideo}>
                          Save pin with video
                        </button>
                        <button type="button" className="bc-clear-btn" onClick={closeRecorder}>
                          Discard
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <button type="button" className="bc-photo-btn map-record-start" onClick={() => void startRecRecording()}>
                        <Video size={15} /> Record with this device
                      </button>
                      <p className="map-recorder-hint">
                        The pin is placed at your device location (or the nearest village pin). Up to 20 seconds; the
                        clip stays in this browser.
                      </p>
                    </>
                  )}
                  {videoError && (
                    <p className="bc-field-error" role="alert">
                      {videoError}
                    </p>
                  )}
                </div>
              )}

              <div className="map-legend">
                <button
                  type="button"
                  className={`obs-toggle ${showObs ? 'is-on' : ''}`}
                  onClick={() => setShowObs((s) => !s)}
                  aria-pressed={showObs}
                >
                  <span className="switch" aria-hidden="true" />
                  <span>iNaturalist observations</span>
                  <b>{observations.length}</b>
                </button>
                <div className={`legend-items ${showObs ? '' : 'is-dim'}`}>
                  {OBS_LEGEND.map((l) => (
                    <span key={l.label}>
                      <i style={{ background: l.color }} /> {l.label}
                    </span>
                  ))}
                </div>
                <p className="legend-note">Research grade · within 8 km of each pin (10 km for Chinnayapalem)</p>
                <div className="legend-community">
                  <span className="legend-community-mark" aria-hidden="true">
                    <i>+</i>
                  </span>
                  <span className="legend-community-label">
                    Community observations <b>{mappedCommunity.length}</b>
                  </span>
                  <button type="button" onClick={() => onAddObservation(active.id)}>
                    <Plus size={12} /> Add
                  </button>
                </div>
                <div className="legend-studies">
                  <span className="legend-studies-label">
                    Research studies <b>{RESEARCH_SITES.length}</b>
                  </span>
                  <span className="legend-studies-key">
                    <i className="is-ecology" /> Ecology
                  </span>
                  <span className="legend-studies-key">
                    <i className="is-culture" /> Culture
                  </span>
                  <button type="button" onClick={fitStudies}>
                    Fit
                  </button>
                </div>
                <button
                  type="button"
                  className={`obs-toggle example-toggle ${showExamples ? 'is-on' : ''}`}
                  onClick={() => setShowExamples((s) => !s)}
                  aria-pressed={showExamples}
                >
                  <span className="switch" aria-hidden="true" />
                  <span>Villager event examples</span>
                  <b>{EXAMPLE_EVENTS.length}</b>
                </button>
              </div>
            </div>

            <div className="transition-panel">
              <div className="transition-panel-head">
                <div>
                  <span className="transition-kicker">
                    <Repeat size={13} /> Transition walkthrough
                  </span>
                  <h3>{step.title}</h3>
                  <span className="transition-place">
                    <MapPin size={12} /> {step.place}
                  </span>
                </div>
                <span className="transition-count">
                  Step {String(stage + 1).padStart(2, '0')} / {String(TRANSITION_STEPS.length).padStart(2, '0')}
                </span>
              </div>
              <p className="transition-body">{step.body}</p>
              <div className="transition-signals">
                <div className="signal is-threat">
                  <span>Threat to regeneration</span>
                  <p>{step.threat}</p>
                </div>
                <div className="signal is-opportunity">
                  <span>Opportunity in the region</span>
                  <p>{step.opportunity}</p>
                </div>
              </div>
              <div className="research-signals">
                <div className="signal-col is-threat">
                  <span className="signal-col-label">Threats across the research</span>
                  <ul>
                    {RESEARCH_THREATS.map((t) => (
                      <li key={t.text}>
                        <p>{t.text}</p>
                        <small>{t.source}</small>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="signal-col is-opportunity">
                  <span className="signal-col-label">Opportunities across the research</span>
                  <ul>
                    {RESEARCH_OPPORTUNITIES.map((t) => (
                      <li key={t.text}>
                        <p>{t.text}</p>
                        <small>{t.source}</small>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="atlas-meta-strip">
              <div>
                <span>Pin accuracy</span>
                <strong>3 plus codes + 1 centroid</strong>
              </div>
              <div>
                <span>Observation layer</span>
                <strong>
                  {observations.length} iNaturalist · {mappedCommunity.length} community
                </strong>
              </div>
              <div>
                <span>On the ground</span>
                <strong>4 villages · 3 mandals</strong>
              </div>
            </div>

            <div className="pin-library">
              <div className="pin-library-head">
                <div>
                  <span className="pin-library-kicker">
                    <MapPin size={13} /> Pin library
                  </span>
                  <h3>Every pin a villager can drop.</h3>
                  <p>
                    Eight pin types, each with a working cbMRV model from elsewhere in the world. Tap a type to fly to
                    its example event on the map and open the gallery: what was marked, how it went, who verified it,
                    and what finance it unlocks.
                  </p>
                </div>
                <button type="button" className="pin-library-fit" onClick={fitStudies}>
                  Fit studies and villages
                </button>
              </div>
              <div className="pin-type-grid">
                {PIN_TYPES.map((t) => {
                  const Icon = PIN_TYPE_ICONS[t.id];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className="pin-type-card"
                      onClick={() => focusExample(t.id)}
                      aria-label={`Show a ${t.label} example event on the map`}
                    >
                      <span className="pin-type-badge" style={{ background: t.color }}>
                        <Icon size={13} /> {t.code}
                      </span>
                      <span className="pin-type-main">
                        <b>{t.label}</b>
                        <small>{t.blurb}</small>
                      </span>
                      <span className="pin-type-world">
                        <em>{t.worldExample}</em>
                        <small>{t.worldPlace}</small>
                      </span>
                      <span className="pin-type-unlock">
                        <Coins size={11} /> {t.unlock}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="finance-flow">
                <span className="finance-flow-label">From a pin to a payout</span>
                <div className="finance-steps">
                  {FINANCE_STEPS.map((s) => (
                    <div key={s.title} className="finance-step">
                      <b>{s.title}</b>
                      <p>{s.body}</p>
                    </div>
                  ))}
                </div>
                <p className="finance-note">
                  Credits and premiums are only claimed after verification and consent. The village owns the record; a
                  funder pays for the verified step, not for raw data taken out of the village.
                </p>
              </div>
            </div>

            <div className="social-panel">
              <div className="social-panel-head">
                <span className="pin-library-kicker">
                  <Users size={13} /> Ways people meet &amp; learn
                </span>
                <h3>Social interactions, with evidence on the map.</h3>
                <p>
                  Knowledge moves when people gather. Each interaction below ends with a pin: tap one to fly to its
                  evidence event and open the gallery.
                </p>
              </div>
              <ol className="social-flow" aria-label="How an interaction becomes evidence">
                {SOCIAL_FLOW.map((f, i) => (
                  <li key={f.title} className="social-flow-step">
                    <span className="social-flow-num">{i + 1}</span>
                    <b>{f.title}</b>
                    <p>{f.body}</p>
                    {i < SOCIAL_FLOW.length - 1 && <ChevronRight size={15} className="social-flow-arrow" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
              <div className="social-chips" role="group" aria-label="Social interaction types">
                {SOCIAL_INTERACTIONS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`social-chip ${i === socialIdx ? 'is-active' : ''}`}
                    aria-pressed={i === socialIdx}
                    onClick={() => setSocialIdx(i)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="social-detail">
                <div className="social-detail-main">
                  <h4>{SOCIAL_INTERACTIONS[socialIdx].label}</h4>
                  <p>
                    <b>Who gathers:</b> {SOCIAL_INTERACTIONS[socialIdx].who}
                  </p>
                  <p>
                    <b>What they exchange:</b> {SOCIAL_INTERACTIONS[socialIdx].exchange}
                  </p>
                  <p>
                    <b>What they do together:</b> {SOCIAL_INTERACTIONS[socialIdx].together}
                  </p>
                </div>
                <div className="social-detail-evidence">
                  <span>Evidence left on the map</span>
                  <p>{SOCIAL_INTERACTIONS[socialIdx].evidence}</p>
                  <div className="social-skills">
                    {SOCIAL_INTERACTIONS[socialIdx].skills.map((sk) => (
                      <span key={sk}>{sk}</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary social-show-btn"
                    onClick={() => focusExampleById(SOCIAL_INTERACTIONS[socialIdx].exampleId)}
                  >
                    <MapPin size={14} /> Show the evidence pin on the map
                  </button>
                </div>
              </div>
            </div>

            <div className="domains-panel">
              <div className="social-panel-head">
                <span className="pin-library-kicker">
                  <GraduationCap size={13} /> Ambassador domains
                </span>
                <h3>Different ambassadors, different crafts.</h3>
                <p>
                  One ambassador per village holds the whole record together. Specialist ambassadors go deeper in a
                  domain, build skills locally and show a body of work anyone can inspect. Tap a domain to see its
                  evidence pin.
                </p>
              </div>
              <div className="domain-grid">
                {AMBASSADOR_DOMAINS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className="domain-card"
                    onClick={() => focusExample(d.pinType)}
                    aria-label={`Show ${d.label} evidence on the map`}
                  >
                    <span className="domain-label">
                      {d.id === 'entomology' ? (
                        <Bug size={13} />
                      ) : d.id === 'water' ? (
                        <Droplets size={13} />
                      ) : d.id === 'ethnobotany' ? (
                        <Leaf size={13} />
                      ) : d.id === 'soil' ? (
                        <FlaskConical size={13} />
                      ) : d.id === 'seedpodu' ? (
                        <Sprout size={13} />
                      ) : d.id === 'oralhistory' ? (
                        <BookOpen size={13} />
                      ) : d.id === 'media' ? (
                        <Video size={13} />
                      ) : (
                        <Landmark size={13} />
                      )}
                      {d.label}
                    </span>
                    <small className="domain-mandate">{d.mandate}</small>
                    <span className="domain-row">
                      <em>Skills built locally</em>
                      <small>{d.skills.join(' · ')}</small>
                    </span>
                    <span className="domain-row">
                      <em>Evidence gathered</em>
                      <small>{d.evidence}</small>
                    </span>
                    <span className="domain-row is-work">
                      <em>Body of work</em>
                      <small>{d.portfolio}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className="atlas-side" aria-label="Village details">
            <div className="village-tabs">
              {villages.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`village-tab ${v.id === activeId ? 'is-active' : ''}`}
                  onClick={() => onSelect(v.id)}
                  aria-pressed={v.id === activeId}
                >
                  <span className="village-tab-num">{String(v.number).padStart(2, '0')}</span>
                  <span className="village-tab-main">
                    <strong>{v.name}</strong>
                    <small>
                      {v.precision === 'plus' ? `${v.plusCode} · plus code` : 'Indicative centroid'}
                    </small>
                  </span>
                </button>
              ))}
            </div>

            <div className="village-detail" key={active.id}>
              <div className="village-detail-head">
                <div>
                  <span className="village-region">{active.region}</span>
                  <h3>{active.name}</h3>
                  {active.altName && (
                    <p className="village-alt">
                      {active.altName} {active.telugu ? <span lang="te">· {active.telugu}</span> : null}
                    </p>
                  )}
                </div>
                <span className={`precision-badge ${active.precision}`}>
                  {active.precision === 'plus' ? 'Plus code · ~14 m' : 'Indicative'}
                </span>
              </div>

              <p className="village-note">{active.note}</p>

              <dl className="village-facts">
                <div>
                  <dt>Coordinates</dt>
                  <dd>{formatCoord(active.lat, active.lng)}</dd>
                </div>
                <div>
                  <dt>Plus code</dt>
                  <dd>{active.plusCode}</dd>
                </div>
                <div>
                  <dt>PIN code</dt>
                  <dd>{active.pincode}</dd>
                </div>
                <div>
                  <dt>Nearest pin</dt>
                  <dd>
                    {nearest.v.name} · {nearest.km.toFixed(1)} km
                  </dd>
                </div>
              </dl>

              <div className="village-census">
                <span>Census 2011</span>
                <p>{active.census}</p>
              </div>

              <div className="village-inat">
                <div>
                  <span>iNaturalist nearby</span>
                  <strong>
                    {inatV.researchCount} <small>research-grade</small>
                  </strong>
                  <p>
                    {inatV.species.length >= 12 ? '12+' : inatV.species.length} top species shown · {inatV.allCount} total
                    records of any grade within {inatV.radius} km
                  </p>
                </div>
                <div className="village-inat-ring" style={{ ['--n' as string]: Math.min(1, inatV.researchCount / 240) }}>
                  <span>{inatV.radius}<small>km</small></span>
                </div>
              </div>

              <p className="village-source">
                <MapPin size={13} /> {active.coordinateSource}
              </p>

              <div className="village-contrib">
                <div>
                  <span>Community dMRV observations</span>
                  <strong>
                    {community.filter((o) => o.villageId === active.id).length === 0
                      ? 'None yet at this pin'
                      : `${community.filter((o) => o.villageId === active.id && o.consent !== 'private').length} on the map${
                          community.filter((o) => o.villageId === active.id && o.consent === 'private').length > 0
                            ? ` · ${community.filter((o) => o.villageId === active.id && o.consent === 'private').length} kept off-map`
                            : ''
                        }`}
                  </strong>
                </div>
                <button type="button" className="village-contrib-btn" onClick={() => onAddObservation(active.id)}>
                  <Plus size={14} /> Add yours
                </button>
              </div>

              <button type="button" className="btn btn-primary village-walk-btn" onClick={() => onWalk(active.id)}>
                <Footprints size={17} /> Walk into {active.name.split(' · ')[0]}
                <ArrowUpRight size={16} />
              </button>
              <p className="village-walk-note">
                {villageScenes.find((s) => s.villageId === active.id)?.scenes.length ?? 5} zoomed-in scenes · proposed
                activities, sited with the village
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
