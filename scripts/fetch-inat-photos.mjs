import fs from 'node:fs/promises';
import path from 'node:path';
const data = JSON.parse(await fs.readFile('src/data/inat.json', 'utf8'));
const headers = { 'User-Agent': 'living-knowledge-commons-prototype' };
const target = 'public/inat';
await fs.rm(target, { recursive: true, force: true });
await fs.mkdir(target, { recursive: true });
for (const [key, v] of Object.entries(data.villages)) {
  // Keep top 12 species, but only CC-licensed photos are downloaded and displayed.
  for (const s of v.species) {
    delete s.localPhoto;
    if (!s.license) s.medium = null;
  }
  let i = 0;
  for (const s of v.species) {
    if (!s.medium || !s.license || i >= 6) continue;
    const ext = s.medium.split('.').pop().split('?')[0] || 'jpg';
    const file = `${key}-${i}.${ext}`;
    try {
      const r = await fetch(s.medium, { headers });
      if (!r.ok) throw new Error('img ' + r.status);
      await fs.writeFile(path.join(target, file), Buffer.from(await r.arrayBuffer()));
      s.localPhoto = `/inat/${file}`;
      i++;
    } catch (e) { console.error('skip', key, s.name, e.message); }
  }
  console.log(key, v.species.filter(s => s.localPhoto).map(s => `${s.common || s.name} (${s.license})`).join(' | '));
}
await fs.writeFile('src/data/inat.json', JSON.stringify(data, null, 2));
