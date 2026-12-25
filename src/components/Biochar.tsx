import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Award,
  Camera,
  Check,
  ChevronRight,
  Download,
  FileJson,
  FileText,
  FlaskConical,
  Headphones,
  ImagePlus,
  Info,
  Leaf,
  MapPin,
  Network,
  NotebookPen,
  Plus,
  QrCode,
  Repeat,
  Scale,
  ShieldCheck,
  Signpost,
  Smartphone,
  Sprout,
  Square,
  Store,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  ACCESS_CHANNELS,
  BIOCHAR_POWERS,
  CAPITAL_STOCKS,
  CONSENT_LEVELS,
  DMRV_MODULES,
  KNOWLEDGE_FORMS,
  LEARNING_LOOP,
  PEDAGOGY,
  RECORD_TYPES,
  STRATEGIC_SHIFT,
  WP_JOURNEYS,
  consentMeta,
  type ConsentLevel,
  type DmrvModule,
  type KnowledgeForm,
  type RecordType,
} from '../data/biochar';
import {
  ENVELOPES,
  TIER_LABEL,
  formatINR,
  moduleCost,
  modules,
  pieceCost,
  villages,
} from '../data/site';
import { PracticeJourneys } from './PracticeJourneys';
import { PIN_TYPES, pinTypeById, type PinTypeId } from '../data/events';
import {
  blobToVideoDataUrl,
  downloadText,
  fileToCompressedDataUrl,
  observationsToCsv,
  pickVideoMimeType,
  todayISO,
  type CommunityObservation,
  type ObservationInput,
} from '../lib/observations';

export interface ComposerSeed {
  villageId?: string;
  wpId?: string;
  recordType?: RecordType;
  nonce: number;
}

interface BiocharProps {
  observations: CommunityObservation[];
  addObservation: (input: ObservationInput) => CommunityObservation | null;
  removeObservation: (id: string) => boolean;
  storageError: string | null;
  clearStorageError: () => void;
  seed: ComposerSeed | null;
  onShowOnAtlas: (obs: CommunityObservation) => void;
}

const DMRV_ICONS: Record<DmrvModule['icon'], typeof FlaskConical> = {
  flask: FlaskConical,
  award: Award,
  notebook: NotebookPen,
  signpost: Signpost,
  scale: Scale,
};

const POWER_ICONS: Record<string, typeof Leaf> = {
  biomass: Sprout,
  shield: ShieldCheck,
  evidence: FileText,
  adoption: Users,
};

const ACCESS_ICONS: Record<string, typeof Leaf> = {
  store: Store,
  qr: QrCode,
  headphones: Headphones,
  smartphone: Smartphone,
};

const villageName = (id: string) => villages.find((v) => v.id === id)?.name ?? id;
const wpMeta = (id: string) => modules.find((m) => m.id === id);

function shortVillage(id: string) {
  const v = villages.find((x) => x.id === id);
  if (!v) return id;
  return v.id === 'zaderu' ? 'Zaderu' : v.name.split(' · ')[0];
}

function formatObsDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function Biochar({
  observations,
  addObservation,
  removeObservation,
  storageError,
  clearStorageError,
  seed,
  onShowOnAtlas,
}: BiocharProps) {
  const [activeWpId, setActiveWpId] = useState('wp2');

  /* composer state */
  const [villageId, setVillageId] = useState('zaderu');
  const [wpId, setWpId] = useState('wp2');
  const [recordType, setRecordType] = useState<RecordType>('Experiment');
  const [knowledgeForm, setKnowledgeForm] = useState<KnowledgeForm>('Experiential');
  const [capitalStocks, setCapitalStocks] = useState<string[]>([]);
  const [consent, setConsent] = useState<ConsentLevel>('public');
  const [contributor, setContributor] = useState('');
  const [role, setRole] = useState('');
  const [observedOn, setObservedOn] = useState(() => todayISO());
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [pinType, setPinType] = useState<PinTypeId>('trial');
  const [outcome, setOutcome] = useState('');
  const [verifiedBy, setVerifiedBy] = useState('');
  const [mediaTab, setMediaTab] = useState<'photo' | 'video'>('photo');
  const [video, setVideo] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<CommunityObservation | null>(null);

  /* list filters */
  const [listVillage, setListVillage] = useState('all');
  const [listWp, setListWp] = useState('all');

  const noteRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoFileRef = useRef<HTMLInputElement>(null);
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recTimerRef = useRef<number | null>(null);

  const journeyPrompt = WP_JOURNEYS[wpId]?.prompt ?? 'What did you observe?';

  /* apply seeds from the atlas / hero */
  useEffect(() => {
    if (!seed) return;
    if (seed.villageId) setVillageId(seed.villageId);
    if (seed.wpId) {
      setWpId(seed.wpId);
      const j = WP_JOURNEYS[seed.wpId];
      if (j) setRecordType(j.suggestedRecord);
    }
    if (seed.recordType) {
      setRecordType(seed.recordType);
      const derived = PIN_TYPES.find((p) => p.recordType === seed.recordType);
      if (derived) setPinType(derived.id);
    }
    setSuccess(null);
    setFormError(null);
    setPhotoError(null);
    const t = window.setTimeout(() => noteRef.current?.focus({ preventScroll: true }), 500);
    return () => window.clearTimeout(t);
  }, [seed]);

  const scrollToComposer = () => {
    const el = document.getElementById('add-observation');
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 82;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    window.setTimeout(() => noteRef.current?.focus({ preventScroll: true }), 720);
  };

  const startObservation = (nextWpId: string, nextRecord?: RecordType, nextVillageId?: string) => {
    setWpId(nextWpId);
    const rt = nextRecord ?? WP_JOURNEYS[nextWpId]?.suggestedRecord ?? recordType;
    setRecordType(rt);
    const derived = PIN_TYPES.find((p) => p.recordType === rt);
    if (derived) setPinType(derived.id);
    if (nextVillageId) setVillageId(nextVillageId);
    setSuccess(null);
    setFormError(null);
    window.setTimeout(scrollToComposer, 30);
  };

  const activeWp = useMemo(() => modules.find((m) => m.id === activeWpId) ?? modules[0], [activeWpId]);
  const activeJourney = WP_JOURNEYS[activeWp.id];
  const activeDmrv = DMRV_MODULES.filter((m) => m.wps.includes(activeWp.id));
  const activeCost = useMemo(() => moduleCost(activeWp), [activeWp]);

  const filtered = useMemo(
    () =>
      observations.filter(
        (o) => (listVillage === 'all' || o.villageId === listVillage) && (listWp === 'all' || o.wpId === listWp),
      ),
    [observations, listVillage, listWp],
  );

  const toggleCapital = (name: string) => {
    setCapitalStocks((prev) => (prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]));
  };

  const onPhotoChange = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);
    setPhotoBusy(true);
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      setPhoto(dataUrl);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not process that image.');
      setPhoto(null);
      if (fileRef.current) fileRef.current.value = '';
    } finally {
      setPhotoBusy(false);
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoError(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const choosePinType = (id: PinTypeId) => {
    setPinType(id);
    const t = pinTypeById(id);
    if (t) setRecordType(t.recordType);
  };

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    setRecording(false);
  };

  useEffect(() => () => stopTracks(), []);

  useEffect(() => {
    if (recording && liveVideoRef.current && streamRef.current) {
      liveVideoRef.current.srcObject = streamRef.current;
    }
  }, [recording]);

  const discardVideo = () => {
    stopTracks();
    setVideo(null);
    setVideoError(null);
    setRecSec(0);
    if (videoFileRef.current) videoFileRef.current.value = '';
  };

  const finishRecording = async () => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      stopTracks();
      return;
    }
    recorder.onstop = async () => {
      stopTracks();
      recorderRef.current = null;
      try {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' });
        chunksRef.current = [];
        const dataUrl = await blobToVideoDataUrl(blob);
        setVideo(dataUrl);
        setVideoError(null);
      } catch (err) {
        setVideoError(err instanceof Error ? err.message : 'Could not save that recording.');
        setVideo(null);
      }
    };
    recorder.stop();
  };

  const startRecording = async () => {
    setVideoError(null);
    setVideo(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVideoError('Live recording is not available in this browser. Use “Upload video” instead.');
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: true,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;
      if (liveVideoRef.current) liveVideoRef.current.srcObject = stream;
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
            window.setTimeout(() => void finishRecording(), 50);
            return 20;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      stopTracks();
      setVideoError('The camera could not be opened. Allow camera access, or use “Upload video”.');
    }
  };

  const onVideoFile = async (file: File | undefined) => {
    if (!file) return;
    setVideoError(null);
    try {
      const dataUrl = await blobToVideoDataUrl(file);
      setVideo(dataUrl);
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Could not process that video.');
      setVideo(null);
      if (videoFileRef.current) videoFileRef.current.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearStorageError();
    const trimmed = note.trim();
    if (trimmed.length < 6) {
      setFormError('Please describe what you observed — a few words at least.');
      noteRef.current?.focus();
      return;
    }
    if (photoBusy) {
      setFormError('Hold on — the photo is still being prepared.');
      return;
    }
    if (recording) {
      setFormError('Stop the recording first, then add the observation.');
      return;
    }
    const created = addObservation({
      villageId,
      wpId,
      recordType,
      knowledgeForm,
      capitalStocks,
      consent,
      contributor,
      role,
      observedOn: observedOn || todayISO(),
      note: trimmed,
      photo: photo ?? undefined,
      video: video ?? undefined,
      pinType,
      outcome: outcome.trim() ? outcome.trim() : undefined,
      verifiedBy: verifiedBy.trim() ? verifiedBy.trim() : undefined,
    });
    if (!created) return;
    setSuccess(created);
    setListVillage('all');
    setListWp('all');
    setNote('');
    setOutcome('');
    setVerifiedBy('');
    setCapitalStocks([]);
    removePhoto();
    discardVideo();
  };

  const exportCsv = () => {
    if (!observations.length) return;
    downloadText(
      'living-knowledge-commons-observations.csv',
      '\ufeff' + observationsToCsv(observations),
      'text/csv;charset=utf-8;',
    );
  };

  const exportJson = () => {
    if (!observations.length) return;
    downloadText(
      'living-knowledge-commons-observations.json',
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          note: 'Prototype observations saved in one browser. Not verified field records and not submitted to Raddis or the villages.',
          observations,
        },
        null,
        2,
      ),
      'application/json',
    );
  };

  const handleDelete = (o: CommunityObservation) => {
    if (!window.confirm('Remove this observation from this browser? This cannot be undone.')) return;
    clearStorageError();
    removeObservation(o.id);
    if (success?.id === o.id) setSuccess(null);
  };

  return (
    <section id="biochar" className="section biochar-section">
      <div className="container">
        {/* HEADER */}
        <header className="section-head split reveal">
          <div>
            <p className="eyebrow">
              <Sprout size={14} /> Democratising biochar
            </p>
            <h2>
              A modular dMRV <em>knowledge platform.</em>
            </h2>
          </div>
          <div className="section-lede">
            <p>
              Connecting community-led biochar trials, village governance and verifiable carbon regeneration across the
              model villages — through decentralised Monitoring, Reporting and Verification (dMRV) owned by the
              community.
            </p>
            <p className="lede-small">
              Five dMRV modules, seven work packages, one shared evidence record. Local Model Village Ambassadors —
              one full-time ambassador per village — document the practice journeys with dated photos, logs and proof.
              The proposal calculator above stays editable; this section adds the biochar layer and a working cbMRV
              (community-based dMRV) prototype for adding observations.
            </p>
            <div className="coord-strip">
              <span>04 hub villages</span>
              <span>05 dMRV modules</span>
              <span>07 work packages</span>
              <span>10 record types</span>
            </div>
          </div>
        </header>

        {/* cbMRV practice journeys — real-photo example walkthrough */}
        <PracticeJourneys onAddProof={startObservation} />

        {/* STRATEGIC SHIFT */}
        <div className="bc-block reveal">
          <div className="bc-block-head">
            <div>
              <p className="eyebrow">
                <Network size={14} /> Strategic shift
              </p>
              <h3>
                Start with local gaps, <em>not tech.</em>
              </h3>
            </div>
            <p>
              The platform begins with what farmers already see in their fields and biomass piles. Technology only
              helps once a gap is named, a trial is designed and the community decides who owns the record.
            </p>
          </div>

          <div className="bc-shift" role="table" aria-label="Traditional model compared with dMRV knowledge in action">
            <div className="bc-shift-head" role="row">
              <span role="columnheader">Traditional model</span>
              <span aria-hidden="true" />
              <span role="columnheader" className="bc-shift-new-head">
                dMRV knowledge in action
              </span>
            </div>
            {STRATEGIC_SHIFT.map((row) => (
              <div className="bc-shift-row" role="row" key={row.oldLabel}>
                <div className="bc-shift-cell is-old" role="cell">
                  <strong>{row.oldLabel}</strong>
                  <span>{row.oldText}</span>
                </div>
                <span className="bc-shift-arrow" aria-hidden="true">
                  <ArrowRight size={18} />
                </span>
                <div className="bc-shift-cell is-new" role="cell">
                  <strong>{row.newLabel}</strong>
                  <span>{row.newText}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* LEARNING NETWORK */}
        <div className="bc-block reveal">
          <div className="bc-network">
            <div className="bc-network-copy">
              <p className="eyebrow eyebrow-light">
                <Network size={14} /> ASR district bioregional landscape
              </p>
              <h3>
                Four networked <em>innovation nodes.</em>
              </h3>
              <p>
                Model Villages serve as open learning hubs for surrounding hamlets, connected with other research and
                demonstration sites through a Learning Network in a hub-and-spoke design.
              </p>
              <p className="bc-network-note">
                Every hub keeps its own consent rules. Hamlets join a trial through the nearest hub — not through a
                distant programme office.
              </p>
            </div>
            <div className="bc-network-diagram" aria-label="Learning network: four model village hubs connected to surrounding hamlets and research sites">
              <div className="bc-net-core">
                <span>LEARNING NETWORK</span>
                <strong>Hub &amp; spoke</strong>
              </div>
              <div className="bc-net-rail" aria-hidden="true" />
              <div className="bc-net-hubs">
                {villages.map((v) => {
                  const count = observations.filter((o) => o.villageId === v.id).length;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      className="bc-net-hub"
                      onClick={() => startObservation(wpId, undefined, v.id)}
                      title={`Add an observation from ${v.name}`}
                    >
                      <span className="bc-net-hub-num">{String(v.number).padStart(2, '0')}</span>
                      <strong>{shortVillage(v.id)}</strong>
                      <small>Model Village Hub</small>
                      <span className="bc-net-hub-foot">
                        {count > 0 ? `${count} ${count === 1 ? 'record' : 'records'}` : 'Add a record'}
                        <Plus size={12} />
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="bc-net-spokes">
                <span>
                  <i /> Surrounding hamlets
                </span>
                <span>
                  <i /> Research &amp; demonstration sites
                </span>
                <span>
                  <i /> Market pop-ups &amp; travelling kits
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FIVE CONNECTED MODULES */}
        <div className="bc-block reveal">
          <div className="bc-block-head">
            <div>
              <p className="eyebrow">
                <FlaskConical size={14} /> System architecture
              </p>
              <h3>
                Five connected modules. <em>How people take part.</em>
              </h3>
            </div>
            <p>
              The five dMRV modules are how farmers, stewards and institutions participate. They run through the seven
              work packages that design and cost the work. Pick a module to add an observation of that kind.
            </p>
          </div>

          <div className="bc-module-grid">
            {DMRV_MODULES.map((m) => {
              const Icon = DMRV_ICONS[m.icon];
              return (
                <article key={m.id} className="bc-module-card">
                  <div className="bc-module-top">
                    <span className="bc-module-num">{String(m.num).padStart(2, '0')}</span>
                    <span className="bc-module-icon" aria-hidden="true">
                      <Icon size={19} />
                    </span>
                  </div>
                  <h4>{m.name}</h4>
                  <p>{m.blurb}</p>
                  <div className="bc-module-wps">
                    {m.wps.map((w) => {
                      const meta = wpMeta(w);
                      return (
                        <button
                          key={w}
                          type="button"
                          className="bc-wp-chip"
                          onClick={() => {
                            setActiveWpId(w);
                            const el = document.getElementById('wp-explorer');
                            if (el) {
                              const top = el.getBoundingClientRect().top + window.scrollY - 82;
                              window.scrollTo({ top, behavior: 'smooth' });
                            }
                          }}
                          title={`See WP${meta?.number} design breakdown and user journey`}
                        >
                          WP{meta?.number} · {meta?.short}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    className="bc-module-cta"
                    onClick={() => startObservation(m.primaryWp, m.suggestedRecord)}
                  >
                    <Plus size={14} /> {m.cta}
                  </button>
                </article>
              );
            })}
          </div>
          <p className="bc-mapping-note">
            <Info size={14} /> Mapping: Experimentation → WP2 + WP7 · Incentives → WP3 · Documentation → WP1 + WP4 ·
            Physical &amp; digital access → WP5 · Governance → WP6.
          </p>
        </div>

        {/* HOW THIS POWERS BIOCHAR */}
        <div className="bc-block reveal">
          <div className="bc-powers">
            <div className="bc-powers-head">
              <p className="eyebrow eyebrow-light">
                <Leaf size={14} /> Proposal integration
              </p>
              <h3>
                How this powers <em>biochar.</em>
              </h3>
              <p>
                Turns isolated biochar pilots into a trusted, verifiable community practice.
              </p>
            </div>
            <div className="bc-powers-grid">
              {BIOCHAR_POWERS.map((p) => {
                const Icon = POWER_ICONS[p.icon] ?? Leaf;
                return (
                  <article key={p.title} className="bc-power-card">
                    <span className="bc-power-icon" aria-hidden="true">
                      <Icon size={19} />
                    </span>
                    <h4>{p.title}</h4>
                    <p>{p.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        {/* PEDAGOGY + LEARNING LOOP */}
        <div className="bc-block bc-two-col reveal">
          <div className="bc-pedagogy">
            <p className="eyebrow">
              <Users size={14} /> Pedagogy
            </p>
            <h3>
              How adults learn and <em>integrate habits.</em>
            </h3>
            <ol className="bc-pedagogy-list">
              {PEDAGOGY.map((p, i) => (
                <li key={p.title}>
                  <span className="bc-step-num">{i + 1}</span>
                  <div>
                    <strong>{p.title}</strong>
                    <p>{p.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="bc-action-loop" aria-label="Dynamic knowledge ecosystem: action to knowledge bodies to behaviour, looping back">
              <div className="bc-action-nodes">
                <span>Action</span>
                <ArrowRight size={15} aria-hidden="true" />
                <span>Knowledge bodies</span>
                <ArrowRight size={15} aria-hidden="true" />
                <span>Behaviour</span>
                <Repeat size={15} aria-hidden="true" className="bc-action-repeat" />
              </div>
              <p>
                Dynamic knowledge ecosystem. The Knowledge Commons tracks relationships, actions and value flows across
                the loop.
              </p>
            </div>
          </div>

          <div className="bc-learning">
            <p className="eyebrow">
              <Repeat size={14} /> Continuous workflow
            </p>
            <h3>
              The community <em>learning loop.</em>
            </h3>
            <ol className="bc-loop-grid">
              {LEARNING_LOOP.map((l, i) => (
                <li key={l.step}>
                  <div className="bc-loop-top">
                    <span className="bc-loop-num">{String(i + 1).padStart(2, '0')}</span>
                    <strong>{l.step}</strong>
                  </div>
                  <p>{l.body}</p>
                  <small>{l.wps.join(' · ')}</small>
                </li>
              ))}
            </ol>
            <p className="bc-loop-note">
              <ShieldCheck size={14} /> Governance wraps the whole loop: consent can be changed or withdrawn at any
              stage, and the record follows.
            </p>
          </div>
        </div>

        {/* ACCESS CHANNELS */}
        <div className="bc-block reveal">
          <div className="bc-access">
            <div className="bc-access-head">
              <p className="eyebrow">
                <Store size={14} /> Physical &amp; digital access
              </p>
              <h3>
                Reaching beyond <em>Model Villages.</em>
              </h3>
            </div>
            <div className="bc-access-grid">
              {ACCESS_CHANNELS.map((a) => {
                const Icon = ACCESS_ICONS[a.icon] ?? Store;
                return (
                  <article key={a.title} className="bc-access-card">
                    <span className="bc-access-icon" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <div>
                      <strong>{a.title}</strong>
                      <p>{a.body}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        {/* DATA ENVIRONMENT */}
        <div className="bc-block reveal">
          <div className="bc-data">
            <div className="bc-data-head">
              <div>
                <p className="eyebrow eyebrow-light">
                  <ShieldCheck size={14} /> Multipurpose data environment
                </p>
                <h3>
                  Built for verifiable <em>dMRV.</em>
                </h3>
              </div>
              <p>
                Every observation can carry its record type, knowledge form, capital stocks and consent setting. The
                same schema can later feed audit trails, eco-credit claims and village learning notes.
              </p>
            </div>

            <div className="bc-data-grid">
              <div className="bc-data-group">
                <div className="bc-data-title">
                  <strong>10</strong>
                  <span>Record types</span>
                </div>
                <div className="bc-chips">
                  {RECORD_TYPES.map((r) => (
                    <span key={r}>{r}</span>
                  ))}
                </div>
              </div>
              <div className="bc-data-group">
                <div className="bc-data-title">
                  <strong>7</strong>
                  <span>Knowledge forms</span>
                </div>
                <div className="bc-chips">
                  {KNOWLEDGE_FORMS.map((k) => (
                    <span key={k}>{k}</span>
                  ))}
                </div>
              </div>
              <div className="bc-data-group">
                <div className="bc-data-title">
                  <strong>8</strong>
                  <span>Capital stocks</span>
                </div>
                <div className="bc-chips">
                  {CAPITAL_STOCKS.map((c) => (
                    <span key={c.name}>{c.name}</span>
                  ))}
                </div>
              </div>
              <div className="bc-data-group bc-data-consent">
                <div className="bc-data-title">
                  <ShieldCheck size={18} />
                  <span>Revocable consent</span>
                </div>
                <p>Communities control privacy, attribution and sharing permissions.</p>
                <div className="bc-chips">
                  {CONSENT_LEVELS.map((c) => (
                    <span key={c.id}>{c.label}</span>
                  ))}
                </div>
              </div>
            </div>
            <p className="bc-data-foot">
              Capital stocks: the brief names natural, social, cultural, physical, financial, institutional and
              inspiration; human capital is included as the eighth tag. Revocable consent is tested in the composer
              below: “Do not map” records never appear on the atlas.
            </p>
          </div>
        </div>

        {/* COMPOSER */}
        <div id="add-observation" className="bc-composer reveal">
          <div className="bc-composer-head">
            <div>
              <p className="eyebrow eyebrow-light">
                <Camera size={14} /> Add to the record
              </p>
              <h3>
                Add your observation. <em>Pin it to the atlas.</em>
              </h3>
              <p>
                Pick the village and work package it belongs to, describe what you saw, and choose how it may be
                shared. Your record appears in the list and — unless it is “do not map” — on the atlas in this browser.
              </p>
            </div>
            <div className="bc-composer-badge">
              <span>cbMRV prototype</span>
              <strong>Saved in this browser</strong>
              <small>No server yet · nothing is sent to Raddis or the villages</small>
            </div>
          </div>

          <div className="bc-composer-grid">
            <form className="bc-form" onSubmit={handleSubmit} noValidate>
              <div className="bc-form-row">
                <label className="bc-field" htmlFor="obs-village">
                  <span>Village / hub</span>
                  <select
                    id="obs-village"
                    value={villageId}
                    onChange={(e) => setVillageId(e.target.value)}
                  >
                    {villages.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="bc-field" htmlFor="obs-wp">
                  <span>Work package / module</span>
                  <select id="obs-wp" value={wpId} onChange={(e) => setWpId(e.target.value)}>
                    {modules.map((m) => (
                      <option key={m.id} value={m.id}>
                        WP{m.number} · {m.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="bc-form-row">
                <label className="bc-field" htmlFor="obs-record">
                  <span>Record type</span>
                  <select
                    id="obs-record"
                    value={recordType}
                    onChange={(e) => setRecordType(e.target.value as RecordType)}
                  >
                    {RECORD_TYPES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="bc-field" htmlFor="obs-knowledge">
                  <span>Knowledge form</span>
                  <select
                    id="obs-knowledge"
                    value={knowledgeForm}
                    onChange={(e) => setKnowledgeForm(e.target.value as KnowledgeForm)}
                  >
                    {KNOWLEDGE_FORMS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <fieldset className="bc-fieldset">
                <legend>
                  Pin type <small>what kind of event is this? · sets the record type</small>
                </legend>
                <div className="bc-pintype-grid" role="group" aria-label="Pin type">
                  {PIN_TYPES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`bc-pintype-chip ${pinType === t.id ? 'is-on' : ''}`}
                      aria-pressed={pinType === t.id}
                      onClick={() => choosePinType(t.id)}
                      title={`${t.label} · ${t.recordType} · ${t.unlock}`}
                    >
                      <span className="bc-pintype-badge" style={{ background: t.color }}>
                        {t.code}
                      </span>
                      {t.label}
                    </button>
                  ))}
                </div>
                <p className="bc-pintype-hint">
                  {pinTypeById(pinType)?.label} pins carry: {pinTypeById(pinType)?.unlock}
                </p>
              </fieldset>

              <fieldset className="bc-fieldset">
                <legend>
                  Capital stocks <small>optional · select all that apply</small>
                </legend>
                <div className="bc-capital-grid">
                  {CAPITAL_STOCKS.map((c) => {
                    const on = capitalStocks.includes(c.name);
                    return (
                      <button
                        key={c.name}
                        type="button"
                        className={`bc-capital-chip ${on ? 'is-on' : ''}`}
                        aria-pressed={on}
                        onClick={() => toggleCapital(c.name)}
                        title={c.hint}
                      >
                        {on && <Check size={12} />}
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="bc-fieldset">
                <legend>
                  Consent <small>revocable · choose what may be shared</small>
                </legend>
                <div className="bc-consent-grid">
                  {CONSENT_LEVELS.map((c) => (
                    <label key={c.id} className={`bc-consent-option ${consent === c.id ? 'is-on' : ''}`}>
                      <input
                        type="radio"
                        name="obs-consent"
                        value={c.id}
                        checked={consent === c.id}
                        onChange={() => setConsent(c.id)}
                      />
                      <span>
                        <strong>{c.label}</strong>
                        <small>{c.description}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="bc-form-row">
                <label className="bc-field" htmlFor="obs-name">
                  <span>
                    Your name <small>optional</small>
                  </span>
                  <input
                    id="obs-name"
                    type="text"
                    value={contributor}
                    onChange={(e) => setContributor(e.target.value)}
                    placeholder="Anonymous"
                    maxLength={60}
                    autoComplete="name"
                  />
                </label>
                <label className="bc-field" htmlFor="obs-role">
                  <span>
                    Your role <small>optional</small>
                  </span>
                  <input
                    id="obs-role"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Farmer, steward, facilitator, visitor…"
                    maxLength={60}
                  />
                </label>
              </div>

              <div className="bc-form-row">
                <label className="bc-field" htmlFor="obs-date">
                  <span>Date observed</span>
                  <input
                    id="obs-date"
                    type="date"
                    value={observedOn}
                    max={todayISO()}
                    onChange={(e) => setObservedOn(e.target.value)}
                  />
                </label>
                <div className="bc-field">
                  <span>
                    Evidence media <small>optional · photo or a short video recorded on this device</small>
                  </span>
                  <div className="bc-media-tabs" role="group" aria-label="Evidence media type">
                    <button
                      type="button"
                      className={`bc-media-tab ${mediaTab === 'photo' ? 'is-on' : ''}`}
                      aria-pressed={mediaTab === 'photo'}
                      onClick={() => setMediaTab('photo')}
                    >
                      <Camera size={13} /> Photo
                    </button>
                    <button
                      type="button"
                      className={`bc-media-tab ${mediaTab === 'video' ? 'is-on' : ''}`}
                      aria-pressed={mediaTab === 'video'}
                      onClick={() => setMediaTab('video')}
                    >
                      <Video size={13} /> Video evidence
                    </button>
                  </div>
                  {mediaTab === 'photo' ? (
                    <div className="bc-photo-row">
                      <label className={`bc-photo-btn ${photoBusy ? 'is-busy' : ''}`} htmlFor="obs-photo">
                        <ImagePlus size={15} /> {photoBusy ? 'Preparing…' : photo ? 'Replace photo' : 'Attach photo'}
                      </label>
                      <input
                        ref={fileRef}
                        id="obs-photo"
                        className="bc-file-input"
                        type="file"
                        accept="image/*"
                        disabled={photoBusy}
                        onChange={(e) => {
                          void onPhotoChange(e.target.files?.[0]);
                        }}
                      />
                      {photo && (
                        <div className="bc-photo-preview">
                          <img src={photo} alt="Preview of the attached field photo" />
                          <button type="button" onClick={removePhoto} aria-label="Remove attached photo">
                            <X size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bc-video-panel">
                      {recording ? (
                        <>
                          <video ref={liveVideoRef} className="bc-video-live" autoPlay muted playsInline />
                          <div className="bc-video-live-row">
                            <span className="bc-rec-dot" aria-hidden="true" />
                            <span className="bc-rec-time">{recSec}s / 20s</span>
                            <button
                              type="button"
                              className="bc-photo-btn obs-record-stop"
                              onClick={() => void finishRecording()}
                            >
                              <Square size={13} /> Stop recording
                            </button>
                          </div>
                        </>
                      ) : video ? (
                        <div className="bc-video-kept">
                          <video src={video} controls playsInline preload="metadata" />
                          <button type="button" className="bc-clear-btn" onClick={discardVideo}>
                            <X size={13} /> Remove video
                          </button>
                        </div>
                      ) : (
                        <div className="bc-video-actions">
                          <button type="button" className="bc-photo-btn obs-record-start" onClick={() => void startRecording()}>
                            <Video size={15} /> Record with this device
                          </button>
                          <label className="bc-photo-btn" htmlFor="obs-video">
                            <ImagePlus size={15} /> Upload video
                          </label>
                          <input
                            ref={videoFileRef}
                            id="obs-video"
                            className="bc-file-input"
                            type="file"
                            accept="video/*"
                            capture="environment"
                            onChange={(e) => {
                              void onVideoFile(e.target.files?.[0]);
                            }}
                          />
                        </div>
                      )}
                      <p className="bc-video-hint">
                        Up to 20 seconds. The clip is compressed in this browser and saved with the pin; nothing is
                        uploaded.
                      </p>
                    </div>
                  )}
                  {photoError && mediaTab === 'photo' && (
                    <p className="bc-field-error" role="alert">
                      {photoError}
                    </p>
                  )}
                  {videoError && (
                    <p className="bc-field-error" role="alert">
                      {videoError}
                    </p>
                  )}
                </div>
              </div>

              <label className="bc-field" htmlFor="obs-note">
                <span>
                  Observation <small>required · max 700 characters</small>
                </span>
                <textarea
                  ref={noteRef}
                  id="obs-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={journeyPrompt}
                  rows={4}
                  maxLength={700}
                  aria-describedby="obs-note-hint"
                />
                <small id="obs-note-hint" className="bc-note-hint">
                  Suggested for {wpMeta(wpId)?.short ?? wpId}: record type “{WP_JOURNEYS[wpId]?.suggestedRecord}”.
                  <span>{note.length}/700</span>
                </small>
              </label>

              <div className="bc-form-row">
                <label className="bc-field" htmlFor="obs-outcome">
                  <span>
                    How did it go? <small>optional · result, what changed, problem fixed</small>
                  </span>
                  <textarea
                    id="obs-outcome"
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    placeholder="e.g. Char weighed 12 kg; treated strip stayed moist two days longer than the check row."
                    rows={3}
                    maxLength={500}
                  />
                </label>
                <label className="bc-field" htmlFor="obs-verified">
                  <span>
                    Verified by <small>optional</small>
                  </span>
                  <input
                    id="obs-verified"
                    type="text"
                    value={verifiedBy}
                    onChange={(e) => setVerifiedBy(e.target.value)}
                    placeholder="Peer steward, ambassador, field day…"
                    maxLength={80}
                  />
                </label>
              </div>

              {formError && (
                <p className="bc-form-error" role="alert">
                  {formError}
                </p>
              )}
              {storageError && (
                <p className="bc-form-error" role="alert">
                  {storageError}
                </p>
              )}

              <div className="bc-form-actions">
                <button type="submit" className="btn btn-primary obs-submit" disabled={photoBusy}>
                  <Plus size={17} /> Add observation to the atlas
                </button>
                <button
                  type="button"
                  className="bc-clear-btn"
                  onClick={() => {
                    setNote('');
                    setOutcome('');
                    setVerifiedBy('');
                    setCapitalStocks([]);
                    setFormError(null);
                    removePhoto();
                    discardVideo();
                  }}
                >
                  Clear note
                </button>
              </div>

              {success && (
                <div className="obs-success" role="status">
                  <div>
                    <strong>Added to the record.</strong>
                    <p>
                      {success.consent === 'private'
                        ? 'Saved in this browser. Because consent is “Do not map”, it is kept off the atlas.'
                        : 'Saved in this browser and pinned on the atlas near the village.'}
                    </p>
                  </div>
                  <div className="obs-success-actions">
                    {success.consent !== 'private' && (
                      <button type="button" className="btn btn-primary" onClick={() => onShowOnAtlas(success)}>
                        <MapPin size={15} /> Show on atlas
                      </button>
                    )}
                    <button
                      type="button"
                      className="bc-clear-btn"
                      onClick={() => {
                        setSuccess(null);
                        noteRef.current?.focus();
                      }}
                    >
                      Add another
                    </button>
                  </div>
                </div>
              )}

              <p className="bc-form-foot">
                <Info size={13} /> Prototype storage only: observations are saved in this browser (localStorage) and
                are not transmitted to Raddis, the villages or any server. In the pilot, WP4 and WP7 connect this form
                to the village-controlled repository, consent rules and verification workflow.
              </p>
            </form>

            {/* LIST */}
            <aside className="bc-obs-side" aria-label="Community observations saved in this browser">
              <div className="bc-obs-head">
                <div>
                  <span className="bc-obs-kicker">Community observations</span>
                  <h4>
                    {observations.length} {observations.length === 1 ? 'record' : 'records'} in this browser
                  </h4>
                </div>
                <div className="bc-obs-export">
                  <button type="button" onClick={exportCsv} disabled={!observations.length} title="Export observations as CSV">
                    <Download size={13} /> CSV
                  </button>
                  <button type="button" onClick={exportJson} disabled={!observations.length} title="Export observations as JSON backup (includes photos)">
                    <FileJson size={13} /> JSON
                  </button>
                </div>
              </div>

              {observations.length > 0 && (
                <div className="bc-obs-filters">
                  <label>
                    <span>Village</span>
                    <select value={listVillage} onChange={(e) => setListVillage(e.target.value)}>
                      <option value="all">All villages</option>
                      {villages.map((v) => (
                        <option key={v.id} value={v.id}>
                          {shortVillage(v.id)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Work package</span>
                    <select value={listWp} onChange={(e) => setListWp(e.target.value)}>
                      <option value="all">All packages</option>
                      {modules.map((m) => (
                        <option key={m.id} value={m.id}>
                          WP{m.number} · {m.short}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {observations.length === 0 ? (
                <div className="bc-obs-empty">
                  <span className="bc-obs-empty-icon" aria-hidden="true">
                    <Camera size={22} />
                  </span>
                  <strong>No observations yet.</strong>
                  <p>
                    Add the first one. Try a biomass gap in WP1, a biochar trial note in WP2, or a consent question in
                    WP6. Records stay in this browser until the platform is connected.
                  </p>
                  <div className="bc-obs-quick">
                    <button type="button" onClick={() => startObservation('wp1', 'Gap')}>
                      Try a gap · WP1
                    </button>
                    <button type="button" onClick={() => startObservation('wp2', 'Experiment')}>
                      Try a trial · WP2
                    </button>
                  </div>
                </div>
              ) : filtered.length === 0 ? (
                <div className="bc-obs-empty is-compact">
                  <strong>No records match these filters.</strong>
                  <button
                    type="button"
                    className="bc-clear-btn"
                    onClick={() => {
                      setListVillage('all');
                      setListWp('all');
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <ul className="bc-obs-list">
                  {filtered.map((o) => {
                    const m = wpMeta(o.wpId);
                    const c = consentMeta(o.consent);
                    return (
                      <li key={o.id} className={`obs-card consent-${o.consent}`}>
                        <div className="obs-card-top">
                          <div className="obs-card-tags">
                            <span className={`obs-tag wp-tag ${m ? `wp-tag-${m.number}` : ''}`}>
                              WP{m?.number ?? '?'} · {m?.short ?? o.wpId}
                            </span>
                            <span className="obs-tag">{o.recordType}</span>
                            {o.pinType && pinTypeById(o.pinType) && (
                              <span
                                className="obs-tag obs-tag-pin"
                                style={{
                                  borderColor: pinTypeById(o.pinType)?.color,
                                  color: pinTypeById(o.pinType)?.color,
                                }}
                              >
                                {pinTypeById(o.pinType)?.code} · {pinTypeById(o.pinType)?.label} pin
                              </span>
                            )}
                            {o.video && <span className="obs-tag">Video evidence</span>}
                            <span className={`obs-tag consent-tag consent-tag-${o.consent}`}>{c.short}</span>
                          </div>
                          <button
                            type="button"
                            className="obs-delete"
                            onClick={() => handleDelete(o)}
                            aria-label="Remove this observation"
                            title="Remove from this browser"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <p className="obs-card-note">{o.note}</p>
                        {o.photo && <img className="obs-card-photo" src={o.photo} alt="Field photo attached to this observation" />}
                        {o.video && (
                          <video className="obs-card-video" src={o.video} controls playsInline preload="metadata" />
                        )}
                        {o.outcome && (
                          <p className="obs-card-outcome">
                            <b>How it went:</b> {o.outcome}
                          </p>
                        )}
                        <div className="obs-card-meta">
                          <span>
                            <MapPin size={12} /> {villageName(o.villageId)}
                          </span>
                          <span>{formatObsDate(o.observedOn)}</span>
                          <span>
                            {o.contributor}
                            {o.role ? ` · ${o.role}` : ''}
                          </span>
                          {o.verifiedBy && <span>Verified by {o.verifiedBy}</span>}
                        </div>
                        <div className="obs-card-chips">
                          <span>{o.knowledgeForm}</span>
                          {o.capitalStocks.map((cap) => (
                            <span key={cap}>{cap}</span>
                          ))}
                        </div>
                        <div className="obs-card-foot">
                          <span className="obs-card-consent-note">
                            {o.consent === 'private'
                              ? 'Kept off the atlas by consent setting.'
                              : o.consent === 'community'
                                ? 'On the atlas in this browser only; not for public release.'
                                : 'On the atlas in this browser.'}
                          </span>
                          {o.consent !== 'private' && (
                            <button type="button" className="obs-show-btn" onClick={() => onShowOnAtlas(o)}>
                              <MapPin size={12} /> Show on atlas
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="bc-obs-foot">
                <ShieldCheck size={13} /> Records here are unverified community entries from a prototype. Export a
                JSON backup before clearing browser data.
              </p>
            </aside>
          </div>
        </div>

        {/* WORK PACKAGE EXPLORER */}
        <div id="wp-explorer" className="bc-block reveal">
          <div className="bc-block-head">
            <div>
              <p className="eyebrow">
                <NotebookPen size={14} /> Design breakdown &amp; user journeys
              </p>
              <h3>
                Seven work packages. <em>Who does what.</em>
              </h3>
            </div>
            <p>
              The dMRV framework becomes work through these seven packages. Each tab shows what the package designs,
              how it is costed in the proposal calculator above, and the journey for everyone who takes part.
            </p>
          </div>

          <div className="bc-wp-tabs" role="tablist" aria-label="Work packages">
            {modules.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                id={`wp-tab-${m.id}`}
                aria-selected={activeWpId === m.id}
                aria-controls="wp-panel"
                tabIndex={activeWpId === m.id ? 0 : -1}
                className={`bc-wp-tab ${activeWpId === m.id ? 'is-active' : ''}`}
                onClick={() => setActiveWpId(m.id)}
                onKeyDown={(e) => {
                  const idx = modules.findIndex((x) => x.id === m.id);
                  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    const next = modules[(idx + 1) % modules.length];
                    setActiveWpId(next.id);
                    document.getElementById(`wp-tab-${next.id}`)?.focus();
                  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    const next = modules[(idx - 1 + modules.length) % modules.length];
                    setActiveWpId(next.id);
                    document.getElementById(`wp-tab-${next.id}`)?.focus();
                  }
                }}
              >
                <span>WP{m.number}</span>
                <strong>{m.short}</strong>
              </button>
            ))}
          </div>

          <div
            className="bc-wp-panel"
            id="wp-panel"
            role="tabpanel"
            aria-labelledby={`wp-tab-${activeWp.id}`}
            key={activeWp.id}
          >
            <div className="bc-wp-panel-head">
              <div className="bc-wp-badge">
                <span>WP</span>
                {activeWp.number}
              </div>
              <div className="bc-wp-title">
                <h4>{activeWp.title}</h4>
                <p>{activeWp.purpose}</p>
              </div>
              <div className="bc-wp-cost">
                <span>In the proposal calculator</span>
                <strong>{formatINR(activeCost)}</strong>
                <small>{activeWp.pieces.length} costed deliverables</small>
              </div>
            </div>

            <div className="bc-wp-meta">
              <div className="bc-wp-dmrv">
                <span className="bc-meta-label">dMRV role</span>
                <p>{activeJourney?.dmrvRole}</p>
                <div className="bc-wp-dmrv-tags">
                  {activeDmrv.map((mm) => (
                    <span key={mm.id}>
                      <i>{String(mm.num).padStart(2, '0')}</i> {mm.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="bc-wp-actors">
                <span className="bc-meta-label">Who takes part</span>
                <div className="bc-actor-chips">
                  {activeJourney?.actors.map((a) => (
                    <span key={a}>{a}</span>
                  ))}
                </div>
                <div className="bc-wp-pathway">
                  <span className="bc-meta-label">Its own pathway</span>
                  <ol>
                    {activeWp.pathway.map((step, i) => (
                      <li key={step}>
                        {step}
                        {i < activeWp.pathway.length - 1 && <ChevronRight size={12} aria-hidden="true" />}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>

            <div className="bc-wp-columns">
              <div className="bc-wp-breakdown">
                <div className="bc-subhead">
                  <h5>Design breakdown</h5>
                  <span>What this package designs and costs</span>
                </div>
                <div className="bc-breakdown-list">
                  {activeWp.pieces.map((p) => (
                    <article key={p.id} className={`bc-piece tier-${p.tier}`}>
                      <div className="bc-piece-head">
                        <div>
                          <strong>{p.name}</strong>
                          <p>{p.description}</p>
                        </div>
                        <div className="bc-piece-amount">
                          <b>{formatINR(pieceCost(p))}</b>
                          <span>
                            {TIER_LABEL[p.tier]} · {ENVELOPES[p.envelope].short}
                          </span>
                        </div>
                      </div>
                      <ul className="bc-piece-lines">
                        {p.lines.map((l) => (
                          <li key={l.label}>
                            <span className="bc-line-label">
                              {l.label}
                              <small>{l.note}</small>
                            </span>
                            <span className="bc-line-math">
                              {l.qty} × {formatINR(l.rate)} = <b>{formatINR(l.qty * l.rate)}</b>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
                <p className="bc-breakdown-note">
                  <Info size={13} /> Same deliverables, unit rates and envelope colours as the proposal
                  calculator above. Nothing has been re-costed.
                </p>
              </div>

              <div className="bc-wp-journey">
                <div className="bc-subhead">
                  <h5>User journey</h5>
                  <span>How people participate in WP{activeWp.number}</span>
                </div>
                <ol className="bc-journey">
                  {activeJourney?.steps.map((s, i) => (
                    <li key={`${activeWp.id}-${s.title}`}>
                      <span className="bc-step-num">{i + 1}</span>
                      <div>
                        <span className="bc-actor">{s.actor}</span>
                        <strong>{s.title}</strong>
                        <p>{s.detail}</p>
                        <small>Records: {s.record}</small>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="bc-journey-cta">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => startObservation(activeWp.id, activeJourney?.suggestedRecord)}
                  >
                    <Plus size={16} /> Add an observation for WP{activeWp.number}
                  </button>
                  <span>Opens the composer above with this module preselected.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
