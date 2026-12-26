import { useMemo } from 'react';
import {
  ArrowDownToLine,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Info,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  COMPONENT_META,
  COMPONENT_ORDER,
  ENVELOPES,
  SCORE_CRITERIA,
  TIER_LABEL,
  ALL_PIECES,
  BALLPARK_MIN,
  DEFAULT_BALLPARK,
  ballparkSelection,
  componentTechUnits,
  componentTotals,
  computeBudget,
  formatINR,
  formatLakh,
  formatTEU,
  fullSelection,
  lineComponent,
  lineTechUnits,
  modules,
  pieceComponentTechUnits,
  pieceComponentTotals,
  pieceCost,
  pieceTechUnits,
  timeline,
  type DesignPiece,
  type Envelope,
  type Tier,
} from '../data/site';
import { useAnimatedNumber } from '../lib/hooks';
import { MonthPlanner } from './MonthPlanner';

interface LedgerProps {
  selected: string[];
  ballpark: number;
  onToggle: (id: string) => void;
  onBallpark: (value: number) => void;
  onReset: () => void;
}

function sameSet(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((x) => set.has(x));
}

const shortLakh = (n: number) => `₹${(n / 100000).toFixed(2).replace(/\.?0+$/, '')} L`;

function EnvelopePill({ envelope }: { envelope: Envelope }) {
  return (
    <span className={`env-pill env-${envelope}`}>
      <i style={{ background: ENVELOPES[envelope].color }} />
      {ENVELOPES[envelope].short}
    </span>
  );
}

function TierPill({ tier }: { tier: Tier }) {
  return <span className={`tier-pill tier-${tier}`}>{TIER_LABEL[tier]}</span>;
}

function scoreClass(score: number) {
  return `score score-${score}`;
}

function ModuleBreakdown({ pieces }: { pieces: DesignPiece[] }) {
  const totals = componentTotals(pieces);
  const units = componentTechUnits(pieces);
  const total = pieces.reduce((sum, p) => sum + pieceCost(p), 0);
  const totalUnits = pieces.reduce((sum, p) => sum + pieceTechUnits(p), 0);

  if (!total) {
    return (
      <div className="module-breakdown is-empty">
        <div className="module-breakdown-head">
          <span>Module costing breakdown</span>
          <span>By co-design, build, testing, documentation & coordination</span>
        </div>
        <p>No design deliverables selected in this work package yet. Switch one on below to see its cost split.</p>
      </div>
    );
  }

  return (
    <div className="module-breakdown">
      <div className="module-breakdown-head">
        <span>Module costing breakdown</span>
        <span>
          {formatINR(total)} · {formatTEU(totalUnits)} to build · {pieces.length} selected{' '}
          {pieces.length === 1 ? 'deliverable' : 'deliverables'}
        </span>
      </div>
      <div className="component-stack" aria-hidden="true">
        {COMPONENT_ORDER.map((c) =>
          totals[c] > 0 ? (
            <i
              key={c}
              style={{ width: `${(totals[c] / total) * 100}%`, background: COMPONENT_META[c].color }}
            />
          ) : null,
        )}
      </div>
      <ul className="component-legend">
        {COMPONENT_ORDER.filter((c) => totals[c] > 0).map((c) => (
          <li key={c}>
            <span className="component-legend-label">
              <i style={{ background: COMPONENT_META[c].color }} />
              {COMPONENT_META[c].short}
            </span>
            <b>{formatINR(totals[c])}</b>
            <small>
              {Math.round((totals[c] / total) * 100)}% · {formatTEU(units[c])}
            </small>
          </li>
        ))}
      </ul>
      <p className="module-breakdown-note">
        One technical engineering unit (TEU) = one person-day of technical design, facilitation, engineering, field
        support or documentation. Materials, local stipends, participant time and grants carry cost but no TEU.
      </p>
      <details className="module-deliverables">
        <summary>
          <span>Design deliverable breakdown ({pieces.length})</span>
          <ChevronDown size={14} />
        </summary>
        <ul>
          {pieces.map((p) => {
            const pc = pieceComponentTotals(p);
            const pu = pieceComponentTechUnits(p);
            return (
              <li key={p.id}>
                <span className="md-piece">
                  <b>{p.name}</b>
                  <small>
                    {COMPONENT_ORDER.filter((c) => pc[c] > 0)
                      .map((c) => `${COMPONENT_META[c].short} ${formatINR(pc[c])}${pu[c] > 0 ? ` · ${formatTEU(pu[c])}` : ''}`)
                      .join(' · ')}
                  </small>
                </span>
                <span className="md-amount">
                  <b>{formatINR(pieceCost(p))}</b>
                  <small>{formatTEU(pieceTechUnits(p))}</small>
                </span>
              </li>
            );
          })}
        </ul>
      </details>
    </div>
  );
}

