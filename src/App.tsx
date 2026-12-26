import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, BookOpen, Compass, Leaf, MapPin, Sparkles, Sprout } from 'lucide-react';
import { Atlas } from './components/Atlas';
import { Walkthrough } from './components/Walkthrough';
import { Landscape } from './components/Landscape';
import { RegenerationDashboard } from './components/RegenerationDashboard';
import { Ledger } from './components/Ledger';
import { Biochar, type ComposerSeed } from './components/Biochar';
import { TopoBackdrop } from './components/Decor';
import { useObservations, todayISO, type CommunityObservation } from './lib/observations';
import { applyLanguage, isApplyingLanguage, LANG_LABELS, type Lang } from './lib/i18n';
import type { ConsentLevel } from './data/biochar';
import type { RecordType } from './data/biochar';
import {
  ALL_PIECES,
  DEFAULT_BALLPARK,
  ballparkSelection,
  computeBudget,
  formatLakh,
  fullSelection,
  modelVillage,
  modules,
  villages,
} from './data/site';
import { useReveal } from './lib/hooks';

const MODEL_VILLAGE_ICONS = [Leaf, BookOpen, Sprout];

const NAV = [
  { href: '#atlas', label: 'Atlas' },
  { href: '#ledger', label: 'Budget' },
  { href: '#regen-dashboard', label: 'Regen dashboard' },
  { href: '#walkthrough', label: 'Walkthrough' },
  { href: '#landscape', label: 'Landscape' },
  { href: '#journeys', label: 'cbMRV proof' },
  { href: '#biochar', label: 'Biochar dMRV' },
];

function scrollToId(id: string, offset = 64) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

