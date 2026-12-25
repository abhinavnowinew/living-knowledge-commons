import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CAPITAL_STOCKS,
  CONSENT_LEVELS,
  KNOWLEDGE_FORMS,
  RECORD_TYPES,
  consentMeta,
  type ConsentLevel,
  type KnowledgeForm,
  type RecordType,
} from '../data/biochar';
import { modules, villages } from '../data/site';

export interface CommunityObservation {
  id: string;
  createdAt: string;
  observedOn: string;
  villageId: string;
  wpId: string;
  recordType: RecordType;
  knowledgeForm: KnowledgeForm;
  capitalStocks: string[];
  consent: ConsentLevel;
  contributor: string;
  role: string;
  note: string;
  photo?: string;
  video?: string;
  pinType?: string;
  outcome?: string;
  verifiedBy?: string;
  lat?: number;
  lng?: number;
}

export type ObservationInput = Omit<CommunityObservation, 'id' | 'createdAt' | 'contributor'> & {
  contributor?: string;
};

export const OBS_STORAGE_KEY = 'lkc-dmrv-observations-v1';

const VILLAGE_IDS = new Set(villages.map((v) => v.id));
const WP_IDS = new Set(modules.map((m) => m.id));
const RECORD_SET = new Set<string>(RECORD_TYPES);
const FORM_SET = new Set<string>(KNOWLEDGE_FORMS);
const CONSENT_SET = new Set<string>(CONSENT_LEVELS.map((c) => c.id));
const CAPITAL_SET = new Set<string>(CAPITAL_STOCKS.map((c) => c.name));

const isString = (v: unknown): v is string => typeof v === 'string';

function sanitise(raw: unknown): CommunityObservation | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!isString(r.id) || !isString(r.note) || !r.note.trim()) return null;
  if (!isString(r.villageId) || !VILLAGE_IDS.has(r.villageId)) return null;
  if (!isString(r.wpId) || !WP_IDS.has(r.wpId)) return null;
  if (!isString(r.recordType) || !RECORD_SET.has(r.recordType)) return null;
  if (!isString(r.knowledgeForm) || !FORM_SET.has(r.knowledgeForm)) return null;
  if (!isString(r.consent) || !CONSENT_SET.has(r.consent)) return null;
  const caps = Array.isArray(r.capitalStocks)
    ? r.capitalStocks.filter((c): c is string => isString(c) && CAPITAL_SET.has(c))
    : [];
  return {
    id: r.id,
    createdAt: isString(r.createdAt) ? r.createdAt : new Date().toISOString(),
    observedOn: isString(r.observedOn) ? r.observedOn : new Date().toISOString().slice(0, 10),
    villageId: r.villageId,
    wpId: r.wpId,
    recordType: r.recordType as RecordType,
    knowledgeForm: r.knowledgeForm as KnowledgeForm,
    capitalStocks: caps,
    consent: r.consent as ConsentLevel,
    contributor: isString(r.contributor) && r.contributor.trim() ? r.contributor.trim() : 'Anonymous',
    role: isString(r.role) ? r.role.trim() : '',
    note: r.note.trim(),
    photo: isString(r.photo) && r.photo.startsWith('data:image/') ? r.photo : undefined,
    video:
      isString(r.video) && r.video.startsWith('data:video/') && r.video.length < 4_000_000
        ? r.video
        : undefined,
    pinType: isString(r.pinType) && /^[a-z-]{2,20}$/.test(r.pinType) ? r.pinType : undefined,
    outcome: isString(r.outcome) && r.outcome.trim() ? r.outcome.trim().slice(0, 500) : undefined,
    verifiedBy:
      isString(r.verifiedBy) && r.verifiedBy.trim() ? r.verifiedBy.trim().slice(0, 160) : undefined,
    lat:
      typeof r.lat === 'number' && Number.isFinite(r.lat) && r.lat >= -90 && r.lat <= 90
        ? r.lat
        : undefined,
    lng:
      typeof r.lng === 'number' && Number.isFinite(r.lng) && r.lng >= -180 && r.lng <= 180
        ? r.lng
        : undefined,
  };
}

