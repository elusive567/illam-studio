import React, { useState } from 'react';
import { CheckSquare, Square, Layers, Calendar, ShieldCheck } from 'lucide-react';
import { HOUSE_LAYERS, MASONRY_COMPARISON, FIVE_YEAR_ROADMAP } from '../data/curriculum';

export default function BuildGuide({ checkedItems, onToggleCheck }) {
  const [selectedLayerId, setSelectedLayerId] = useState('rcc_frame');
  const layer = HOUSE_LAYERS.find((l) => l.id === selectedLayerId) || HOUSE_LAYERS[0];

  const totalChecks =
    HOUSE_LAYERS.reduce((sum, l) => sum + l.checklist.length, 0) +
    FIVE_YEAR_ROADMAP.reduce((sum, y) => sum + y.milestones.length, 0);
  const doneChecks = Object.values(checkedItems).filter(Boolean).length;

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

          <svg viewBox="0 0 360 390" className="anatomy-svg" aria-label="House cross-section diagram">
            {/* Sky backdrop */}
            <rect x="0" y="0" width="360" height="315" fill="#f5efe3" rx="10" />
            {/* Sun indicator */}
            <circle cx="315" cy="40" r="18" fill="#f2c96b" opacity="0.85" />
            <text x="315" y="43" textAnchor="middle" fontSize="8" fontWeight="700" fill="#6b4a0d" fontFamily="JetBrains Mono, monospace">
              TN SUN
            </text>

            {/* Layer 5: Roof, Cooling & Water */}
            <g className={`anatomy-hit ${selectedLayerId === 'roof_water' ? 'active' : ''}`} onClick={() => setSelectedLayerId('roof_water')}>
              <rect x="52" y="64" width="246" height="30" rx="3" fill="#2f664f" />
              <rect x="238" y="34" width="34" height="30" rx="2" fill="#e6e2d8" stroke="#2f664f" strokeWidth="2" />
              <text x="255" y="53" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1e2420" fontFamily="JetBrains Mono, monospace">OHT</text>
              <text x="148" y="83" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                5. Cool-Roof, Waterproofing &amp; RWH
              </text>
            </g>

            {/* Layer 7: Plaster & Finishes (outer band) */}
            <g className={`anatomy-hit ${selectedLayerId === 'finishes' ? 'active' : ''}`} onClick={() => setSelectedLayerId('finishes')}>
              <rect x="46" y="94" width="258" height="30" rx="2" fill="#b88635" />
              <text x="175" y="113" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                7. Plastering, Putty, Paint &amp; Snag-List
              </text>
            </g>

            {/* Layer 6: MEP & Openings */}
            <g className={`anatomy-hit ${selectedLayerId === 'mep_openings' ? 'active' : ''}`} onClick={() => setSelectedLayerId('mep_openings')}>
              <rect x="56" y="124" width="238" height="44" fill="#3c7e96" />
              <rect x="64" y="133" width="22" height="24" rx="2" fill="#d8edf4" stroke="#fff" strokeWidth="1.5" />
              <rect x="264" y="133" width="22" height="24" rx="2" fill="#d8edf4" stroke="#fff" strokeWidth="1.5" />
              <text x="175" y="149" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff">
                6. CPVC · 3-Phase EB · Windows
              </text>
            </g>

            {/* Layer 4: Walls & Masonry */}
            <g className={`anatomy-hit ${selectedLayerId === 'walls' ? 'active' : ''}`} onClick={() => setSelectedLayerId('walls')}>
              <rect x="56" y="168" width="238" height="50" fill="#b85032" />
              <line x1="56" y1="184" x2="294" y2="184" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
              <line x1="56" y1="201" x2="294" y2="201" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
              <text x="175" y="197" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">
                4. Walls: AAC vs Red Brick (9&quot; / 4.5&quot;)
              </text>
            </g>

            {/* Layer 3: RCC Structural Frame */}
            <g className={`anatomy-hit ${selectedLayerId === 'rcc_frame' ? 'active' : ''}`} onClick={() => setSelectedLayerId('rcc_frame')}>
              <rect x="46" y="218" width="258" height="34" fill="#5e6461" />
              <rect x="64" y="94" width="12" height="158" fill="#5e6461" opacity="0.55" />
              <rect x="274" y="94" width="12" height="158" fill="#5e6461" opacity="0.55" />
              <text x="175" y="239" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                3. RCC Frame · Fe500D · OPC/PPC
              </text>
            </g>

            {/* Ground Line */}
            <line x1="0" y1="262" x2="360" y2="262" stroke="#2f664f" strokeWidth="3" />
            <text x="12" y="257" fontSize="7.5" fontWeight="700" fill="#2f664f" fontFamily="JetBrains Mono, monospace">
              ROAD / GROUND LEVEL
            </text>

            {/* Layer 2: Foundation & Plinth */}
            <g className={`anatomy-hit ${selectedLayerId === 'foundation' ? 'active' : ''}`} onClick={() => setSelectedLayerId('foundation')}>
              <rect x="42" y="252" width="266" height="54" rx="2" fill="#735a42" />
              <rect x="70" y="306" width="52" height="18" fill="#5c4733" />
              <rect x="228" y="306" width="52" height="18" fill="#5c4733" />
              <text x="175" y="283" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                2. Plinth, Footing, Anti-Termite &amp; DPC
              </text>
            </g>

            {/* Layer 1: Soil, Land & Legal */}
            <g className={`anatomy-hit ${selectedLayerId === 'land_legal' ? 'active' : ''}`} onClick={() => setSelectedLayerId('land_legal')}>
              <rect x="0" y="324" width="360" height="66" rx="10" fill="#8f6c49" />
              <text x="180" y="355" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">
                1. Soil Test · Patta / FMB / EC · DTCP / CMDA
              </text>
              <text x="180" y="372" textAnchor="middle" fontSize="8.5" fill="rgba(255,255,255,0.85)" fontFamily="JetBrains Mono, monospace">
                Start Here Before Drawing Line 1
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