export default function App() {
  const [activeVillage, setActiveVillage] = useState('zaderu');
  const [ballpark, setBallpark] = useState(DEFAULT_BALLPARK);
  const [selected, setSelected] = useState<string[]>(() => ballparkSelection(DEFAULT_BALLPARK));
  const { observations, addObservation, removeObservation, storageError, clearStorageError } = useObservations();
  const [focusObs, setFocusObs] = useState<{ id: string; nonce: number } | null>(null);
  const [composerSeed, setComposerSeed] = useState<ComposerSeed | null>(null);
  const seedNonce = useRef(0);
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem('lkc-lang');
      return saved === 'te' || saved === 'od' ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  useReveal([]);

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      window.setTimeout(() => scrollToId(hash), 350);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('lkc-lang', lang);
    } catch {
      /* storage unavailable */
    }
    applyLanguage(lang);
    if (lang === 'en') return;
    let timer: number | undefined;
    const observer = new MutationObserver(() => {
      if (isApplyingLanguage()) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => applyLanguage(lang), 120);
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [lang]);

  const toggle = useCallback((id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const applyBallpark = useCallback((value: number) => {
    setBallpark(value);
    setSelected(ballparkSelection(value));
  }, []);

  const resetBallpark = useCallback(() => {
    setBallpark(DEFAULT_BALLPARK);
    setSelected(ballparkSelection(DEFAULT_BALLPARK));
  }, []);

  const startWalk = useCallback((id: string) => {
    setActiveVillage(id);
    window.setTimeout(() => scrollToId('walkthrough'), 30);
  }, []);

  const goToAtlas = (id: string) => {
    setActiveVillage(id);
    scrollToId('atlas');
  };

  const openComposer = useCallback((seed?: { villageId?: string; wpId?: string; recordType?: RecordType }) => {
    setComposerSeed({ ...seed, nonce: ++seedNonce.current });
    window.setTimeout(() => scrollToId('add-observation', 82), 40);
  }, []);

  const showOnAtlas = useCallback((obs: CommunityObservation) => {
    setActiveVillage(obs.villageId);
    setFocusObs({ id: obs.id, nonce: ++seedNonce.current });
    window.setTimeout(() => scrollToId('atlas-map', 82), 40);
  }, []);

  const handleQuickVideo = useCallback(
    (input: {
      villageId: string;
      video: string;
      note: string;
      consent: ConsentLevel;
      lat?: number;
      lng?: number;
    }) => {
      const obs = addObservation({
        villageId: input.villageId,
        wpId: 'wp2',
        recordType: 'Evidence',
        knowledgeForm: 'Practical',
        capitalStocks: ['Natural', 'Human'],
        consent: input.consent,
        contributor: 'Map video record',
        role: 'Recorded on the map',
        observedOn: todayISO(),
        note: input.note.trim() || 'Video evidence recorded from the map camera button.',
        video: input.video,
        pinType: 'evidence',
        outcome: 'Short videoclip attached at the recorded location.',
        lat: input.lat,
        lng: input.lng,
      });
      if (obs) {
        setActiveVillage(input.villageId);
        setFocusObs({ id: obs.id, nonce: ++seedNonce.current });
      }
      return obs;
    },
    [addObservation],
  );

  const defaultBudget = computeBudget(ballparkSelection(DEFAULT_BALLPARK));
  const defaultTotal = defaultBudget.total;
  const fullTotal = computeBudget(fullSelection()).total;

  return (
    <div className="site">
      <a href="#atlas" className="skip-link">
        Skip to the atlas
      </a>

      <header className="site-header">
        <div className="site-header-inner">
          <a href="#top" className="brand" aria-label="Living Knowledge Commons — back to top">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="14.5" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
                <path d="M16 25V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M16 15C12.5 15 10 12.3 10 8.5C13.8 8.5 16 11.2 16 15Z" fill="currentColor" />
                <path d="M16 18.5C19.5 18.5 22 15.8 22 11.8C18.2 11.8 16 14.7 16 18.5Z" fill="currentColor" opacity="0.75" />
              </svg>
            </span>
            <span className="brand-text">
              <strong>Living Knowledge Commons</strong>
              <small>Raddis Regenerative Hub · Model village proposal</small>
            </span>
          </a>
          <nav className="site-nav" aria-label="Sections">
            {NAV.map((n) => (
              <a key={n.href} href={n.href}>
                {n.label}
              </a>
            ))}
          </nav>
          <div className="lang-toggle" role="group" aria-label="Language / భాష / ଭାଷା">
            {(Object.keys(LANG_LABELS) as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                className={`lang-btn ${lang === l ? 'is-active' : ''}`}
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
              >
                {LANG_LABELS[l]}
              </button>
            ))}
          </div>
          <a href="#ledger" className="header-cta">
            Costing calculator <ArrowUpRight size={14} />
          </a>
        </div>
      </header>

      <main id="top">
        {/* ATLAS FIRST — the site opens on the map */}
        <Atlas
          activeId={activeVillage}
          onSelect={setActiveVillage}
          onWalk={startWalk}
          observations={observations}
          focusObs={focusObs}
          onAddObservation={(villageId) => openComposer({ villageId })}
          onQuickVideo={handleQuickVideo}
        />

        {/* COSTING CALCULATOR SECOND */}
        <Ledger
          selected={selected}
          ballpark={ballpark}
          onToggle={toggle}
          onBallpark={applyBallpark}
          onReset={resetBallpark}
        />

        {/* APPROACH / MANIFESTO */}
        <section id="approach" className="bridge section">
          <div className="container">
            <div className="bridge-grid">
              <div className="bridge-lead reveal">
                <p className="eyebrow">
                  <Sparkles size={14} /> Programme approach
                </p>
                <h2>
                  Villages co-create the commons, <em>from the first map to the budget.</em>
                </h2>
              </div>
              <div className="bridge-copy reveal">
                <p>
                  The starting point is the village institution: the Gram Sabha, Gram Panchayat, self-help groups,
                  farmers and knowledge stewards. The costing above is an adaptable proposal calculator: it spans ₹4 L
                  to the full set, with ₹8 L shown by default. The programme is built from seven work packages, each
                  with a costed set of deliverables and a clear pathway from listening to handover.
                </p>
                <p>
                  Slide below ₹8 L to see a leaner mix, or above it to add more. The default view is{' '}
                  <strong>{formatLakh(defaultTotal, 2)}</strong> across {defaultBudget.count} deliverables, including
                  one full-time Model Village Ambassador in each village; the full set of {ALL_PIECES.length}{' '}
                  deliverables is <strong>{formatLakh(fullTotal, 2)}</strong>. Every choice stays open for review with
                  the villages and the Foundation.
                </p>
              </div>
            </div>

            <div className="model-village reveal">
              <div className="model-village-head">
                <div>
                  <p className="eyebrow">
                    <Leaf size={14} /> {modelVillage.eyebrow}
                  </p>
                  <h3>{modelVillage.title}</h3>
                </div>
                <p className="model-village-intro">{modelVillage.intro}</p>
              </div>
              <div className="model-village-grid">
                {modelVillage.cards.map((card, i) => {
                  const Icon = MODEL_VILLAGE_ICONS[i] ?? Leaf;
                  return (
                    <article key={card.id} className={`model-village-card mv-${card.id}`}>
                      <span className="model-village-kicker">
                        <Icon size={14} /> {card.kicker}
                      </span>
                      <h4>{card.title}</h4>
                      <p>{card.body}</p>
                      <div className="model-village-tags">
                        {card.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
              <p className="model-village-note">{modelVillage.note}</p>
            </div>

            <div className="bridge-stats reveal">
              <div>
                <strong>04</strong>
                <span>model village hubs, one landscape</span>
                <small>Thungamadugula · Kothapalem · Chinnayapalem · Zaderu</small>
              </div>
              <div>
                <strong>07</strong>
                <span>work packages, each with a delivery pathway</span>
                <small>Each package follows the work it needs.</small>
              </div>
              <div>
                <strong>{ALL_PIECES.length}</strong>
                <span>costed deliverables</span>
                <small>Every rupee built from quantity × an open unit rate.</small>
              </div>
              <div>
                <strong>04</strong>
                <span>months, one learning loop (Dec 2026 – Mar 2027)</span>
                <small>Listen, co-design, prototype, pilot, review and hand over.</small>
              </div>
            </div>

            <div className="bridge-modules reveal">
              {modules.map((m) => (
                <a key={m.id} href={`#${m.id}`} className="bridge-module">
                  <span className="bridge-module-num">{String(m.number).padStart(2, '0')}</span>
                  <span className="bridge-module-name">{m.short}</span>
                  <small>{m.title}</small>
                  <ArrowUpRight size={15} />
                </a>
              ))}
            </div>
          </div>
        </section>

        <Walkthrough villageId={activeVillage} onVillageChange={setActiveVillage} />

        <Landscape />

        <RegenerationDashboard />

        <Biochar
          observations={observations}
          addObservation={addObservation}
          removeObservation={removeObservation}
          storageError={storageError}
          clearStorageError={clearStorageError}
          seed={composerSeed}
          onShowOnAtlas={showOnAtlas}
        />

        {/* CLOSING */}
        <section className="closing section">
          <TopoBackdrop variant="soft" />
          <div className="container closing-inner reveal">
            <p className="eyebrow eyebrow-light">
              <MapPin size={14} /> What happens next
            </p>
            <h2>
              The first map starts a conversation. <em>The budget is what we agree to do next.</em>
            </h2>
            <p className="closing-lede">
              This page is a living proposal, not a final plan. Pin locations come from the sources shown; proposed
              activities are illustrative and will be sited with each village; costs are indicative planning
              estimates for discussion, not quotations. The next step is a joint field visit and a first
              walking-and-mapping day in one village, followed by a budget review with village institutions and the
              Foundation.
            </p>
            <div className="closing-actions">
              <a href="#atlas" className="btn btn-sun">
                <Compass size={17} /> Return to the atlas
              </a>
              <a href="#ledger" className="btn btn-ghost-light">
                Reopen the proposal calculator <ArrowDown size={16} />
              </a>
            </div>
            <div className="closing-pins">
              {villages.map((v) => (
                <button key={v.id} type="button" onClick={() => goToAtlas(v.id)}>
                  <MapPin size={13} />
                  <span>{v.name}</span>
                  <small>
                    {v.region} · {v.pincode}
                  </small>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="14.5" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
                <path d="M16 25V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M16 15C12.5 15 10 12.3 10 8.5C13.8 8.5 16 11.2 16 15Z" fill="currentColor" />
                <path d="M16 18.5C19.5 18.5 22 15.8 22 11.8C18.2 11.8 16 14.7 16 18.5Z" fill="currentColor" opacity="0.75" />
              </svg>
            </span>
            <div>
              <strong>Living Knowledge Commons</strong>
              <p>
                A model-village design proposal for Raddis Regenerative Hub · Thungamadugula, Kothapalem,
                Chinnayapalem and Chaparatipalem · Zaderu.
              </p>
            </div>
          </div>
          <div className="footer-meta">
            <p>
              Pins: 3 decoded plus codes + 1 indicative Census centroid. Scenes: illustrative siting to be agreed with
              each village. Culture notes: regional synthesis, to be confirmed locally. No primary fieldwork was
              conducted for this page.
            </p>
            <p className="footer-fine">
              Basemaps © Esri, Maxar, Earthstar Geographics · © OpenStreetMap contributors · © OpenTopoMap (CC-BY-SA) ·
              Labels © CARTO. iNaturalist observations © their observers, licences as credited. Indicative estimates
              in INR, 2026; not a quotation.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
