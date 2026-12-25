import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Info, RotateCcw } from 'lucide-react';
import {
  COMPONENT_META,
  COMPONENT_ORDER,
  componentTechUnits,
  componentTotals,
  computeBudget,
  formatINR,
  formatLakh,
  formatTEU,
  modules,
  pieceComponentTechUnits,
  pieceComponentTotals,
  pieceCost,
  pieceTechUnits,
  timeline,
  type CostComponent,
} from '../data/site';
import { DEFAULT_MONTH_KEY, DEFAULT_TRANCHE, monthPlan, shiftMonthKey } from '../lib/month';

const WINDOW = [
  { key: '2026-12', label: 'Dec 2026' },
  { key: '2027-01', label: 'Jan 2027' },
  { key: '2027-02', label: 'Feb 2027' },
  { key: '2027-03', label: 'Mar 2027' },
].map((w, i) => ({ ...w, entry: timeline[i] }));
const WINDOW_START = WINDOW[0].key;
const WINDOW_END = WINDOW[WINDOW.length - 1].key;

function ComponentBreakdown({
  totals,
  total,
  units,
  legendLabel,
}: {
  totals: Record<CostComponent, number>;
  total: number;
  units: Record<CostComponent, number>;
  legendLabel: string;
}) {
  return (
    <>
      <div className="component-stack" aria-hidden="true">
        {COMPONENT_ORDER.map((c) =>
          totals[c] > 0 ? (
            <i key={c} style={{ width: `${(totals[c] / total) * 100}%`, background: COMPONENT_META[c].color }} />
          ) : null,
        )}
      </div>
      <ul className="component-legend" aria-label={legendLabel}>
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
    </>
  );
}