function loadObservations(): CommunityObservation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OBS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitise).filter((o): o is CommunityObservation => o !== null);
  } catch {
    return [];
  }
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `obs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function todayISO(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function useObservations() {
  const [observations, setObservations] = useState<CommunityObservation[]>(() => loadObservations());
  const [storageError, setStorageError] = useState<string | null>(null);
  const ref = useRef(observations);
  ref.current = observations;

  const commit = useCallback((next: CommunityObservation[]): boolean => {
    try {
      window.localStorage.setItem(OBS_STORAGE_KEY, JSON.stringify(next));
      setStorageError(null);
      return true;
    } catch {
      setStorageError(
        'Browser storage is full or unavailable. Export a backup, remove a record or photo, then try again.',
      );
      return false;
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== OBS_STORAGE_KEY) return;
      const next = loadObservations();
      ref.current = next;
      setObservations(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addObservation = useCallback(
    (input: ObservationInput): CommunityObservation | null => {
      const obs: CommunityObservation = {
        ...input,
        id: makeId(),
        createdAt: new Date().toISOString(),
        contributor: (input.contributor ?? '').trim() || 'Anonymous',
        role: input.role.trim(),
        note: input.note.trim(),
        outcome: input.outcome?.trim() ? input.outcome.trim() : undefined,
        verifiedBy: input.verifiedBy?.trim() ? input.verifiedBy.trim() : undefined,
        capitalStocks: [...new Set(input.capitalStocks)],
      };
      const next = [obs, ...ref.current];
      if (!commit(next)) return null;
      ref.current = next;
      setObservations(next);
      return obs;
    },
    [commit],
  );

  const removeObservation = useCallback(
    (id: string): boolean => {
      const next = ref.current.filter((o) => o.id !== id);
      if (!commit(next)) return false;
      ref.current = next;
      setObservations(next);
      return true;
    },
    [commit],
  );

  return { observations, addObservation, removeObservation, storageError, clearStorageError: () => setStorageError(null) };
}

/* ---------- export helpers ---------- */

function csvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export function observationsToCsv(observations: CommunityObservation[]): string {
  const rows: string[] = [
    [
      'ID',
      'Added',
      'Observed on',
      'Village',
      'Work package',
      'Record type',
      'Knowledge form',
      'Capital stocks',
      'Consent',
      'Contributor',
      'Role',
      'Observation',
      'Photo attached in browser',
      'Video attached in browser',
      'Pin type',
      'How it went',
      'Verified by',
    ]
      .map(csvCell)
      .join(','),
  ];
  for (const o of observations) {
    const v = villages.find((x) => x.id === o.villageId);
    const m = modules.find((x) => x.id === o.wpId);
    rows.push(
      [
        o.id,
        o.createdAt,
        o.observedOn,
        v?.name ?? o.villageId,
        m ? `WP${m.number} ${m.title}` : o.wpId,
        o.recordType,
        o.knowledgeForm,
        o.capitalStocks.join('; '),
        consentMeta(o.consent).label,
        o.contributor,
        o.role,
        o.note,
        o.photo ? 'yes' : 'no',
        o.video ? 'yes' : 'no',
        o.pinType ?? '',
        o.outcome ?? '',
        o.verifiedBy ?? '',
      ]
        .map(csvCell)
        .join(','),
    );
  }
  return rows.join('\n');
}

export function downloadText(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ---------- optional photo capture (client-side, compressed) ---------- */

export async function fileToCompressedDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('That image is larger than 10 MB. Please choose a smaller one.');

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load that image.'));
    image.src = dataUrl;
  });

  const maxDim = 900;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.fillStyle = '#f3eee3';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.72);
}

/* ---------- short evidence video (recorded on device or uploaded) ---------- */

export async function blobToVideoDataUrl(blob: Blob): Promise<string> {
  if (!blob.type.startsWith('video/')) throw new Error('That clip is not a video file.');
  if (blob.size > 2_500_000) {
    throw new Error('That clip is long for this browser prototype. Record 20 seconds or less, or trim it first.');
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that video clip.'));
    reader.readAsDataURL(blob);
  });
}

export function pickVideoMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  const options = ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4'];
  return options.find((o) => MediaRecorder.isTypeSupported(o));
}
