import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CheckCircle,
  Cloud,
  Compass,
  Droplets,
  Info,
  Leaf,
  Loader2,
  MapPin,
  RotateCcw,
  Sparkles,
  Table,
  Thermometer,
} from 'lucide-react';
import {
  ABCD_PHASES,
  CBA_PRINCIPLES,
  FARM_OPS,
  HYDRO_INTERVENTIONS,
  REGEN10_PRINCIPLES,
  REGEN_METRICS,
  SOIL_INDICATORS,
  type FarmOpStatus,
} from '../data/regeneration';
import { formatINR } from '../data/site';

const STATUS_LABEL: Record<FarmOpStatus, string> = {
  planned: 'Planned',
  ongoing: 'Ongoing',
  done: 'Done',
  verified: 'Verified',
};

const STATUS_COLOR: Record<FarmOpStatus, string> = {
  planned: '#d8b48f',
  ongoing: '#b8d8a8',
  done: '#a7c7a7',
  verified: '#5b8c6a',
};

function StatusChip({ status }: { status: FarmOpStatus }) {
  return (
    <span
      className="status-chip"
      style={{ background: STATUS_COLOR[status], color: '#1b2a20' }}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function RegenerationDashboard() {
  return (
    <section id="regen-dashboard" className="section regen-section">
      <div className="container">
        <div className="regen-mast reveal">
          <div className="regen-mast-top">
            <p className="eyebrow">
              <Sparkles size={14} /> Regeneration dashboard — farm operations as MRV
            </p>
            <h2>
              Monitoring, reporting and verification that stays with the village
            </h2>
          </div>
          <p>
            Farm operations are recorded as monitoring, reporting and verification (MRV) events: what was done, where,
            how, and what evidence supports it. Records stay in this browser (localStorage) and are not submitted to
            Raddis, Azim Premji Foundation or any village without consent. The soil tests below follow Walter Jehne's
            Soil Carbon Sponge framing — diagnostic baselining, the ABCD intervention sequence, hydrological
            rehydration, and resilience monitoring — framed as an illustrative method to confirm with each village.
          </p>
        </div>

        {/* ---------- MRV farm operations log ---------- */}
        <div className="regen-block reveal">
          <div className="regen-block-head">
            <div>
              <Table size={16} aria-hidden="true" />
              <h3>Farm operations log</h3>
              <span>Each row is one MRV event — date, plot, activity, method, evidence, status.</span>
            </div>
            <button type="button" className="btn btn-ghost" aria-label="Export operations log">
              <ArrowUpRight size={14} /> Export log
            </button>
          </div>
          <div className="table-wrap">
            <table aria-label="Farm operations MRV log">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Plot</th>
                  <th scope="col">Activity</th>
                  <th scope="col">Method</th>
                  <th scope="col">Evidence</th>
                  <th scope="col">Status</th>
                  <th scope="col">Measured by</th>
                </tr>
              </thead>
              <tbody>
                {FARM_OPS.map((op) => (
                  <tr key={op.id}>
                    <td>{op.date}</td>
                    <td>{op.plot}</td>
                    <td>{op.activity}</td>
                    <td>{op.method}</td>
                    <td>{op.evidence}</td>
                    <td><StatusChip status={op.status} /></td>
                    <td>{op.measuredBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="regen-footnote">
            {FARM_OPS.filter((o) => o.status === 'done').length} of {FARM_OPS.length} operations recorded. Statuses
            update as the season progresses; nothing is transmitted off this device.
          </p>
        </div>

        {/* ---------- Soil health baseline ---------- */}
        <div className="regen-block reveal">
          <div className="regen-block-head">
            <div>
              <Activity size={16} aria-hidden="true" />
              <h3>Soil health baseline — diagnostic tests</h3>
              <span>
                Walter Jehne's baseline looks at physical structure, water dynamics and thermal behavior — not just
                standard NPK chemistry.
              </span>
            </div>
          </div>
          <div className="indicator-grid">
            {SOIL_INDICATORS.map((ind) => (
              <article key={ind.id} className="indicator-card">
                <div className="indicator-head">
                  <span className="indicator-num">{ind.id.slice(0, 1).toUpperCase()}</span>
                  <div>
                    <div className="indicator-label">{ind.label}</div>
                    <div className="indicator-unit">{ind.unit}</div>
                  </div>
                </div>
                <p className="indicator-what">{ind.what}</p>
                <div className="indicator-compare">
                  <div className="compare-side healthy">
                    <span className="compare-side-title">Healthy</span>
                    <span>{ind.healthy}</span>
                  </div>
                  <div className="compare-side degraded">
                    <span className="compare-side-title">Degraded</span>
                    <span>{ind.degraded}</span>
                  </div>
                </div>
                <div className="indicator-method">
                  <small>Method: {ind.method}</small>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* ---------- ABCD framework ---------- */}
        <div className="regen-block reveal">
          <div className="regen-block-head">
            <div>
              <Leaf size={16} aria-hidden="true" />
              <h3>ABCD intervention framework</h3>
              <span>
                Once the baseline is set, biological management follows an A–B–C-D sequence to convert plant sugars into
                stable, water-holding humus.
              </span>
            </div>
          </div>
          <div className="abcd-grid">
            {ABCD_PHASES.map((phase) => (
              <article key={phase.key} className="abcd-card">
                <div className="abcd-head">
                  <span className="abcd-key">{phase.key}</span>
                  <h4>{phase.name}</h4>
                </div>
                <p className="abcd-objective">{phase.objective}</p>
                <ul className="abcd-list">
                  {phase.interventions.map((t) => (
                    <li key={t}>
                      <CheckCircle size={12} aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* ---------- Hydrological interventions ---------- */}
        <div className="regen-block reveal">
          <div className="regen-block-head">
            <div>
              <Droplets size={16} aria-hidden="true" />
              <h3>Hydrological & microclimate rehydration</h3>
              <span>
                Physical rehydration jumpstarts the small water cycle before biology can thrive on degraded plots.
              </span>
            </div>
          </div>
          <div className="hydro-list">
            {HYDRO_INTERVENTIONS.map((h) => (
              <article key={h.label} className="hydro-card">
                <h4>{h.label}</h4>
                <p>{h.detail}</p>
              </article>
            ))}
          </div>
        </div>

        {/* ---------- Monitoring metrics ---------- */}
        <div className="regen-block reveal">
          <div className="regen-block-head">
            <div>
              <BarChart3 size={16} aria-hidden="true" />
              <h3>Monitoring & resilience metrics</h3>
              <span>
                Progress is tracked through ecological and economic resilience rather than yield alone.
              </span>
            </div>
          </div>
          <div className="metric-grid">
            {REGEN_METRICS.map((m) => (
              <article key={m.id} className="metric-card">
                <h4>{m.label}</h4>
                <p>{m.what}</p>
                <div className="metric-track">
                  <span className="metric-track-label">Track with:</span>
                  <span>{m.track}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* ---------- Principles ---------- */}
        <div className="regen-block reveal">
          <div className="regen-block-head">
            <div>
              <Compass size={16} aria-hidden="true" />
              <h3>Guiding principles</h3>
              <span>
                Frameworks the dashboard is aligned with — Regen10 and the Circular Bioeconomy Alliance — as
                reference points to confirm locally, not as imposed standards.
              </span>
            </div>
          </div>
          <div className="principle-columns">
            <div className="principle-column">
              <div className="principle-column-head">
                <MapPin size={14} aria-hidden="true" />
                <span>Regen10 Framework</span>
              </div>
              {REGEN10_PRINCIPLES.map((p) => (
                <article key={p.id} className="principle-card">
                  <div className="principle-head">
                    <h4>{p.label}</h4>
                    <span className="principle-source">{p.source}</span>
                  </div>
                  <p>{p.body}</p>
                </article>
              ))}
            </div>
            <div className="principle-column">
              <div className="principle-column-head">
                <Cloud size={14} aria-hidden="true" />
                <span>CBA Principles</span>
              </div>
              {CBA_PRINCIPLES.map((p) => (
                <article key={p.id} className="principle-card">
                  <div className="principle-head">
                    <h4>{p.label}</h4>
                    <span className="principle-source">{p.source}</span>
                  </div>
                  <p>{p.body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className="regen-note reveal">
          <Info size={13} />
          <span>
            Indicative method only. Baselines, tests and interventions will be co-designed with village institutions
            and adapted to each plot's soil, slope and rainfall. No primary fieldwork was conducted for this page.
          </span>
        </div>
      </div>
    </section>
  );
}