export function MonthPlanner({ selected }: { selected: string[] }) {
  const [monthKey, setMonthKey] = useState(DEFAULT_MONTH_KEY);
  const [trancheInput, setTrancheInput] = useState(String(DEFAULT_TRANCHE));
  const [now] = useState(() => new Date());

  const parsed = Number(trancheInput);
  const tranche = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  const plan = useMemo(() => monthPlan(monthKey, tranche, now), [monthKey, tranche, now]);
  const budget = useMemo(() => computeBudget(selected), [selected]);
  const set = useMemo(() => new Set(selected), [selected]);

  const month = WINDOW.find((w) => w.key === plan.key) ?? WINDOW[0];
  const entry = month.entry;
  const monthIndex = WINDOW.findIndex((w) => w.key === plan.key);
  const monthChip = WINDOW.find((w) => w.key === plan.key);

  const reset = () => {
    setMonthKey(DEFAULT_MONTH_KEY);
    setTrancheInput(String(DEFAULT_TRANCHE));
  };

  const stepMonth = (delta: number) => {
    setMonthKey((k) => {
      const next = shiftMonthKey(k, delta);
      if (next < WINDOW_START) return WINDOW_START;
      if (next > WINDOW_END) return WINDOW_END;
      return next;
    });
  };

  /* Allocate the month's work value across the WPs active in that month,
     pro-rata to the selected mix. If none of the selected WPs are flagged
     for the month, fall back to every selected WP so the split still works. */
  const activeWpLabels = new Set(entry.wps);
  const selectedModules = modules
    .map((m) => {
      const pieces = m.pieces.filter((p) => set.has(p.id));
      const selectedTotal = pieces.reduce((sum, p) => sum + pieceCost(p), 0);
      return { m, pieces, selectedTotal, comps: componentTotals(pieces) };
    })
    .filter((row) => row.selectedTotal > 0);

  const flagged = selectedModules.filter((row) => activeWpLabels.has(`WP${row.m.number}`));
  const allocating = flagged.length > 0 ? flagged : selectedModules;
  const weightTotal = allocating.reduce((sum, row) => sum + row.selectedTotal, 0);

  let remaining = Math.round(tranche);
  const allocations = allocating.map((row, i) => {
    const last = i === allocating.length - 1;
    const monthly = weightTotal > 0 ? (last ? remaining : Math.round((tranche * row.selectedTotal) / weightTotal)) : 0;
    remaining -= monthly;
    return { ...row, monthly };
  });
  const activeIds = new Set(allocations.map((a) => a.m.id));
  const otherModules = selectedModules.filter((row) => !activeIds.has(row.m.id));

  const monthComponents = componentTotals(
    allocations.flatMap((a) => a.pieces),
  );
  const monthComponentsScaled = Object.fromEntries(
    COMPONENT_ORDER.map((c) => [
      c,
      weightTotal > 0 ? Math.round((monthComponents[c] / weightTotal) * tranche) : 0,
    ]),
  ) as Record<CostComponent, number>;
  const monthUnits = componentTechUnits(allocations.flatMap((a) => a.pieces));
  const totalMonthUnits = allocations.reduce(
    (sum, a) => sum + a.pieces.reduce((s, p) => s + pieceTechUnits(p), 0),
    0,
  );

  return (
    <div id="month-plan" className="month-block reveal">
      <div className="month-head">
        <div className="month-head-copy">
          <p className="eyebrow eyebrow-light">
            <CalendarDays size={14} /> Monthly module costing breakdown
          </p>
          <h3>
            {plan.label}: a {formatLakh(tranche)} tranche, <em>allocated across the modules active in the month.</em>
          </h3>
          <p>
            The programme runs December 2026–March 2027 as one four-month learning loop. Monthly work value is
            distributed across the work packages active in the month, pro-rata to the selected mix, then split into
            co-design, components &amp; build, testing &amp; training, documentation, coordination and grants. Change
            the month or the work value to recalculate the same way.
          </p>
        </div>

        <div className="month-controls" aria-label="Monthly plan controls">
          <div className="month-field">
            <label htmlFor="month-key">Month</label>
            <div className="month-month-row">
              <button
                type="button"
                className="month-step"
                onClick={() => stepMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={15} />
              </button>
              <input
                id="month-key"
                type="month"
                min={WINDOW_START}
                max={WINDOW_END}
                value={plan.key}
                onChange={(e) => {
                  if (e.target.value) setMonthKey(e.target.value);
                }}
              />
              <button
                type="button"
                className="month-step"
                onClick={() => stepMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={15} />
              </button>
            </div>
            <div className="month-window" role="group" aria-label="Programme months, December 2026 to March 2027">
              {WINDOW.map((w) => (
                <button
                  key={w.key}
                  type="button"
                  className={`month-window-chip ${plan.key === w.key ? 'is-active' : ''}`}
                  onClick={() => setMonthKey(w.key)}
                  aria-pressed={plan.key === w.key}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>
          <div className="month-field">
            <label htmlFor="month-tranche">Work value for the month (₹)</label>
            <input
              id="month-tranche"
              type="number"
              min={0}
              step={10000}
              inputMode="numeric"
              value={trancheInput}
              onChange={(e) => setTrancheInput(e.target.value)}
            />
          </div>
          <button type="button" className="month-reset" onClick={reset}>
            <RotateCcw size={12} /> Reset to Dec 2026 · ₹2 L
          </button>
        </div>
      </div>

      <div className="month-stats">
        <div>
          <span>Monthly work value</span>
          <strong>{formatINR(tranche)}</strong>
          <small>
            {formatLakh(tranche)} for {plan.label}
          </small>
        </div>
        <div>
          <span>Modules active this month</span>
          <strong>{String(allocations.length).padStart(2, '0')}</strong>
          <small>{allocations.map((a) => `WP${a.m.number}`).join(' · ') || 'No selected modules'}</small>
        </div>
        <div>
          <span>Technical engineering units</span>
          <strong>{formatTEU(totalMonthUnits)}</strong>
          <small>
            to build {allocations.length} {allocations.length === 1 ? 'module' : 'modules'} ·{' '}
            {budget.count} {budget.count === 1 ? 'deliverable' : 'deliverables'} in the {formatLakh(budget.total, 2)} mix
          </small>
        </div>
        <div>
          <span>Month in the loop</span>
          <strong>
            {String(monthIndex + 1).padStart(2, '0')} / 04
          </strong>
          <small>{entry.title}</small>
        </div>
      </div>

      <div className="month-grid">
        <div className="month-calc">
          <h4>How the monthly breakdown works</h4>
          <ol>
            <li>
              <span>Work value for {plan.label}</span>
              <b>{formatINR(tranche)}</b>
            </li>
            <li>
              <span>Work packages active in {monthChip?.label ?? plan.shortLabel}</span>
              <b>{entry.wps.join(' · ')}</b>
            </li>
            <li>
              <span>Module share of the selected mix</span>
              <b>Pro-rata to selected deliverables</b>
            </li>
            <li>
              <span>Each module’s cost &amp; technical engineering units (TEU) by sub-component</span>
              <b>Co-design · components &amp; build · testing · documentation · coordination · grants</b>
            </li>
            <li className="month-calc-result">
              <span>
                {allocations.length} module {allocations.length === 1 ? 'allocation' : 'allocations'}
              </span>
              <b>{formatINR(tranche)}</b>
            </li>
          </ol>
          <p className="month-note">
            <Info size={13} /> One technical engineering unit (TEU) = one person-day of technical design, facilitation,
            engineering, field support or documentation. Materials, local stipends, participant time and grants carry
            cost but no TEU. The monthly value is a planning envelope. It moves with the month’s active work packages
            and the deliverables selected in the calculator above. Adjust for local holidays, festivals and seasonal
            labour when scheduling.
          </p>
          {otherModules.length > 0 && (
            <p className="month-other">
              Not scheduled in {monthChip?.label ?? plan.shortLabel}:{' '}
              {otherModules.map((row) => `WP${row.m.number} ${row.m.short}`).join(', ')}.
            </p>
          )}
        </div>

        <div className="month-cal month-focus">
          <div className="month-cal-top">
            <strong>
              {monthChip?.label ?? plan.shortLabel} · {entry.title}
            </strong>
            <span>{allocations.length} modules · {formatLakh(tranche)}</span>
          </div>
          <p className="month-focus-copy">{entry.body}</p>
          <div className="month-component-summary">
            <span className="month-component-summary-label">All active modules · component split</span>
            <ComponentBreakdown
              totals={monthComponentsScaled}
              total={tranche}
              units={monthUnits}
              legendLabel={`Component split for ${plan.label}`}
            />
          </div>
        </div>
      </div>

      <div className="month-module-grid" aria-label={`Module costing breakdown for ${plan.label}`}>
        {allocations.map((row) => {
          const m = row.m;
          const scaled = Object.fromEntries(
            COMPONENT_ORDER.map((c) => [
              c,
              row.selectedTotal > 0 ? Math.round((row.comps[c] / row.selectedTotal) * row.monthly) : 0,
            ]),
          ) as Record<CostComponent, number>;
          const units = componentTechUnits(row.pieces);
          const totalUnits = row.pieces.reduce((sum, p) => sum + pieceTechUnits(p), 0);
          return (
            <article key={m.id} className="month-module-card">
              <header className="month-module-head">
                <span className="month-module-wp">WP{m.number}</span>
                <div>
                  <h4>{m.short}</h4>
                  <p>{m.title}</p>
                  <span className="month-module-units">{formatTEU(totalUnits)} to build this module</span>
                </div>
                <strong>{formatINR(row.monthly)}</strong>
              </header>

              <div className="month-module-bar">
                <ComponentBreakdown
                  totals={scaled}
                  total={row.monthly > 0 ? row.monthly : 1}
                  units={units}
                  legendLabel={`Component split for WP${m.number} in ${plan.label}`}
                />
              </div>

              <div className="month-module-deliverables">
                <span className="pj-label">Sub-components &amp; design deliverables this month</span>
                <ul>
                  {row.pieces.map((p) => {
                    const share =
                      row.selectedTotal > 0 ? Math.round((pieceCost(p) / row.selectedTotal) * row.monthly) : 0;
                    const comps = pieceComponentTotals(p);
                    const punits = pieceComponentTechUnits(p);
                    return (
                      <li key={p.id}>
                        <span className="mmd-name">
                          <b>{p.name}</b>
                          <small>
                            {COMPONENT_ORDER.filter((c) => comps[c] > 0)
                              .map(
                                (c) =>
                                  `${COMPONENT_META[c].short} ${formatINR(comps[c])}${
                                    punits[c] > 0 ? ` · ${formatTEU(punits[c])}` : ''
                                  }`,
                              )
                              .join(' · ')}
                          </small>
                        </span>
                        <span className="mmd-share">
                          <b>{formatINR(share)}</b>
                          <small>
                            this month · {formatTEU(pieceTechUnits(p))}
                          </small>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>
          );
        })}
        {allocations.length === 0 && (
          <p className="month-empty">
            No deliverables are selected in the calculator yet. Switch on a deliverable above to see the monthly module
            costing breakdown.
          </p>
        )}
      </div>
    </div>
  );
}
