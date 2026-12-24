import React, { useState } from 'react';
import { Calculator, Building2, IndianRupee, Check, RotateCcw } from 'lucide-react';
import {
  BRAND_MATRIX,
  MASONRY_TYPES,
  STAGE_CASHFLOW,
  calculateMaterialBoq,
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

  const metrics = calculatePlanMetrics(plan, costTier);
  const boq = calculateMaterialBoq(plan, metrics, boqOverrides);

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
          <h1 className="guide-title">Material Quantities, City Rates &amp; Brands</h1>
          <p className="guide-subtitle">
            UltraTech-style itemized material quantities calculated directly from your 2D floor plan,
            scaled to your <strong>Tamil Nadu city</strong> — paired with a 5-stage payment schedule,
            Home Loan EMI calculator, and Brick&amp;Bolt-style brand specifications matrix.
          </p>
        </div>
        <div className="guide-progress-card">
          <div className="metric-k">Live BOQ Total (+15% Site/Fees)</div>
          <div className="metric-hero-val">{formatINR(boq.grandTotal)}</div>
          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 4 }} className="mono">
            {metrics.cityMeta.shortLabel} · Built-Up {formatArea(metrics.totalBuiltUp, unitSystem)}
          </div>
        </div>
      </div>

      {/* TN City, Masonry & Package Controls */}
      <div className="guide-section-card boq-controls-bar">
        <div className="field" style={{ minWidth: 220 }}>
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

        <div className="field" style={{ minWidth: 200 }}>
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

        <div className="field" style={{ minWidth: 220 }}>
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
          to automatically calculate Cement, Steel, Bricks, M-Sand, Aggregate, Paint &amp; Labour quantities.
        </div>
      ) : (
        <>
          {/* UltraTech-Style Interactive BOQ Table */}
          <div className="guide-section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <h2 className="section-title" style={{ margin: 0 }}>
                <Calculator size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
                Itemized Material Quantity &amp; BOQ Estimate
              </h2>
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
                    <td colSpan={4}><strong>Grand Total All-In Turnkey Budget ({metrics.cityMeta.shortLabel})</strong></td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-terracotta-dark)' }}>
                      {formatINR(boq.grandTotal)}
                    </td>
                  </tr>
                </tbody>
              </table>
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
