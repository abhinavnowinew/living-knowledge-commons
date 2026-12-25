import { useMemo, useState } from 'react';
import { ArrowUpRight, Binoculars, BookOpen, Bug as Butterfly, ExternalLink, Leaf, MapPin, Quote } from 'lucide-react';
import { landscapeCards, sources, villages } from '../data/site';
import { breakdown, inat, uniqueCount, uniqueObservations, type InatKey } from '../lib/inat';
import { ICONIC_NAMES, observationColor } from '../lib/map';

const cardIcon: Record<string, typeof Leaf> = {
  larder: Leaf,
  podu: Leaf,
  seasons: Quote,
  governance: BookOpen,
  ecology: Binoculars,
  gaps: MapPin,
};

const iconLabel = (id: number) => ICONIC_NAMES[id] ?? 'Other life';

function shortCredit(attribution: string | null, license: string | null) {
  if (!attribution) return 'iNaturalist community record';
  let name = attribution.replace(/^\(c\)\s*/i, '');
  const uploadIdx = name.indexOf(', uploaded by');
  if (uploadIdx > -1) name = name.slice(0, uploadIdx);
  name = name.replace(/, some rights reserved.*$/i, '').replace(/\s*\(CC[^)]*\).*$/i, '');
  const lic = license ? license.toUpperCase() : '';
  return `© ${name.trim()}${lic ? ` · ${lic}` : ''}`;
}

