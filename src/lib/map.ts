import L from 'leaflet';

export type BasemapKey = 'satellite' | 'terrain' | 'streets';

export const BASEMAPS: { key: BasemapKey; label: string }[] = [
  { key: 'satellite', label: 'Satellite' },
  { key: 'terrain', label: 'Terrain' },
  { key: 'streets', label: 'Streets' },
];

export function createBasemap(key: BasemapKey): L.TileLayer {
  if (key === 'terrain') {
    return L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      maxNativeZoom: 17,
      attribution: 'Map data © OpenStreetMap, SRTM · style © OpenTopoMap (CC-BY-SA)',
    });
  }
  if (key === 'streets') {
    return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    });
  }
  return L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    {
      maxZoom: 19,
      maxNativeZoom: 18,
      attribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
    },
  );
}

export function createLabelsLayer(): L.TileLayer {
  return L.tileLayer('https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    subdomains: 'abcd',
    opacity: 0.9,
    attribution: 'Labels © CARTO, © OpenStreetMap contributors',
  });
}

export const ICONIC_COLORS: Record<number, string> = {
  47158: '#e2a13d', // insects
  47126: '#8fb573', // plants
  3: '#66b3d0', // birds
  26036: '#d06a45', // reptiles
  20978: '#a38bda', // amphibians
  47119: '#c2a078', // arachnids
  1: '#b1b1a8', // myriapods
};

export const ICONIC_NAMES: Record<number, string> = {
  47158: 'Insect',
  47126: 'Plant',
  3: 'Bird',
  26036: 'Reptile',
  20978: 'Amphibian',
  47119: 'Arachnid',
  1: 'Centipede / millipede',
};

export function observationColor(iconic: number | null | undefined): string {
  return ICONIC_COLORS[iconic ?? 0] ?? '#b8c4b2';
}

export const OBS_LEGEND = [
  { color: '#e2a13d', label: 'Butterflies & other insects' },
  { color: '#8fb573', label: 'Plants' },
  { color: '#66b3d0', label: 'Birds' },
  { color: '#d06a45', label: 'Reptiles' },
  { color: '#a38bda', label: 'Other life' },
];

export function villageMarkerIcon(village: { number: number; name: string; labelPosition: 'top' | 'bottom' }, active: boolean): L.DivIcon {
  return L.divIcon({
    className: 'atlas-pin-wrap',
    html: `<div class="atlas-pin ${active ? 'is-active' : ''} label-${village.labelPosition}">
      <div class="atlas-pin-label">${village.name}</div>
      <div class="atlas-pin-dot"><span>${String(village.number).padStart(2, '0')}</span></div>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function communityMarkerIcon(consent: 'public' | 'community', code?: string, color?: string): L.DivIcon {
  const style = color ? ` style="background:${color};border-color:${color}"` : '';
  return L.divIcon({
    className: 'user-obs-wrap',
    html: `<div class="user-obs-pin consent-${consent}"${style}><span>${code ?? '+'}</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -15],
  });
}

export function exampleMarkerIcon(code: string, color: string): L.DivIcon {
  return L.divIcon({
    className: 'example-pin-wrap',
    html: `<div class="example-pin" style="background:${color}"><span>${code}</span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
}

export function studyMarkerIcon(kind: 'ecology' | 'culture'): L.DivIcon {
  return L.divIcon({
    className: 'study-pin-wrap',
    html: `<div class="study-pin study-${kind}"><span>${kind === 'ecology' ? 'E' : 'C'}</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
  });
}

export function stageMarkerIcon(num: number, active: boolean): L.DivIcon {
  return L.divIcon({
    className: 'stage-pin-wrap',
    html: `<div class="stage-pin ${active ? 'is-active' : ''}"><span>${String(num).padStart(2, '0')}</span></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -13],
  });
}

export function sceneMarkerIcon(number: number, title: string, active: boolean, iconSvg: string): L.DivIcon {
  return L.divIcon({
    className: 'scene-pin-wrap',
    html: `<div class="scene-pin ${active ? 'is-active' : ''}">
      <div class="scene-pin-badge">${iconSvg}<span class="scene-pin-num">${number}</span></div>
      <div class="scene-pin-label">${title}</div>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function formatCoord(lat: number, lng: number): string {
  return `${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`;
}
