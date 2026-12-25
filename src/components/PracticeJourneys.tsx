import { Camera, Check, ChevronRight, Info, NotebookPen, Plus, ShieldCheck, Users } from 'lucide-react';
import { PRACTICE_JOURNEYS } from '../data/journeys';
import type { RecordType } from '../data/biochar';

interface PracticeJourneysProps {
  onAddProof: (wpId: string, recordType: RecordType) => void;
}

const FLOW = [
  {
    num: '01',
    title: 'Record',
    body: 'The local Model Village Ambassador records a dated photo, input log and plot note with the farmer at the moment the work happens.',
  },
  {
    num: '02',
    title: 'Verify',
    body: 'The ambassador and a peer steward check the evidence against what was agreed in the village.',
  },
  {
    num: '03',
    title: 'Consent',
    body: 'The village decides whether the record is public, community-only or private. Private records never go on the map.',
  },
  {
    num: '04',
    title: 'Use',
    body: 'Proof feeds the village plan, the dMRV evidence record and the cross-village learning exchange.',
  },
];

export function PracticeJourneys({ onAddProof }: PracticeJourneysProps) {
  return (
    <div id="journeys" className="proof-section reveal">
      <div className="pj-inner">
        <header className="section-head split reveal">
          <div>
            <p className="eyebrow">
              <Camera size={14} /> cbMRV · example walkthrough
            </p>
            <h2>
              From everyday practice to <em>proof.</em>
            </h2>
          </div>
          <div className="section-lede">
            <p>
              Six pathways for regenerating ecology: NPM, biochar, seed, jeevamrutham, compost and biomass return. Each
              card shows real photographs of farmers at work, the steps a <strong>local Model Village
              Ambassador</strong> documents, and the proof that makes the practice verifiable.
            </p>
            <p className="lede-small">
              Photographs are open-licensed examples from practising farmers, <strong>not images of the four model
              villages</strong>. They show what the ambassador will document; each village decides its own practices,
              photos and consent. Credits link to the original files.
            </p>
          </div>
        </header>

        <div className="pj-ambassador reveal" aria-label="Local Model Village Ambassadors document these journeys">
          <div className="pj-ambassador-mark" aria-hidden="true">
            <Users size={22} />
          </div>
          <div className="pj-ambassador-copy">
            <span className="pj-label">Who documents these journeys</span>
            <h3>One full-time Model Village Ambassador in each village documents the proof.</h3>
            <p>
              Each model village has <strong>1 FTE local ambassador</strong> for the four-month loop. The ambassador
              works with the programme team to build the model village and documents these user journeys as they
              happen: photographing the work, recording input logs and observations with the farmer, getting proof
              verified by the village institution, and uploading each record with consent. The photographs below are
              reference examples of what the ambassador will capture; they are not village records yet.
            </p>
          </div>
          <ul className="pj-ambassador-points">
            <li><Camera size={13} /> Dated photo of the practice, plot and proof</li>
            <li><NotebookPen size={13} /> Input log, method and before/after note</li>
            <li><ShieldCheck size={13} /> Village verification and consent</li>
          </ul>
        </div>

        <div className="pj-flow reveal" aria-label="How a record moves through cbMRV">
          {FLOW.map((f, i) => (
            <div key={f.num} className="pj-flow-step">
              <span className="pj-flow-num">{f.num}</span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
              {i < FLOW.length - 1 && <ChevronRight size={16} className="pj-flow-arrow" aria-hidden="true" />}
            </div>
          ))}
        </div>

        <div className="pj-grid">
          {PRACTICE_JOURNEYS.map((p) => (
            <article key={p.id} id={`pj-${p.id}`} className={`pj-card reveal ${p.photos.length > 1 ? 'has-two' : ''}`}>
              <div className="pj-photos">
                {p.photos.map((ph) => (
                  <figure key={ph.src} className="pj-photo">
                    <span className="pj-photo-tag">Ambassador documentation example</span>
                    <img src={ph.src} alt={ph.alt} loading="lazy" width={1000} height={667} />
                    <figcaption>
                      <span className="pj-photo-caption">{ph.caption}</span>
                      <a href={ph.creditUrl} target="_blank" rel="noreferrer">
                        {ph.credit} ↗
                      </a>
                    </figcaption>
                  </figure>
                ))}
              </div>

              <div className="pj-body">
                <div className="pj-head">
                  <span className="pj-num" aria-hidden="true">
                    {p.num}
                  </span>
                  <div>
                    <span className="pj-short">{p.short}</span>
                    <h3>{p.name}</h3>
                  </div>
                </div>

                <p className="pj-summary">{p.summary}</p>

                <div className="pj-journey">
                  <span className="pj-label">
                    <NotebookPen size={12} /> cbMRV journey
                  </span>
                  <ol>
                    {p.steps.map((s, i) => (
                      <li key={s.label}>
                        <span className="pj-step-num">{i + 1}</span>
                        <div>
                          <b>{s.label}</b>
                          <p>{s.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pj-proof">
                  <span className="pj-label">
                    <ShieldCheck size={12} /> Proof the ambassador records
                  </span>
                  <ul>
                    {p.proof.map((item) => (
                      <li key={item}>
                        <Check size={11} /> {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pj-card-foot">
                  <button type="button" className="pj-add" onClick={() => onAddProof(p.seed.wpId, p.seed.recordType)}>
                    <Plus size={14} /> Add a {p.short.split(' ·')[0]} observation
                  </button>
                  <span>Opens the prototype composer · saves in this browser only</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="pj-foot reveal">
          <Info size={14} /> The prototype composer stores observations in this browser only; nothing is sent to Raddis
          Regenerative Hub, Azim Premji Foundation or the villages. Photo licences: CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0);
          images resized for layout. See the source links on each photo.
        </p>
      </div>
    </div>
  );
}
