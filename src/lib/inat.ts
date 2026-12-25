import raw from '../data/inat.json';

export interface InatSpecies {
  name: string;
  common: string | null;
  count: number;
  iconic: number | null;
  photo: string | null;
  medium: string | null;
  license: string | null;
  attribution: string | null;
  localPhoto?: string;
}

export interface InatObservation {
  id: number;
  observed_on: string;
  taxon: {
    name: string;
    common: string | null;
    iconic: number | null;
    photo: string | null;
    photoLicense: string | null;
    photoAttribution: string | null;
  };
  place: string;
  lat: number;
  lng: number;
  user: string | null;
  uri: string;
}

export interface InatVillage {
  name: string;
  lat: number;
  lng: number;
  radius: number;
  allCount: number;
  researchCount: number;
  shown: number;
  species: InatSpecies[];
  observations: InatObservation[];
}

interface InatData {
  fetchedAt: string;
  source: string;
  villages: Record<'thungamadugula' | 'kothapalem' | 'chinnayapalem' | 'zaderu', InatVillage>;
}

export const inat = raw as unknown as InatData;
export type InatKey = keyof typeof inat.villages;

export function uniqueObservations() {
  const map = new Map<number, InatObservation>();
  Object.values(inat.villages).forEach((v) => v.observations.forEach((o) => map.set(o.id, o)));
  return [...map.values()];
}

export function iconicBreakdown(observations: InatObservation[]) {
  const counts = new Map<number, number>();
  observations.forEach((o) => {
    const k = o.taxon.iconic ?? 0;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export const uniqueCount = uniqueObservations().length;
export const breakdown = iconicBreakdown(uniqueObservations());
