import React, { useState } from 'react';
import { CheckSquare, Square, Layers, Calendar, ShieldCheck } from 'lucide-react';
import {
  HOUSE_LAYERS,
  MASONRY_COMPARISON,
  FIVE_YEAR_ROADMAP,
  SOIL_SBC_REFERENCE,
  TN_ARCHITECT_FEES,
} from '../data/curriculum';
import { calculatePlanMetrics, formatINR } from '../utils/units';

export default function BuildGuide({ checkedItems, onToggleCheck, plan, costTier = 'standard' }) {
  const [selectedLayerId, setSelectedLayerId] = useState('rcc_frame');
  const layer = HOUSE_LAYERS.find((l) => l.id === selectedLayerId) || HOUSE_LAYERS[0];
  const metrics = plan ? calculatePlanMetrics(plan, costTier) : null;
  const activeSoilId = plan?.plot?.siteBrief?.soilType || 'red_earth';
  const builtUp = metrics?.totalBuiltUp || 1200;

  const totalChecks =
    HOUSE_LAYERS.reduce((sum, l) => sum + l.checklist.length, 0) +
    FIVE_YEAR_ROADMAP.reduce((sum, y) => sum + y.milestones.length, 0);
  const doneChecks = Object.entries(checkedItems).filter(
    ([k, v]) => Boolean(v) && !k.startsWith('int_')
  ).length;

  return (
    <div className="guide-page">
      <div className="guide-hero">
        <div>
          <span className="pane-badge pane-badge-palm">Phase 2 · Tamil Nadu Guide</span>
          <h1 className="guide-title">Build Your Home From Scratch</h1>
          <p className="guide-subtitle">
            Click any layer of the South Indian house cross-section to learn what gets built, which
            Indian materials &amp; IS codes are used, typical civil cost share, and what to check on
            site before paying your contractor.
          </p>
        </div>
        <div className="guide-progress-card">
          <div className="metric-k">Learning &amp; Site Checklist</div>
          <div className="metric-hero-val">
            {doneChecks} / {totalChecks}
          </div>
          <div className="cost-bar" style={{ marginTop: 6 }}>
            <div
              className="cost-bar-interior"
              style={{ width: `${Math.round((doneChecks / Math.max(1, totalChecks)) * 100)}%` }}
            />
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 4 }}>
            Saved automatically in browser
          </div>
        </div>
      </div>

      {/* Interactive House Anatomy Explorer */}
      <div className="anatomy-layout">
        <div className="anatomy-diagram-card">
          <div className="section-label" style={{ marginBottom: 10 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Layers size={12} /> Interactive House Anatomy (Soil → Terrace)
            </span>
          </div>

          <svg viewBox="0 0 360 348" className="anatomy-svg" aria-label="House cross-section diagram">
            {/* Sky backdrop */}
            <rect x="0" y="0" width="360" height="278" fill="#f5efe3" rx="10" />
            <circle cx="322" cy="30" r="15" fill="#f2c96b" opacity="0.88" />
            <text x="322" y="33" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#6b4a0d" fontFamily="JetBrains Mono, monospace">
              SUN
            </text>

            {/* Layer 7: Plaster, Paint & Handover (Top/Outer Finish Coat) */}
            <g className={`anatomy-hit ${selectedLayerId === 'finishes' ? 'active' : ''}`} onClick={() => setSelectedLayerId('finishes')}>
              <rect x="44" y="22" width="248" height="28" rx="3" fill="#b88635" />
              <text x="168" y="40" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#fff">
                7. Plastering, Putty, Paint &amp; Snag-List
              </text>
            </g>

            {/* Layer 5: Roof, Cooling & Water */}
            <g className={`anatomy-hit ${selectedLayerId === 'roof_water' ? 'active' : ''}`} onClick={() => setSelectedLayerId('roof_water')}>
              <rect x="44" y="54" width="248" height="30" rx="2" fill="#2f664f" />
              <rect x="296" y="44" width="36" height="40" rx="3" fill="#e6e2d8" stroke="#2f664f" strokeWidth="2" />
              <text x="314" y="68" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1e2420" fontFamily="JetBrains Mono, monospace">OHT</text>
              <text x="168" y="73" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#fff">
                5. Cool-Roof, Waterproofing &amp; RWH
              </text>
            </g>

            {/* Layer 6: MEP & Openings */}
            <g className={`anatomy-hit ${selectedLayerId === 'mep_openings' ? 'active' : ''}`} onClick={() => setSelectedLayerId('mep_openings')}>
              <rect x="52" y="88" width="232" height="38" fill="#3c7e96" />
              <rect x="60" y="96" width="22" height="22" rx="2" fill="#d8edf4" stroke="#fff" strokeWidth="1.5" />
              <rect x="254" y="96" width="22" height="22" rx="2" fill="#d8edf4" stroke="#fff" strokeWidth="1.5" />
              <text x="168" y="111" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff">
                6. CPVC · 3-Phase EB · Windows
              </text>
            </g>

            {/* Layer 4: Walls & Masonry */}
            <g className={`anatomy-hit ${selectedLayerId === 'walls' ? 'active' : ''}`} onClick={() => setSelectedLayerId('walls')}>
              <rect x="52" y="130" width="232" height="44" fill="#b85032" />
              <line x1="52" y1="145" x2="284" y2="145" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
              <line x1="52" y1="160" x2="284" y2="160" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
              <text x="168" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                4. Walls: AAC vs Red Brick (9&quot; / 4.5&quot;)
              </text>
            </g>

            {/* Layer 3: RCC Structural Frame */}
            <g className={`anatomy-hit ${selectedLayerId === 'rcc_frame' ? 'active' : ''}`} onClick={() => setSelectedLayerId('rcc_frame')}>
              <rect x="44" y="178" width="248" height="34" fill="#5e6461" />
              <text x="168" y="199" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                3. RCC Frame · Fe500D · OPC/PPC
              </text>
            </g>

            {/* Ground Line */}
            <line x1="0" y1="218" x2="360" y2="218" stroke="#2f664f" strokeWidth="3" />
            <text x="352" y="213" textAnchor="end" fontSize="7" fontWeight="700" fill="#2f664f" fontFamily="JetBrains Mono, monospace">
              ROAD LEVEL
            </text>

            {/* Layer 2: Foundation & Plinth */}
            <g className={`anatomy-hit ${selectedLayerId === 'foundation' ? 'active' : ''}`} onClick={() => setSelectedLayerId('foundation')}>
              <rect x="40" y="222" width="256" height="44" rx="2" fill="#735a42" />
              <rect x="64" y="266" width="48" height="14" fill="#5c4733" />
              <rect x="224" y="266" width="48" height="14" fill="#5c4733" />
              <text x="168" y="248" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#fff">
                2. Plinth, Footing, Anti-Termite &amp; DPC
              </text>
            </g>

            {/* Layer 1: Soil, Land & Legal */}
            <g className={`anatomy-hit ${selectedLayerId === 'land_legal' ? 'active' : ''}`} onClick={() => setSelectedLayerId('land_legal')}>
              <rect x="0" y="284" width="360" height="60" rx="10" fill="#8f6c49" />
              <text x="180" y="311" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#fff">
                1. Soil Test · Patta / FMB / EC · DTCP / CMDA
              </text>
              <text x="180" y="328" textAnchor="middle" fontSize="8.2" fill="rgba(255,255,255,0.88)" fontFamily="JetBrains Mono, monospace">
                Verify Before Drawing Line 1
              </text>
            </g>
          </svg>

          <div className="layer-pill-strip">
            {HOUSE_LAYERS.map((l) => (
              <button
                key={l.id}
                id={`layer-btn-${l.id}`}
                type="button"
                className={`layer-pill ${selectedLayerId === l.id ? 'active' : ''}`}
                onClick={() => setSelectedLayerId(l.id)}
              >
                <span className="layer-dot" style={{ background: l.color }} />
                {l.order}. {l.shortTitle}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Layer Detail Panel */}
        <div className="anatomy-detail-card">
          <div className="detail-header">
            <div>
              <span className="detail-kicker" style={{ color: layer.color }}>
                Stage {layer.order} of 7 · {layer.costShare}
              </span>
              <h2>{layer.title}</h2>
            </div>
          </div>

          <p className="detail-summary">{layer.summary}</p>
          <div className="hint-box hint-box-palm" style={{ marginBottom: 14 }}>
            <strong>Why it matters in Tamil Nadu:</strong> {layer.whyTN}
          </div>

          <div className="detail-block">
            <h3>Key Indian Materials &amp; IS Codes</h3>
            <div className="spec-list">
              {layer.materials.map((m, idx) => (
                <div className="spec-row" key={idx}>
                  <span className="spec-name">{m.name}</span>
                  <span className="spec-desc">{m.spec}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="detail-block">
            <h3>
              <ShieldCheck size={14} style={{ verticalAlign: -2, marginRight: 5 }} />
              Contractor Site-Check Checklist
            </h3>
            <div className="checklist-stack">
              {layer.checklist.map((item) => {
                const checked = Boolean(checkedItems[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`checklist-row ${checked ? 'checked' : ''}`}
                    onClick={() => onToggleCheck(item.id)}
                  >
                    {checked ? (
                      <CheckSquare size={16} color="#2f664f" style={{ flexShrink: 0 }} />
                    ) : (
                      <Square size={16} color="#7b837d" style={{ flexShrink: 0 }} />
                    )}
                    <span>{item.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Masonry Comparison Matrix */}
      <div className="guide-section-card">
        <h2 className="section-title" style={{ marginBottom: 10 }}>
          Tamil Nadu Wall Masonry Comparison (Summer Cooling vs. Cost)
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="brief-table">
            <thead>
              <tr>
                <th>Material</th>
                <th>TN Summer Heat</th>
                <th>Cost</th>
                <th>Strength / Role</th>
                <th>Plastering</th>
                <th>Best Used For</th>
              </tr>
            </thead>
            <tbody>
              {MASONRY_COMPARISON.map((row) => (
                <tr key={row.material}>
                  <td><strong>{row.material}</strong></td>
                  <td>{row.summerHeat}</td>
                  <td>{row.cost}</td>
                  <td>{row.strength}</td>
                  <td>{row.plaster}</td>
                  <td>{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tamil Nadu Soil SBC (kN/m²) & Architect Fee Benchmarks */}
      <div className="guide-section-card" id="sbc-fee-card">
        <div className="anatomy-layout">
          <div>
            <h2 className="section-title" style={{ marginBottom: 6 }}>
              <ShieldCheck size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
              Tamil Nadu Soil SBC (kN/m²) &amp; Footing Guide
            </h2>
            <p style={{ margin: '0 0 10px', fontSize: 11.5, color: 'var(--ink-secondary)' }}>
              IS:456 structural designs default to <strong>225 kN/m²</strong> if untested — always run a
              borehole SPT soil test before excavation. Your active plot soil is highlighted below.
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table className="brief-table">
                <thead>
                  <tr>
                    <th>Soil Type</th>
                    <th>Typical SBC</th>
                    <th>Footing Type</th>
                  </tr>
                </thead>
                <tbody>
                  {SOIL_SBC_REFERENCE.map((row) => {
                    const isActive = row.id === activeSoilId;
                    return (
                      <tr key={row.id} className={isActive ? 'maint-year-active' : ''}>
                        <td>
                          <strong>{row.label}</strong>
                          {isActive && (
                            <span style={{ marginLeft: 6, fontSize: 9.5, color: 'var(--accent-palm)', fontWeight: 700 }}>
                              ACTIVE
                            </span>
                          )}
                          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{row.note}</div>
                        </td>
                        <td className="mono" style={{ whiteSpace: 'nowrap' }}>{row.sbc}</td>
                        <td style={{ fontSize: 11.5 }}>{row.footing}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="section-title" style={{ marginBottom: 6 }}>
              TN Architect &amp; Engineering Fee Benchmarks
            </h2>
            <p style={{ margin: '0 0 10px', fontSize: 11.5, color: 'var(--ink-secondary)' }}>
              Indicative fee ranges scaled to your current built-up area of{' '}
              <strong className="mono">{Math.round(builtUp).toLocaleString('en-IN')} sq.ft</strong> so you
              can benchmark quotes fairly.
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table className="brief-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Unit Rate</th>
                    <th>Est. for Plan</th>
                  </tr>
                </thead>
                <tbody>
                  {TN_ARCHITECT_FEES.map((fee) => {
                    const low = fee.kind === 'per_sqft' ? fee.min * builtUp : fee.min;
                    const high = fee.kind === 'per_sqft' ? fee.max * builtUp : fee.max;
                    return (
                      <tr key={fee.id}>
                        <td>
                          <strong>{fee.service}</strong>
                          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                            {fee.timeline} · {fee.note}
                          </div>
                        </td>
                        <td className="mono" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>{fee.rateLabel}</td>
                        <td className="mono" style={{ fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {formatINR(low)} – {formatINR(high)}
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

      {/* 5-Year Personal Build Roadmap */}
      <div className="guide-section-card">
        <h2 className="section-title" style={{ marginBottom: 12 }}>
          <Calendar size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
          Personal 5-Year Home Building Roadmap
        </h2>
        <div className="roadmap-grid">
          {FIVE_YEAR_ROADMAP.map((yr) => (
            <div className="roadmap-col" key={yr.phase}>
              <div className="roadmap-year">{yr.phase}</div>
              <div className="roadmap-heading">{yr.title}</div>
              <div className="checklist-stack">
                {yr.milestones.map((m) => {
                  const checked = Boolean(checkedItems[m.id]);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className={`checklist-row compact ${checked ? 'checked' : ''}`}
                      onClick={() => onToggleCheck(m.id)}
                    >
                      {checked ? (
                        <CheckSquare size={14} color="#2f664f" style={{ flexShrink: 0 }} />
                      ) : (
                        <Square size={14} color="#7b837d" style={{ flexShrink: 0 }} />
                      )}
                      <span>{m.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
