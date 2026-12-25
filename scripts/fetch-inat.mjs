import fs from 'node:fs/promises';
const villages = {
  thungamadugula: { name: 'Thungamadugula', lat: 17.5346875, lng: 82.0085625, radius: 8 },
  kothapalem: { name: 'Kothapalem (Kottampalem)', lat: 17.4453, lng: 82.0832, radius: 8 },
  chinnayapalem: { name: 'Chinnayapalem', lat: 17.4944375, lng: 82.1534375, radius: 10 },
  zaderu: { name: 'Chaparatipalem · Zaderu', lat: 17.4817625, lng: 81.9735781, radius: 8 },
};
const base = 'https://api.inaturalist.org/v1';
const headers = { 'User-Agent': 'living-knowledge-commons-prototype' };
async function get(path, params) {
  const u = new URL(base + path);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  for (let i = 0; i < 4; i++) {
    const r = await fetch(u, { headers });
    if (r.ok) return r.json();
    await new Promise(r => setTimeout(r, 1200));
  }
  throw new Error('failed ' + u);
}
const out = { fetchedAt: new Date().toISOString(), source: 'iNaturalist API v1', villages: {} };
for (const [key, v] of Object.entries(villages)) {
  const loc = { lat: v.lat, lng: v.lng, radius: v.radius };
  const [all, research, obs, species] = await Promise.all([
    get('/observations', { ...loc, per_page: 1 }),
    get('/observations', { ...loc, quality_grade: 'research', per_page: 1 }),
    get('/observations', { ...loc, quality_grade: 'research', per_page: 200, order_by: 'observed_on', order: 'desc' }),
    get('/observations/species_counts', { ...loc, quality_grade: 'research', per_page: 12, locale: 'en' }),
  ]);
  let allResults = [...obs.results];
  const pages = Math.ceil(research.total_results / 200);
  for (let page = 2; page <= Math.min(pages, 5); page++) {
    const more = await get('/observations', { ...loc, quality_grade: 'research', per_page: 200, page, order_by: 'observed_on', order: 'desc' });
    allResults.push(...more.results);
  }
  const records = allResults.map(o => ({
    id: o.id,
    observed_on: o.observed_on,
    taxon: o.taxon ? {
      name: o.taxon.name,
      common: o.taxon.preferred_common_name || null,
      iconic: o.taxon.iconic_taxon_id || null,
      photo: o.taxon.default_photo?.square_url || o.taxon.default_photo?.url || null,
      photoLicense: o.taxon.default_photo?.license_code || null,
      photoAttribution: o.taxon.default_photo?.attribution || null,
    } : null,
    place: o.place_guess,
    lat: o.geojson?.coordinates?.[1] ?? o.location?.split(',')[0],
    lng: o.geojson?.coordinates?.[0] ?? o.location?.split(',')[1],
    user: o.user?.login || null,
    uri: o.uri,
  })).filter(o => o.taxon && o.lat && o.lng);
  out.villages[key] = {
    ...v,
    allCount: all.total_results,
    researchCount: research.total_results,
    shown: records.length,
    species: species.results.map(s => ({
      name: s.taxon.name,
      common: s.taxon.preferred_common_name || null,
      count: s.count,
      iconic: s.taxon.iconic_taxon_id || null,
      photo: s.taxon.default_photo?.square_url || null,
    })),
    observations: records,
  };
  console.log(key, 'all', all.total_results, 'research', research.total_results, 'shown', records.length, 'species', species.total_results);
}
await fs.writeFile('src/data/inat.json', JSON.stringify(out, null, 2));