export function Landscape() {
  const [activeKey, setActiveKey] = useState<InatKey>('zaderu');
  const activeV = inat.villages[activeKey];
  const activeVillage = villages.find((v) => v.inatKey === activeKey)!;
  const taxaCount = useMemo(() => new Set(activeV.observations.map((o) => o.taxon.name)).size, [activeV]);
  const recent = activeV.observations.slice(0, 6);
  const photoSpecies = activeV.species.filter((s) => s.localPhoto).slice(0, 5);
  const insects = breakdown.find(([id]) => id === 47158)?.[1] ?? 0;

  return (
    <section id="landscape" className="section landscape-section">
      <div className="container">
        <header className="section-head split reveal">
          <div>
            <p className="eyebrow">
              <Leaf size={14} /> The living landscape
            </p>
            <h2>
              A landscape that <em>already knows.</em>
            </h2>
          </div>
          <div className="section-lede">
            <p>
              Before a commons can be designed, it has to be described. These are the public records of the Eastern
              Ghats around the four pins: who lives here, what the forest gives, how the year turns and what the
              iNaturalist record still cannot see.
            </p>
            <p className="lede-small">
              A desk synthesis — to be corrected, deepened and renamed with the villages. No primary fieldwork was
              conducted for this page.
            </p>
          </div>
        </header>

        <div className="landscape-grid">
          {landscapeCards.map((card, i) => {
            const Icon = cardIcon[card.id] ?? Leaf;
            return (
              <article key={card.id} className={`land-card tone-${card.tone} card-${card.id} reveal`}>
                <div className="land-card-top">
                  <span className="land-card-kicker">
                    <Icon size={14} /> {card.kicker}
                  </span>
                  <span className="land-card-index">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3>{card.title}</h3>
                <p className="land-card-body">{card.body}</p>
                <div className="land-card-tags">
                  {card.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <p className="land-card-foot">{card.footnote}</p>
              </article>
            );
          })}
        </div>

        {/* iNaturalist field notes */}
        <div className="inat-block reveal" id="field-notes">
          <div className="inat-head">
            <div>
              <p className="eyebrow eyebrow-light">
                <Butterfly size={14} /> Field notes · iNaturalist
              </p>
              <h3>
                What the open record <em>already sees.</em>
              </h3>
            </div>
            <div className="inat-head-copy">
              <p>
                iNaturalist is thin here, and uneven. Around Zaderu, {inat.villages.zaderu.researchCount}{' '}
                research-grade observations describe {new Set(inat.villages.zaderu.observations.map((o) => o.taxon.name)).size}{' '}
                taxa. Around Chinnayapalem there are {inat.villages.chinnayapalem.researchCount} records and 33 taxa
                within 10 km. Across the {uniqueCount} unique records on this page,{' '}
                <strong>{insects} are insects — almost all butterflies.</strong>{' '}
                The commons needs a protocol for what is missing.
              </p>
            </div>
          </div>

          <div className="inat-tabs" role="tablist" aria-label="Choose a village for iNaturalist field notes">
            {villages.map((v) => (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={activeKey === v.inatKey}
                className={`inat-tab ${activeKey === v.inatKey ? 'is-active' : ''}`}
                onClick={() => setActiveKey(v.inatKey)}
              >
                <span>{v.id === 'zaderu' ? 'Zaderu' : v.name.split(' · ')[0]}</span>
                <b>{inat.villages[v.inatKey].researchCount}</b>
              </button>
            ))}
          </div>

          <div className="inat-panel" key={activeKey}>
            <div className="inat-main">
              <div className="inat-stats">
                <div>
                  <strong>{activeV.researchCount}</strong>
                  <span>research-grade records</span>
                </div>
                <div>
                  <strong>{taxaCount}</strong>
                  <span>taxa recorded</span>
                </div>
                <div>
                  <strong>{activeV.allCount}</strong>
                  <span>records of any grade</span>
                </div>
                <div>
                  <strong>{activeV.radius} km</strong>
                  <span>search radius around pin</span>
                </div>
              </div>

              <div className="inat-subhead">
                <h4>Most-recorded species</h4>
                <span>{activeVillage.plusCode} · retrieved 23 Dec 2026</span>
              </div>
              <div className="inat-species">
                {photoSpecies.map((s, i) => (
                  <figure key={s.name} className="species-card">
                    <div className="species-photo">
                      {s.localPhoto ? (
                        <img
                          src={s.localPhoto}
                          alt={s.common || s.name}
                          loading="lazy"
                          title={s.attribution ?? undefined}
                        />
                      ) : (
                        <div className="species-photo-fallback">
                          <Butterfly size={24} />
                        </div>
                      )}
                      <span className="species-rank">#{i + 1}</span>
                    </div>
                    <figcaption>
                      <strong>{s.common || s.name}</strong>
                      <em>{s.name}</em>
                      <span className="species-count">{s.count} records</span>
                      <small title={s.attribution ?? undefined}>{shortCredit(s.attribution, s.license)}</small>
                    </figcaption>
                  </figure>
                ))}
              </div>

              <div className="inat-recent">
                <div className="inat-subhead">
                  <h4>Latest research-grade records</h4>
                  <a href={`https://www.inaturalist.org/observations?lat=${activeV.lat}&lng=${activeV.lng}&radius=${activeV.radius}&quality_grade=research`} target="_blank" rel="noreferrer">
                    Open on iNaturalist <ArrowUpRight size={13} />
                  </a>
                </div>
                <ul>
                  {recent.map((o) => (
                    <li key={o.id}>
                      <a href={o.uri} target="_blank" rel="noreferrer">
                        <span className="recent-dot" style={{ background: observationColor(o.taxon.iconic) }} />
                        <span className="recent-date">{o.observed_on}</span>
                        <span className="recent-name">
                          <strong>{o.taxon.common || o.taxon.name}</strong>
                          <em>{o.taxon.name}</em>
                        </span>
                        <span className="recent-place">{o.place || 'Location obscured'}</span>
                        <span className="recent-user">{o.user ? `@${o.user}` : ''}</span>
                        <ExternalLink size={13} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <aside className="inat-aside">
              <span className="inat-aside-kicker">What the record is missing</span>
              <h4>A butterfly-shaped blind spot.</h4>
              <div className="breakdown">
                {breakdown.map(([id, count]) => (
                  <div key={id} className="breakdown-row">
                    <span className="breakdown-label">
                      <i style={{ background: observationColor(id) }} /> {iconLabel(id)}
                    </span>
                    <span className="breakdown-bar">
                      <i style={{ width: `${Math.max(4, (count / uniqueCount) * 100)}%`, background: observationColor(id) }} />
                    </span>
                    <b>{count}</b>
                  </div>
                ))}
              </div>
              <p>
                One observer, one taxon and a few memorable afternoons can make a landscape look like a butterfly
                list. Fish, grasses, soil fauna, fungi, bats and cultivated diversity are almost invisible. That is why
                WP2 pairs iNaturalist with a steward-led protocol, and why WP4 keeps local names and use-knowledge
                alongside the scientific record.
              </p>
              <p className="inat-aside-foot">
                {uniqueCount} unique research-grade records deduplicated across the four searches. A record inside two
                radii is counted once here.
              </p>
            </aside>
          </div>

          <p className="inat-fineprint">
            Source: iNaturalist API v1, retrieved 23 December 2026. Research-grade observations within 8 km of each pin
            (10 km for Chinnayapalem). Photo credits and licences are shown on each image; full attribution is in the
            image title. Only Creative Commons-licensed photos are shown. Recent list: {uniqueObservations().length} deduplicated records across the page.
          </p>
        </div>

        {/* sources */}
        <div className="sources-block reveal">
          <div className="sources-head">
            <p className="eyebrow">
              <BookOpen size={14} /> Sources & method
            </p>
            <h3>What this atlas stands on.</h3>
            <p>
              Public data, papers and open records. Where a source is contested, dated or incomplete, that is noted.
              Census figures are from 2011 — the latest complete count — and the district was reconstituted on 31
              December 2025.
            </p>
          </div>
          <ol className="sources-list">
            {sources.map((s, i) => (
              <li key={s.label}>
                <span className="source-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <a href={s.href} target="_blank" rel="noreferrer">
                    {s.label} <ArrowUpRight size={13} />
                  </a>
                  <p>{s.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
