import React, { useState } from 'react';
import { X, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { TEMPLATES, getTemplatePlan } from '../data/templates';
import {
  COST_TIERS,
  TN_CITIES,
  TN_CITY_LIST,
  calculatePlanMetrics,
  formatINR,
  sqftToCents,
  sqftToGrounds,
} from '../utils/units';

const PLOT_PRESETS = [
  { id: '20x40', w: 20, d: 40, facing: 'N', tpl: 'tn_20x40_compact', label: "20' × 40'", note: '1.84 Cents · North' },
  { id: '25x50', w: 25, d: 50, facing: 'S', tpl: 'tn_25x50_south', label: "25' × 50'", note: '2.87 Cents · South' },
  { id: '30x40', w: 30, d: 40, facing: 'E', tpl: 'tn_30x40_duplex', label: "30' × 40'", note: '2.75 Cents · East' },
  { id: '30x50', w: 30, d: 50, facing: 'W', tpl: 'tn_30x50_west', label: "30' × 50'", note: '3.44 Cents · West' },
  { id: '35x50', w: 35, d: 50, facing: 'E', tpl: 'tn_35x50_chettinad', label: "35' × 50'", note: '4.02 Cents · Courtyard' },
  { id: '40x60', w: 40, d: 60, facing: 'N', tpl: 'tn_40x60_mutram', label: "40' × 60'", note: '5.51 Cents · 1.0 Ground' },
];

export default function StartWizardModal({ onClose, onLaunch }) {
  const [step, setStep] = useState(1);
  const [city, setCity] = useState('chennai');
  const [width, setWidth] = useState(30);
  const [depth, setDepth] = useState(40);
  const [roadFacing, setRoadFacing] = useState('E');
  const [roadWidthFt, setRoadWidthFt] = useState(30);
  const [floors, setFloors] = useState(2);
  const [costTier, setCostTier] = useState('standard');
  const [templateId, setTemplateId] = useState('tn_30x40_duplex');
  const [facingFilter, setFacingFilter] = useState('all');

  const plotArea = width * depth;
  const previewPlan = getTemplatePlan(templateId);
  previewPlan.plot.city = city;
  previewPlan.plot.roadFacing = roadFacing;
  previewPlan.plot.roadWidthFt = roadWidthFt;
  previewPlan.plot.floors = Math.max(1, floors);
  if (templateId === 'blank_30x40') {
    previewPlan.plot.width = width;
    previewPlan.plot.depth = depth;
  }
  const metrics = calculatePlanMetrics(previewPlan, costTier);
  const cityMeta = TN_CITIES[city] || TN_CITIES.chennai;

  const filteredTemplates = TEMPLATES.filter(
    (tpl) => facingFilter === 'all' || tpl.id === 'blank_30x40' || tpl.plan.plot.roadFacing === facingFilter
  );

  const handleFinish = () => {
    const built = getTemplatePlan(templateId);
    built.plot.city = city;
    built.plot.roadFacing = roadFacing;
    built.plot.roadWidthFt = roadWidthFt;
    built.plot.floors = templateId === 'tn_35x50_chettinad' ? 1 : floors;
    if (templateId === 'blank_30x40') {
      built.plot.width = width;
      built.plot.depth = depth;
    }
    built.title = `${built.plot.width}×${built.plot.depth} ${cityMeta.shortLabel} Home`;
    onLaunch({ plan: built, templateId, costTier });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Start My Home Wizard">
      <div className="brief-modal" style={{ maxWidth: 680 }}>
        <div className="brief-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={16} color="#b85032" />
            <h2>60-Second &quot;Start My Home&quot; Wizard</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close wizard">
            <X size={16} />
          </button>
        </div>

        <div className="wizard-steps-bar">
          {[
            { n: 1, label: 'Plot & City' },
            { n: 2, label: 'Floors & Budget' },
            { n: 3, label: 'Home Style' },
            { n: 4, label: 'Summary' },
          ].map((s) => (
            <div key={s.n} className={`wizard-step-pill ${step === s.n ? 'active' : step > s.n ? 'done' : ''}`}>
              <span>{s.n}</span> {s.label}
            </div>
          ))}
        </div>

        <div className="wizard-body">
          {step === 1 && (
            <div className="wizard-panel">
              <h3>Where in Tamil Nadu &amp; what plot size?</h3>
              <div className="field">
                <label htmlFor="wiz-city-select">Tamil Nadu City / Region (adjusts labour &amp; material rates)</label>
                <select
                  id="wiz-city-select"
                  className="select"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                >
                  {TN_CITY_LIST.map((c) => (
                    <option key={c.id} value={c.id}>{c.label} — {c.note}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Common Plot Sizes (Indian Units)</label>
                <div className="wizard-card-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                  {PLOT_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      id={`wiz-preset-${p.id}`}
                      type="button"
                      className={`wizard-choice ${width === p.w && depth === p.d ? 'active' : ''}`}
                      onClick={() => {
                        setWidth(p.w);
                        setDepth(p.d);
                        setRoadFacing(p.facing);
                        setTemplateId(p.tpl);
                      }}
                    >
                      <strong>{p.label}</strong>
                      <span>{p.note}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="field-grid">
                <div className="field">
                  <label>Custom Width (ft)</label>
                  <input className="input input-mono" type="number" min="18" max="120" value={width} onChange={(e) => setWidth(Number(e.target.value) || 30)} />
                </div>
                <div className="field">
                  <label>Custom Depth (ft)</label>
                  <input className="input input-mono" type="number" min="20" max="150" value={depth} onChange={(e) => setDepth(Number(e.target.value) || 40)} />
                </div>
              </div>

              <div className="field">
                <label>Road Facing Direction</label>
                <div className="facing-grid">
                  {['N', 'E', 'S', 'W'].map((d) => (
                    <button key={d} type="button" className={`facing-btn ${roadFacing === d ? 'active' : ''}`} onClick={() => setRoadFacing(d)}>
                      {d === 'N' ? 'North' : d === 'E' ? 'East' : d === 'S' ? 'South' : 'West'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="hint-box hint-box-palm">
                <strong>{plotArea.toLocaleString('en-IN')} sq.ft</strong> = {sqftToCents(plotArea).toFixed(2)} Cents · {sqftToGrounds(plotArea).toFixed(2)} Grounds
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="wizard-panel">
              <h3>Floors, street width &amp; finish tier</h3>
              <div className="field">
                <label>Number of Floors</label>
                <div className="wizard-card-row">
                  {[
                    { f: 1, label: 'Ground Only (G)', note: 'Elder-friendly single storey' },
                    { f: 2, label: 'Duplex (G+1)', note: 'Most popular TN urban build' },
                    { f: 3, label: 'G+2 Structure', note: 'Multi-family / rental floor' },
                  ].map((o) => (
                    <button key={o.f} type="button" className={`wizard-choice ${floors === o.f ? 'active' : ''}`} onClick={() => setFloors(o.f)}>
                      <strong>{o.label}</strong>
                      <span>{o.note}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>Approach Road Width (TNCDBR 2019 FSI check)</label>
                <div className="floor-pills">
                  {[20, 30, 40].map((rw) => (
                    <button key={rw} type="button" className={`pill-btn ${roadWidthFt === rw ? 'active' : ''}`} onClick={() => setRoadWidthFt(rw)}>
                      {rw}&apos; Road ({(rw * 0.3048).toFixed(1)}m)
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>Construction &amp; Interior Tier ({cityMeta.shortLabel})</label>
                <div className="wizard-card-row">
                  {Object.values(COST_TIERS).map((t) => (
                    <button key={t.id} type="button" className={`wizard-choice ${costTier === t.id ? 'active' : ''}`} onClick={() => setCostTier(t.id)}>
                      <strong>{t.label}</strong>
                      <span className="mono">~₹{Math.round(t.ratePerSqft * cityMeta.multiplier).toLocaleString('en-IN')}/sq.ft</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="wizard-panel">
              <h3>Choose your starting architectural style</h3>
              <div className="floor-pills" style={{ marginBottom: 8 }} role="group" aria-label="Filter starter plans by facing">
                {[
                  { id: 'all', label: 'All Facings' },
                  { id: 'N', label: 'North' },
                  { id: 'E', label: 'East' },
                  { id: 'S', label: 'South' },
                  { id: 'W', label: 'West' },
                ].map((f) => (
                  <button
                    key={f.id}
                    id={`wiz-filter-${f.id}`}
                    type="button"
                    className={`pill-btn ${facingFilter === f.id ? 'active' : ''}`}
                    onClick={() => setFacingFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="wizard-style-grid">
                {filteredTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    id={`wiz-style-${tpl.id}`}
                    type="button"
                    className={`wizard-choice ${templateId === tpl.id ? 'active' : ''}`}
                    style={{ textAlign: 'left', padding: 12 }}
                    onClick={() => {
                      setTemplateId(tpl.id);
                      if (tpl.id !== 'blank_30x40') setRoadFacing(tpl.plan.plot.roadFacing);
                    }}
                  >
                    <strong>{tpl.name}</strong>
                    <span>{tpl.subtitle}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="wizard-panel">
              <h3>Your personalized Tamil Nadu home plan is ready</h3>
              <div className="brief-summary-strip" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: 10 }}>
                <div className="brief-stat">
                  <div className="brief-stat-label">City &amp; Facing</div>
                  <div className="brief-stat-value">{cityMeta.shortLabel}</div>
                  <div className="brief-stat-note">{roadFacing}-Facing · {roadWidthFt}&apos; Road</div>
                </div>
                <div className="brief-stat">
                  <div className="brief-stat-label">Plot Area</div>
                  <div className="brief-stat-value">{Math.round(metrics.plotArea).toLocaleString('en-IN')} sq.ft</div>
                  <div className="brief-stat-note">{metrics.plotCents.toFixed(2)} Cents · {metrics.plotGrounds.toFixed(2)} Ground</div>
                </div>
                <div className="brief-stat">
                  <div className="brief-stat-label">Package &amp; Rate</div>
                  <div className="brief-stat-value">{metrics.tier.label}</div>
                  <div className="brief-stat-note">₹{metrics.effectiveRatePerSqft.toLocaleString('en-IN')}/sq.ft</div>
                </div>
                <div className="brief-stat">
                  <div className="brief-stat-label">Est. All-In Turnkey</div>
                  <div className="brief-stat-value">{metrics.totalBuiltUp > 0 ? formatINR(metrics.allInCost) : 'Blank Plot'}</div>
                  <div className="brief-stat-note">Includes +15% site, sump, EB &amp; fees</div>
                </div>
              </div>
              <p style={{ fontSize: 12, color: 'var(--ink-secondary)', margin: 0 }}>
                You can drag walls/rooms in 2D, inspect sunlight &amp; roofs in 3D, check exact cement/steel quantities in <strong>BOQ &amp; Brand Specs</strong>, and print your <strong>Architect Vision Brief</strong> anytime.
              </p>
            </div>
          )}
        </div>

        <div className="brief-toolbar" style={{ borderTop: '1px solid var(--border-hairline)', borderBottom: 'none' }}>
          <button type="button" className="btn btn-sm" onClick={() => (step === 1 ? onClose() : setStep(step - 1))}>
            <ArrowLeft size={13} /> {step === 1 ? 'Cancel' : 'Back'}
          </button>
          {step < 4 ? (
            <button id="wiz-next-btn" type="button" className="btn btn-primary btn-sm" onClick={() => setStep(step + 1)}>
              Next <ArrowRight size={13} />
            </button>
          ) : (
            <button id="wiz-launch-btn" type="button" className="btn btn-palm btn-sm" onClick={handleFinish}>
              <Sparkles size={13} /> Build My Home Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