function buildCsv(selected: string[]) {
  const set = new Set(selected);
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows: string[] = [
    ['Module', 'Design piece', 'Component', 'Cost line', 'Basis', 'Quantity', 'Technical engineering units (TEU)', 'Unit rate (INR)', 'Amount (INR)', 'Envelope', 'Tier'].map(esc).join(','),
  ];
  let grandTotal = 0;
  modules.forEach((m) => {
    m.pieces.forEach((p) => {
      if (!set.has(p.id)) return;
      p.lines.forEach((l) => {
        const amount = l.qty * l.rate;
        grandTotal += amount;
        rows.push(
          [
            `WP${m.number} ${m.title}`,
            p.name,
            COMPONENT_META[lineComponent(l)].short,
            l.label,
            l.note,
            l.qty,
            lineTechUnits(l),
            l.rate,
            amount,
            ENVELOPES[p.envelope].label,
            TIER_LABEL[p.tier],
          ]
            .map(esc)
            .join(','),
        );
      });
    });
  });
  rows.push(['', '', '', '', 'TOTAL PROGRAMME COST', '', '', '', grandTotal, '', ''].map(esc).join(','));
  return rows.join('\n');
}

export function Ledger({ selected, ballpark, onToggle, onBallpark, onReset }: LedgerProps) {
  const set = useMemo(() => new Set(selected), [selected]);
  const budget = useMemo(() => computeBudget(selected), [selected]);
  const animatedTotal = useAnimatedNumber(budget.total);
  const totalPieces = ALL_PIECES.length;

  const fullTotal = useMemo(() => computeBudget(fullSelection()).total, []);
  const ballparkMix = useMemo(() => ballparkSelection(ballpark), [ballpark]);
  const matchesBallpark = sameSet(selected, ballparkMix);
  const isFull = sameSet(selected, fullSelection());
  const isCustom = !matchesBallpark && !isFull;
  const badge = isFull
    ? 'All deliverables'
    : matchesBallpark
      ? ballpark === DEFAULT_BALLPARK
        ? '₹8 L default'
        : `${shortLakh(ballpark)} range`
      : 'Custom mix';
  const gap = ballpark - budget.total;
  const sliderValue = Math.min(Math.max(ballpark, BALLPARK_MIN), fullTotal);
  const defaultPct = ((DEFAULT_BALLPARK - BALLPARK_MIN) / (fullTotal - BALLPARK_MIN)) * 100;
  const quickStops = [500000, 600000, 700000];

  const downloadCsv = () => {
    const csv = '\ufeff' + buildCsv(selected);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'living-knowledge-commons-costed-brief.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="ledger" className="section ledger-section">
      <div className="container">
        <div className="ledger-mast reveal">
          <div className="ledger-mast-top">
            <p className="eyebrow">
              <SlidersHorizontal size={14} /> Adaptable proposal calculator
            </p>
            <div className="ledger-range-pills" aria-label="Indicative cost range">
              <span>{shortLakh(BALLPARK_MIN)} lean core</span>
              <span className="is-default">₹8 L shown by default</span>
              <span>{shortLakh(fullTotal)} full set</span>
            </div>
          </div>
          <p>
            A costing range across seven work packages for the four-month programme (December 2026–March 2027). Slide
            or tap below ₹8 L for a leaner mix, or above it to add more; every deliverable can be toggled on or off.
            Each module is broken down by co-design, components &amp; build, testing &amp; training, documentation,
            coordination and grants, with every unit rate open to challenge line by line. These are indicative 2026
            estimates for discussion with Raddis Regenerative Hub, Azim Premji Foundation and village institutions, not
            quotations.
          </p>
        </div>

        <div className="envelope-intro reveal">
          {(Object.keys(ENVELOPES) as Envelope[]).map((key) => {
            const e = ENVELOPES[key];
            return (
              <div key={key} className={`envelope-card env-card-${key}`}>
                <div className="envelope-card-top">
                  <span className="envelope-dot" style={{ background: e.color }} />
                  <span>{e.label}</span>
                  <b>{formatLakh(budget.byEnvelope[key], 2)}</b>
                </div>
                <p>{e.description}</p>
              </div>
            );
          })}
        </div>

        <div className="ledger-layout">
          {/* summary first in DOM for mobile; CSS places it on the right on desktop */}
          <aside className="ledger-summary reveal" aria-label="Live programme budget">
            <div className="summary-top">
              <span>Programme cost so far</span>
              <span className={`preset-badge ${isCustom ? 'is-custom' : ''}`}>{badge}</span>
            </div>
            <div className="summary-total" aria-live="polite">
              {formatINR(animatedTotal)}
            </div>
            <p className="summary-sub">
              = sum of <strong>{budget.count}</strong> selected{' '}
              {budget.count === 1 ? 'deliverable' : 'deliverables'} of {totalPieces} ·{' '}
              <span>
                range {shortLakh(BALLPARK_MIN)}–{shortLakh(fullTotal)}
              </span>
            </p>

            <div className="summary-envelopes">
              {(Object.keys(ENVELOPES) as Envelope[]).map((key) => {
                const e = ENVELOPES[key];
                const pct = budget.total > 0 ? (budget.byEnvelope[key] / budget.total) * 100 : 0;
                return (
                  <div key={key} className="summary-env-row">
                    <div className="summary-env-label">
                      <span>
                        <i style={{ background: e.color }} />
                        {e.label}
                      </span>
                      <b>{formatLakh(budget.byEnvelope[key], 2)}</b>
                    </div>
                    <div className="bar-track">
                      <span style={{ width: `${pct}%`, background: e.color }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="summary-presets ballpark-panel">
              <div className="summary-section-title">
                <span>Programme range</span>
                <button
                  type="button"
                  className="reset-link"
                  onClick={onReset}
                  title="Reset to the ₹8 L default"
                >
                  <RotateCcw size={12} /> Reset to ₹8 L
                </button>
              </div>

              <div className="ballpark-readout">
                <strong>{shortLakh(ballpark)}</strong>
                <span>editable cost range</span>
              </div>

              <input
                className="ballpark-slider"
                type="range"
                min={BALLPARK_MIN}
                max={fullTotal}
                step={5000}
                value={sliderValue}
                onChange={(e) => onBallpark(Number(e.target.value))}
                aria-label="Programme cost range"
                aria-valuetext={`${shortLakh(ballpark)} cost range`}
              />
              <div className="ballpark-scale" aria-hidden="true">
                <span>{shortLakh(BALLPARK_MIN)}</span>
                <span className="ballpark-default-mark" style={{ left: `${defaultPct}%` }}>
                  ₹8 L default
                </span>
                <span>{formatLakh(fullTotal, 2)}</span>
              </div>

              <div className="ballpark-quick" role="group" aria-label="Quick range options">
                {quickStops.map((v) => {
                  const active = matchesBallpark && ballpark === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      className={`ballpark-chip ${active ? 'is-active' : ''}`}
                      onClick={() => onBallpark(v)}
                      aria-pressed={active}
                    >
                      {shortLakh(v)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className={`ballpark-chip ${matchesBallpark && ballpark === DEFAULT_BALLPARK ? 'is-active' : ''}`}
                  onClick={() => onBallpark(DEFAULT_BALLPARK)}
                  aria-pressed={matchesBallpark && ballpark === DEFAULT_BALLPARK}
                >
                  ₹8 L default
                </button>
                <button
                  type="button"
                  className={`ballpark-chip ${isFull ? 'is-active' : ''}`}
                  onClick={() => onBallpark(fullTotal)}
                  aria-pressed={isFull}
                >
                  Full mix
                </button>
              </div>

              <p className="ballpark-gap">
                {matchesBallpark
                  ? gap === 0
                    ? `Matches the ${shortLakh(ballpark)} setting exactly.`
                    : `Selected mix totals ${formatINR(budget.total)} — ${formatINR(gap)} below the ${shortLakh(ballpark)} setting.`
                  : `Custom mix: ${formatINR(budget.total)} selected. Move the slider or reset to rebuild from a range setting.`}
              </p>
              <p className="ballpark-hint">
                The range sets a starting mix from the highest-priority deliverables that fit. Toggle any deliverable
                below to override it.
              </p>
            </div>

            <div className="summary-modules">
              <div className="summary-section-title">
                <span>By work package</span>
                <span className="summary-muted">selected / full</span>
              </div>
              {modules.map((m) => {
                const full = m.pieces.reduce((s, p) => s + pieceCost(p), 0);
                const val = budget.byModule[m.id] ?? 0;
                const pct = (val / full) * 100;
                return (
                  <a key={m.id} href={`#${m.id}`} className="summary-module-row">
                    <span className="summary-module-name">
                      <i>{m.number}</i>
                      {m.short}
                    </span>
                    <span className="summary-module-track">
                      <i style={{ width: `${Math.max(0, pct)}%` }} />
                    </span>
                    <b>{budget.byModule[m.id] > 0 ? formatLakh(val, 1) : '—'}</b>
                  </a>
                );
              })}
            </div>

            <button type="button" className="btn btn-primary summary-download" onClick={downloadCsv}>
              <ArrowDownToLine size={16} /> Download this brief (.csv)
            </button>
            <p className="summary-footnote">
              <Info size={13} /> Indicative planning estimates in INR, 2026. Not a quotation. Unit rates are shown
              inside every cost build-up so they can be challenged line by line.
            </p>
          </aside>

          <div className="modules-col">
            {modules.map((m) => {
              const full = m.pieces.reduce((s, p) => s + pieceCost(p), 0);
              const chosen = m.pieces.filter((p) => set.has(p.id)).length;
              return (
                <article key={m.id} id={m.id} className="module-card reveal">
                  <header className="module-head">
                    <div className="module-num">
                      <span>WP</span>
                      {m.number}
                    </div>
                    <div className="module-title">
                      <h3>{m.title}</h3>
                      <p>{m.purpose}</p>
                    </div>
                    <div className="module-total">
                      <strong>{formatINR(budget.byModule[m.id] ?? 0)}</strong>
                      <span>
                        {chosen}/{m.pieces.length} deliverables · {formatLakh(full, 1)} full
                      </span>
                    </div>
                  </header>

                  <div className="module-pathway" aria-label={`${m.title} delivery pathway`}>
                    <span className="pathway-label">Delivery pathway</span>
                    <ol>
                      {m.pathway.map((step, i) => (
                        <li key={step}>
                          <span>{step}</span>
                          {i < m.pathway.length - 1 && <ChevronRight size={13} aria-hidden="true" />}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="module-direction">
                    <span>Chosen approach</span>
                    <p>{m.direction}</p>
                  </div>

                  <ModuleBreakdown pieces={m.pieces.filter((p) => set.has(p.id))} />

                  <div className="pieces">
                    {m.pieces.map((p) => {
                      const on = set.has(p.id);
                      const amount = pieceCost(p);
                      const groups = COMPONENT_ORDER.map((c) => ({
                        component: c,
                        lines: p.lines.filter((l) => lineComponent(l) === c),
                      })).filter((g) => g.lines.length > 0);
                      return (
                        <div key={p.id} className={`piece ${on ? 'is-on' : ''} tier-${p.tier}`}>
                          <button
                            type="button"
                            className="piece-toggle"
                            aria-pressed={on}
                            onClick={() => onToggle(p.id)}
                          >
                            <span className="piece-check" aria-hidden="true">
                              {on && <Check size={14} strokeWidth={2.6} />}
                            </span>
                            <span className="piece-content">
                              <span className="piece-head">
                                <span className="piece-name">{p.name}</span>
                                <span className="piece-amount">{formatINR(amount)}</span>
                              </span>
                              <span className="piece-desc">{p.description}</span>
                              <span className="piece-meta">
                                <EnvelopePill envelope={p.envelope} />
                                <TierPill tier={p.tier} />
                                <span className="piece-line-count">
                                  {p.lines.length} cost lines · {groups.length} components
                                </span>
                              </span>
                            </span>
                          </button>
                          <details className="piece-basis">
                            <summary>
                              <span>Cost build-up by component</span>
                              <span className="basis-summary-meta">
                                Co-design → components → handover <ChevronDown size={14} />
                              </span>
                            </summary>
                            <div className="basis-groups">
                              {groups.map((g) => {
                                const meta = COMPONENT_META[g.component];
                                const subtotal = g.lines.reduce((s, l) => s + l.qty * l.rate, 0);
                                return (
                                  <div key={g.component} className="basis-group">
                                    <div className="basis-group-head">
                                      <span>
                                        <i style={{ background: meta.color }} />
                                        {meta.short}
                                      </span>
                                      <b>{formatINR(subtotal)}</b>
                                    </div>
                                    <ul>
                                      {g.lines.map((l) => (
                                        <li key={l.label}>
                                          <span className="basis-label">
                                            {l.label}
                                            <small>{l.note}</small>
                                          </span>
                                          <span className="basis-math">
                                            {l.qty} × {formatINR(l.rate)} = <b>{formatINR(l.qty * l.rate)}</b>
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                );
                              })}
                            </div>
                          </details>
                        </div>
                      );
                    })}
                  </div>

                  <details className="compare">
                    <summary>
                      <span className="compare-summary-label">
                        <CircleHelp size={15} /> Why this approach? Compare the options
                      </span>
                      <span className="compare-summary-meta">
                        3 options · 7 criteria <ChevronDown size={15} />
                      </span>
                    </summary>
                    <div className="compare-body">
                      <div className="compare-scroll">
                        <table>
                          <thead>
                            <tr>
                              <th scope="col">Option</th>
                              {SCORE_CRITERIA.map((c) => (
                                <th key={c.key} scope="col" title={c.title}>
                                  {c.label}
                                </th>
                              ))}
                              <th scope="col">Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {m.alternatives.map((alt) => (
                              <tr key={alt.name} className={alt.chosen ? 'is-chosen' : ''}>
                                <th scope="row">
                                  <span className="alt-name">
                                    {alt.chosen && <Check size={13} />}
                                    {alt.name}
                                  </span>
                                  <small>{alt.note}</small>
                                </th>
                                {alt.scores.map((s, i) => (
                                  <td key={i} className={scoreClass(s)} title={`${SCORE_CRITERIA[i].title}: ${s}/5`}>
                                    {s}
                                  </td>
                                ))}
                                <td className="score-total">{alt.scores.reduce((a, b) => a + b, 0)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <p className="compare-note">
                        Appraisal by the design team, 1–5, where 5 is strongest. It shapes what gets designed and
                        therefore what gets budgeted; it is a starting point for review with village institutions, not
                        a verdict.
                      </p>
                    </div>
                  </details>
                </article>
              );
            })}

            <div className="assumptions reveal">
              <div className="assumptions-icon">
                <Info size={18} />
              </div>
              <div>
                <h4>How the numbers are built</h4>
                <p>
                  Every line is <strong>quantity × indicative unit rate (INR)</strong>. Rates reflect typical
                  field-based programme costs in Andhra Pradesh in 2026: facilitation ₹3,000–3,500 per day; community
                  time and refreshments ₹300–400 per person per day; technical support ₹5,000 per day; GIS and design
                  ₹4,000–4,500 per day. Community time is budgeted, not assumed free. These are planning estimates,
                  not quotations — to be revised with village institutions and partners.
                </p>
              </div>
            </div>
          </div>
        </div>

        <MonthPlanner selected={selected} />

        {/* four-month timeline · December 2026 to March 2027 */}
        <div className="timeline-block reveal">
          <div className="timeline-head">
            <div>
              <p className="eyebrow">
                <SlidersHorizontal size={14} /> Four-month delivery timeline · Dec 2026 – Mar 2027
              </p>
              <h3>
                Four months, <em>one learning loop.</em>
              </h3>
            </div>
            <p>
              The programme runs December 2026 to March 2027 as one four-month loop, with one full-time Model Village
              Ambassador in each village coordinating with the programme team throughout. Consent and participatory
              mapping open the engagement; trials, knowledge templates and field interfaces develop in parallel; the
              February pilot connects them; March is for review, rework, handover and replication. Each month’s module
              costing breakdown is above, and the same pieces can be extended into the next seasonal loop.
            </p>
          </div>
          <ol className="timeline">
            {timeline.map((t, i) => (
              <li key={t.month} className="timeline-item">
                <div className="timeline-marker">
                  <span>{i + 1}</span>
                </div>
                <span className="timeline-month">{t.month}</span>
                <h4>{t.title}</h4>
                <p>{t.body}</p>
                <div className="timeline-wps">
                  {t.wps.map((wp) => (
                    <span key={wp}>{wp}</span>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
