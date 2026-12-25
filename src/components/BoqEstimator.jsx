import React, { useState } from 'react';
import { Calculator, Building2, IndianRupee, Check, RotateCcw, PaintRoller, ShieldCheck } from 'lucide-react';
import {
  BRAND_MATRIX,
  EXTERIOR_PAINT_OPTIONS,
  MASONRY_TYPES,
  SITE_WORKS_BENCHMARKS,
  STAGE_CASHFLOW,
  TERRACE_COATING_OPTIONS,
  calculateExteriorMaintenancePlan,
  calculateMaterialBoq,
  calculateWholeHomeInteriors,
} from '../data/boq';
import {
  COST_TIERS,
  TN_CITY_LIST,
  calculatePlanMetrics,
  formatArea,
  formatINR,
} from '../utils/units';

export default function BoqEstimator({
  plan,
  costTier,
  onCostTierChange,
  onUpdatePlot,
  boqOverrides,
  onBoqOverrideChange,
  onResetBoqOverrides,
  unitSystem,
}) {
  const [downPct, setDownPct] = useState(20);
  const [interestPct, setInterestPct] = useState(8.75);
  const [tenureYrs, setTenureYrs] = useState(15);
  const [horizonYears, setHorizonYears] = useState(5);
  const [annualTouchUp, setAnnualTouchUp] = useState(true);

  const metrics = calculatePlanMetrics(plan, costTier);
  const boq = calculateMaterialBoq(plan, metrics, boqOverrides);
  const wholeHomeInteriors = calculateWholeHomeInteriors(plan, metrics.cityMeta?.multiplier || 1, {
    excludeFlooring: true,
  });
  const maint = calculateExteriorMaintenancePlan(plan, metrics, {
    horizonYears,
    annualTouchUp,
  });

  // Standard Indian home loan EMI calculation
  const principal = boq.grandTotal * (1 - downPct / 100);
  const monthlyRate = interestPct / 12 / 100;
  const months = tenureYrs * 12;
  const emi =
    monthlyRate > 0 && months > 0
      ? (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1)
      : 0;
  const totalInterest = Math.max(0, emi * months - principal);

  return (
    <div className="guide-page">
      <div className="guide-hero">
        <div>
          <span className="pane-badge">Upgrades · Live BOQ &amp; Brand Specs</span>
          <h1 className="guide-title">Material Quantities, Coatings &amp; Brands</h1>
          <p className="guide-subtitle">
            UltraTech-style itemized material quantities calculated directly from your 2D floor plan,
            scaled to your <strong>Tamil Nadu city</strong> — including outdoor paint, terrace
            waterproofing &amp; cool-roof coatings, an annual finishing planner, 5-stage cashflow,
            Home Loan EMI, and Brick&amp;Bolt-style brand specs.
          </p>
        </div>
        <div className="guide-progress-card">
          <div className="metric-k">Combined Civil BOQ + Interiors</div>
          <div className="metric-hero-val" id="boq-hero-total">
            {formatINR(boq.grandTotal + wholeHomeInteriors.total)}
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 4 }} className="mono">
            Civil BOQ {formatINR(boq.grandTotal)} + Interiors {formatINR(wholeHomeInteriors.total)}
          </div>
        </div>
      </div>

      {/* TN City, Masonry, Exterior Paint, Terrace Coating & Package Controls */}
      <div className="guide-section-card boq-controls-bar">
        <div className="field" style={{ minWidth: 195 }}>
          <label htmlFor="boq-city-select">Tamil Nadu City / Region</label>
          <select
            id="boq-city-select"
            className="select"
            value={plan.plot.city || 'chennai'}
            onChange={(e) => onUpdatePlot({ city: e.target.value })}
          >
            {TN_CITY_LIST.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{metrics.cityMeta.note}</span>
        </div>

        <div className="field" style={{ minWidth: 180 }}>
          <label htmlFor="boq-masonry-select">Wall Masonry Type</label>
          <select
            id="boq-masonry-select"
            className="select"
            value={plan.plot.masonryType || 'aac'}
            onChange={(e) => onUpdatePlot({ masonryType: e.target.value })}
          >
            {MASONRY_TYPES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
            Updates block/brick quantity live
          </span>
        </div>

        <div className="field" style={{ minWidth: 215 }}>
          <label htmlFor="boq-ext-paint-select">Outdoor Exterior Paint</label>
          <select
            id="boq-ext-paint-select"
            className="select"
            value={plan.plot.exteriorPaintType || 'weatherproof_elastomeric'}
            onChange={(e) => onUpdatePlot({ exteriorPaintType: e.target.value })}
          >
            {EXTERIOR_PAINT_OPTIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
            {boq.extPaintMeta.warranty} warranty · repaint ~{boq.extPaintMeta.repaintYears} yrs
          </span>
        </div>

        <div className="field" style={{ minWidth: 215 }}>
          <label htmlFor="boq-terrace-select">Terrace Waterproofing / Coating</label>
          <select
            id="boq-terrace-select"
            className="select"
            value={plan.plot.terraceCoatingType || 'heat_reflective'}
            onChange={(e) => onUpdatePlot({ terraceCoatingType: e.target.value })}
          >
            {TERRACE_COATING_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
            Temp drop {boq.terraceMeta.tempDrop} · recoat ~{boq.terraceMeta.recoatYears} yrs
          </span>
        </div>

        <div className="field" style={{ minWidth: 210 }}>
          <label>Package Baseline</label>
          <div className="floor-pills">
            {Object.values(COST_TIERS).map((t) => (
              <button
                key={t.id}
                type="button"
                className={`pill-btn ${costTier === t.id ? 'active' : ''}`}
                onClick={() => onCostTierChange(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }} className="mono">
            Effective Rate: ₹{metrics.effectiveRatePerSqft.toLocaleString('en-IN')}/sq.ft
          </span>
        </div>
      </div>

      {metrics.totalBuiltUp <= 0 ? (
        <div className="guide-section-card hint-box" style={{ textAlign: 'center', padding: 28 }}>
          Add rooms in the <strong>2D / 3D Architecture Studio</strong> (or launch the <strong>Wizard</strong>)
          to automatically calculate Cement, Steel, Bricks, M-Sand, Aggregate, Exterior Paint, Terrace Coatings &amp; Labour quantities.
        </div>
      ) : (
        <>
          {/* UltraTech-Style Interactive BOQ Table */}
          <div className="guide-section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 className="section-title" style={{ margin: 0 }}>
                  <Calculator size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
                  Itemized Material Quantity &amp; BOQ Estimate
                </h2>
                <span className="pane-badge pane-badge-palm" id="boq-rate-date-badge">
                  Dec 2026 TN Market Rates
                </span>
              </div>
              {Object.keys(boqOverrides).length > 0 && (
                <button type="button" className="btn btn-sm" onClick={onResetBoqOverrides}>
                  <RotateCcw size={12} /> Reset Row Grades
                </button>
              )}
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="brief-table">
                <thead>
                  <tr>
                    <th>Resource / Material</th>
                    <th>Est. Quantity</th>
                    <th>Quality Grade</th>
                    <th>Unit Rate</th>
                    <th style={{ textAlign: 'right' }}>Est. Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {boq.items.map((it) => (
                    <tr key={it.id}>
                      <td>
                        <strong>{it.name}</strong>
                        <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{it.note}</div>
                      </td>
                      <td className="mono">
                        {it.qty.toLocaleString('en-IN')} {it.unit}
                      </td>
                      <td>
                        <select
                          className="select"
                          style={{ padding: '3px 6px', fontSize: 11, maxWidth: 115 }}
                          value={it.grade}
                          aria-label={`Grade for ${it.name}`}
                          onChange={(e) => onBoqOverrideChange(it.id, e.target.value)}
                        >
                          <option value="basic">Basic</option>
                          <option value="standard">Standard</option>
                          <option value="premium">Premium</option>
                        </select>
                      </td>
                      <td className="mono">₹{it.rate.toLocaleString('en-IN')}</td>
                      <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                        {formatINR(it.amount)}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ background: 'var(--bg-surface-warm)' }}>
                    <td colSpan={4}><strong>Construction Subtotal (Materials + Labour)</strong></td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{formatINR(boq.subtotal)}</td>
                  </tr>
                  <tr style={{ background: 'var(--bg-surface-warm)' }}>
                    <td colSpan={4}>
                      <strong>+15% Site Works, Approvals &amp; Professional Fees</strong>{' '}
                      <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>(Compound wall, sump, septic/STP, borewell, EB, CMDA/DTCP)</span>
                    </td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{formatINR(boq.siteFees)}</td>
                  </tr>
                  <tr style={{ background: 'var(--accent-terracotta-soft)' }}>
                    <td colSpan={4}><strong>Grand Total Civil + MEP + Coatings BOQ ({metrics.cityMeta.shortLabel})</strong></td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-terracotta-dark)' }}>
                      {formatINR(boq.grandTotal)}
                    </td>
                  </tr>
                  <tr style={{ background: 'var(--bg-surface-warm)' }}>
                    <td colSpan={4}>
                      <strong>+ Estimated Modular &amp; Room Interiors</strong>{' '}
                      <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>(Woodwork, kitchen, wardrobes, lighting &amp; bath fit-out across {wholeHomeInteriors.roomCount} rooms — excl. flooring already in Civil BOQ)</span>
                    </td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                      {formatINR(wholeHomeInteriors.total)}
                    </td>
                  </tr>
                  <tr style={{ background: 'var(--accent-palm-soft)' }} id="boq-combined-total-row">
                    <td colSpan={4}>
                      <strong>Combined Civil BOQ + Interiors Turnkey Total</strong>{' '}
                      <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>(Excludes land, stamp duty &amp; registration)</span>
                    </td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-palm)' }}>
                      {formatINR(boq.grandTotal + wholeHomeInteriors.total)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Itemized +15% External Site Works & Approvals Reference */}
          <div className="guide-section-card" id="site-works-breakdown">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <div>
                <h2 className="section-title" style={{ margin: 0 }}>
                  What the +15% Site Works &amp; Approvals Reserve Covers ({formatINR(boq.siteFees)})
                </h2>
                <p style={{ margin: '3px 0 0', fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                  Dec 2026 Tamil Nadu standalone ranges scaled to your{' '}
                  <strong>{plan.plot.width}&apos; × {plan.plot.depth}&apos;</strong> plot (
                  <span className="mono">{Math.round(2 * ((plan.plot.width || 0) + (plan.plot.depth || 0)))} rft</span>{' '}
                  perimeter) &amp; <span className="mono">{metrics.totalBuiltUp.toLocaleString('en-IN')} sq.ft</span> built-up.
                </p>
              </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="brief-table">
                <thead>
                  <tr>
                    <th>External / Statutory Item</th>
                    <th>2026 TN Unit Rate / Range</th>
                    <th style={{ textAlign: 'right' }}>For Your Plot (Indicative)</th>
                  </tr>
                </thead>
                <tbody>
                  {SITE_WORKS_BENCHMARKS.map((sw) => {
                    const perimeterRft = Math.round(2 * ((plan.plot.width || 0) + (plan.plot.depth || 0)));
                    let plotRange = sw.rangeLabel;
                    if (sw.kind === 'perimeter') {
                      plotRange = `${formatINR(perimeterRft * sw.minPerRft)}–${formatINR(perimeterRft * sw.maxPerRft)}`;
                    } else if (sw.kind === 'builtup') {
                      plotRange = `${formatINR(metrics.totalBuiltUp * sw.minPerSqft)}–${formatINR(metrics.totalBuiltUp * sw.maxPerSqft)}`;
                    }
                    return (
                      <tr key={sw.id}>
                        <td>
                          <strong>{sw.item}</strong>
                          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{sw.note}</div>
                        </td>
                        <td className="mono">{sw.rangeLabel}</td>
                        <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                          {plotRange}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Outdoor Paint, Terrace Coating & Annual Finishing Planner */}
          <div className="guide-section-card" id="exterior-maintenance-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
              <div>
                <h2 className="section-title" style={{ margin: 0 }}>
                  <PaintRoller size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
                  Outdoor Paint, Terrace Coating &amp; Annual Finishing Planner
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--ink-secondary)' }}>
                  Plan Day-1 facade &amp; roof protection alongside yearly pressure-wash, algae scrub,
                  pre-monsoon crack sealing, and scheduled repaint/recoat cycles.
                </p>
              </div>
              <div
                className="maint-controls-col"
                style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end', maxWidth: '100%', minWidth: 0 }}
              >
                <div
                  className="floor-pills"
                  role="group"
                  aria-label="Maintenance planning horizon"
                  style={{ flexWrap: 'wrap', maxWidth: '100%' }}
                >
                  {[1, 3, 5, 10].map((yr) => (
                    <button
                      key={yr}
                      id={`maint-horizon-${yr}`}
                      type="button"
                      className={`pill-btn ${horizonYears === yr ? 'active' : ''}`}
                      onClick={() => setHorizonYears(yr)}
                    >
                      {yr} {yr === 1 ? 'Yr' : 'Yrs'}
                    </button>
                  ))}
                </div>
                <label
                  className="autofocus-toggle"
                  style={{ fontSize: 11.5, whiteSpace: 'normal', alignItems: 'flex-start', lineHeight: 1.35, maxWidth: '100%' }}
                >
                  <input
                    id="maint-annual-toggle"
                    type="checkbox"
                    checked={annualTouchUp}
                    onChange={(e) => setAnnualTouchUp(e.target.checked)}
                    style={{ marginTop: 2, flexShrink: 0 }}
                  />
                  <span>Include annual pressure wash, algae scrub &amp; monsoon crack-seal every year</span>
                </label>
              </div>
            </div>

            <div className="maint-kpi-grid">
              <div className="maint-kpi-card">
                <div className="metric-k">Exterior Wall &amp; Terrace Areas</div>
                <div className="maint-kpi-val mono">
                  {formatArea(boq.exteriorWallSqft, unitSystem)}
                </div>
                <div className="maint-kpi-sub">
                  Terrace slab: <strong>{formatArea(boq.terraceSqft, unitSystem)}</strong>
                </div>
              </div>
              <div className="maint-kpi-card">
                <div className="metric-k">Day-1 Outdoor + Terrace Cost</div>
                <div className="maint-kpi-val mono">
                  {formatINR(maint.initialPaintCost + maint.initialTerraceCost)}
                </div>
                <div className="maint-kpi-sub">
                  Paint {formatINR(maint.initialPaintCost)} · Terrace {formatINR(maint.initialTerraceCost)}
                </div>
              </div>
              <div className="maint-kpi-card">
                <div className="metric-k">Annual Finishing Reserve</div>
                <div className="maint-kpi-val mono" style={{ color: 'var(--accent-palm)' }}>
                  {formatINR(maint.avgAnnualReserve)}/yr
                </div>
                <div className="maint-kpi-sub mono">
                  ~₹{Math.round(maint.avgAnnualReserve / 12).toLocaleString('en-IN')}/mo sinking fund
                </div>
              </div>
              <div className="maint-kpi-card">
                <div className="metric-k">{horizonYears}-Year Total Lifecycle</div>
                <div className="maint-kpi-val mono" style={{ color: 'var(--accent-terracotta-dark)' }}>
                  {formatINR(maint.totalLifecycleCost)}
                </div>
                <div className="maint-kpi-sub">
                  Upkeep over {horizonYears} yrs: {formatINR(maint.totalUpkeepOverHorizon)}
                </div>
              </div>
            </div>

            <div className="anatomy-layout" style={{ marginTop: 14 }}>
              <div>
                <h3 className="section-title" style={{ fontSize: 13, marginBottom: 8 }}>
                  Year-by-Year Exterior &amp; Terrace Finishing Schedule
                </h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="brief-table">
                    <thead>
                      <tr>
                        <th>Year</th>
                        <th>Scheduled Work</th>
                        <th style={{ textAlign: 'right' }}>Outdoor Paint</th>
                        <th style={{ textAlign: 'right' }}>Terrace</th>
                        <th style={{ textAlign: 'right' }}>Year Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {maint.yearlySchedule.map((row) => (
                        <tr
                          key={row.year}
                          className={row.isPaintRecoat || row.isTerraceRecoat ? 'maint-year-recoat' : ''}
                        >
                          <td className="mono"><strong>Yr {row.year}</strong></td>
                          <td style={{ fontSize: 11.5 }}>
                            {row.actionLabel}
                          </td>
                          <td className="mono" style={{ textAlign: 'right' }}>
                            {formatINR(row.paintCost)}
                          </td>
                          <td className="mono" style={{ textAlign: 'right' }}>
                            {formatINR(row.terraceCost)}
                          </td>
                          <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>
                            {formatINR(row.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="section-title" style={{ fontSize: 13, marginBottom: 8 }}>
                  <ShieldCheck size={14} style={{ verticalAlign: -2, marginRight: 5 }} />
                  Outdoor Paint 10-Year Total Cost Comparison
                </h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="brief-table">
                    <thead>
                      <tr>
                        <th>Paint System</th>
                        <th>Cycle</th>
                        <th style={{ textAlign: 'right' }}>Day-1</th>
                        <th style={{ textAlign: 'right' }}>10-Yr Total</th>
                        <th style={{ textAlign: 'right' }}>Avg/Yr</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {maint.paintComparison10Yr.map((opt) => {
                        const isActive = (plan.plot.exteriorPaintType || 'weatherproof_elastomeric') === opt.id;
                        return (
                          <tr key={opt.id} className={isActive ? 'maint-year-active' : ''}>
                            <td>
                              <strong>{opt.shortLabel}</strong>
                              <div style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
                                {opt.warranty} · {opt.repaintCount} repaint{opt.repaintCount === 1 ? '' : 's'}
                              </div>
                            </td>
                            <td className="mono">{opt.repaintYears} yrs</td>
                            <td className="mono" style={{ textAlign: 'right' }}>{formatINR(opt.initialCost)}</td>
                            <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{formatINR(opt.tenYearTotal)}</td>
                            <td className="mono" style={{ textAlign: 'right' }}>{formatINR(opt.avgPerYear)}</td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                id={`pick-ext-paint-${opt.id}`}
                                type="button"
                                className={`btn btn-sm ${isActive ? 'btn-palm' : ''}`}
                                style={{ padding: '2px 8px', fontSize: 10 }}
                                onClick={() => onUpdatePlot({ exteriorPaintType: opt.id })}
                              >
                                {isActive ? <><Check size={10} /> Active</> : 'Use'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Stage Cashflow + Home Loan EMI Calculator */}
          <div className="anatomy-layout">
            <div className="guide-section-card">
              <h2 className="section-title" style={{ marginBottom: 12 }}>
                <IndianRupee size={15} style={{ verticalAlign: -2, marginRight: 5 }} />
                5-Stage Contractor Payment Cashflow
              </h2>
              <div className="checklist-stack" style={{ gap: 10 }}>
                {STAGE_CASHFLOW.map((st) => {
                  const amt = boq.grandTotal * st.pct;
                  return (
                    <div key={st.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
                        <strong>{st.stage} ({Math.round(st.pct * 100)}%)</strong>
                        <span className="mono" style={{ fontWeight: 700 }}>{formatINR(amt)}</span>
                      </div>
                      <div className="cost-bar" style={{ height: 8 }}>
                        <div className="cost-bar-civil" style={{ width: `${st.pct * 100 * 2.5}%`, maxWidth: '100%' }} />
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 2 }}>{st.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="guide-section-card">
              <h2 className="section-title" style={{ marginBottom: 12 }}>
                Home Loan EMI Estimator (India)
              </h2>
              <div className="emi-hero">
                <div className="metric-k">Estimated Monthly EMI</div>
                <div className="cost-total" style={{ color: 'var(--accent-palm)' }}>
                  ₹{Math.round(emi).toLocaleString('en-IN')} / mo
                </div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--ink-secondary)' }}>
                  Down Payment: {formatINR(boq.grandTotal - principal)} · Loan: {formatINR(principal)} · Interest: {formatINR(totalInterest)}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 4 }}>
                  Loan base: Civil BOQ ({formatINR(boq.grandTotal)}) — Indian bank construction loans fund civil structure &amp; site works; interiors are typically self-funded or top-up.
                </div>
              </div>

              <div className="emi-sliders">
                <div className="field">
                  <label>Down Payment: <strong className="mono">{downPct}%</strong></label>
                  <input
                    id="emi-down-slider"
                    type="range"
                    min="10"
                    max="50"
                    step="5"
                    value={downPct}
                    onChange={(e) => setDownPct(Number(e.target.value))}
                  />
                </div>
                <div className="field">
                  <label>Interest Rate: <strong className="mono">{interestPct.toFixed(2)}% p.a.</strong></label>
                  <input
                    id="emi-rate-slider"
                    type="range"
                    min="7.5"
                    max="11.5"
                    step="0.25"
                    value={interestPct}
                    onChange={(e) => setInterestPct(Number(e.target.value))}
                  />
                </div>
                <div className="field">
                  <label>Tenure: <strong className="mono">{tenureYrs} Years</strong></label>
                  <input
                    id="emi-tenure-slider"
                    type="range"
                    min="5"
                    max="25"
                    step="1"
                    value={tenureYrs}
                    onChange={(e) => setTenureYrs(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Brick&Bolt-Style Brand & Package Matrix */}
      <div className="guide-section-card">
        <h2 className="section-title" style={{ marginBottom: 10 }}>
          <Building2 size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
          Tamil Nadu Brand &amp; Package Specification Matrix
        </h2>
        <p style={{ marginTop: 0, fontSize: 12, color: 'var(--ink-secondary)' }}>
          Pick your package below — the selected column automatically prints inside your{' '}
          <strong>Architect Vision Brief</strong> so contractors cannot swap in inferior brands.
        </p>

        <div style={{ overflowX: 'auto' }}>
          <table className="brief-table brand-matrix-table">
            <thead>
              <tr>
                <th style={{ width: '22%' }}>Category</th>
                {['economy', 'standard', 'premium'].map((tid) => (
                  <th
                    key={tid}
                    className={costTier === tid ? 'brand-col-active' : ''}
                    style={{ width: '26%' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <span>{COST_TIERS[tid].label}</span>
                      <button
                        id={`select-brand-tier-${tid}`}
                        type="button"
                        className={`btn btn-sm ${costTier === tid ? 'btn-palm' : ''}`}
                        style={{ padding: '2px 7px', fontSize: 10 }}
                        onClick={() => onCostTierChange(tid)}
                      >
                        {costTier === tid ? <><Check size={10} /> Active</> : 'Select'}
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BRAND_MATRIX.map((row) => (
                <tr key={row.category}>
                  <td><strong>{row.category}</strong></td>
                  <td className={costTier === 'economy' ? 'brand-col-active' : ''}>{row.economy}</td>
                  <td className={costTier === 'standard' ? 'brand-col-active' : ''}>{row.standard}</td>
                  <td className={costTier === 'premium' ? 'brand-col-active' : ''}>{row.premium}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
