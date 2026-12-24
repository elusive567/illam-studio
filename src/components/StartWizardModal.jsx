import React, { useState, useMemo } from 'react';
import { X, ArrowLeft, ArrowRight, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { TEMPLATES, getTemplatePlan } from '../data/templates';
import { attachBathsToAllBedrooms } from '../utils/attachBath';
import {
  COST_TIERS,
  TN_CITIES,
  TN_CITY_LIST,
  SOIL_TYPES,
  PLOT_SHAPES,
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

const APPROVAL_BODIES = [
  { id: 'cmda', label: 'CMDA (Chennai)' },
  { id: 'dtcp', label: 'DTCP (TN Towns)' },
  { id: 'panchayat', label: 'Panchayat / Corp' },
];

const MASONRY_OPTIONS = [
  { id: 'aac', label: 'AAC Blocks', note: 'Cooler & lighter' },
  { id: 'red_brick', label: 'Red Clay Brick', note: 'Traditional TN' },
  { id: 'concrete_block', label: 'Concrete Block', note: 'Fast & strong' },
];

const SPECIAL_SOILS = new Set(['coastal_sand', 'clay', 'black_cotton']);

function getFoundationGuidance(soilType) {
  if (soilType === 'coastal_sand') {
    return {
      warn: true,
      title: 'Coastal Sand — Pile / Raft Footing',
      note: 'Expect +10–15% foundation reserve, sulphate-resistant cement & CRS Fe500D steel.',
    };
  }
  if (soilType === 'black_cotton') {
    return {
      warn: true,
      title: 'Black Cotton — Under-reamed Pile / Raft',
      note: 'Expansive clay shrinks/swells; expect +10–15% foundation & plinth beam reinforcement.',
    };
  }
  if (soilType === 'clay') {
    return {
      warn: true,
      title: 'Clay / Alluvial — Verify SBC via Soil Test',
      note: 'Low/variable SBC; consider stepped/raft footing (+8–12% foundation reserve).',
    };
  }
  if (soilType === 'rocky') {
    return {
      warn: false,
      title: 'Hard / Rocky Strata — Isolated Footings',
      note: 'Strong bearing capacity; factor minor extra excavation cost for sump/septic pit.',
    };
  }
  return {
    warn: false,
    title: 'Red Earth (Lateritic) — Isolated Footings',
    note: 'Standard TN residential footing; still verify SBC for G+2 loads before excavation.',
  };
}

function getSetbackSummary(plotWidth, plotShape) {
  const sideFt = plotWidth >= 30 ? '3\'3" (1.0m)' : '2\'6" (0.75m)';
  if (plotShape === 'corner') {
    return `Front 5' (1.5m) on BOTH roads · Rear 3'3" · Inner side ${sideFt}`;
  }
  return `Front 5' (1.5m) · Rear 2'6"–3'3" · Sides ${sideFt} each`;
}

function buildWizardPlan({
  templateId,
  city,
  width,
  depth,
  roadFacing,
  roadWidthFt,
  floors,
  masonryType,
  plotShape,
  soilType,
  approvalBody,
  elderFriendlyGF,
  cars,
  solarEvReady,
  attachedBathsAll,
}) {
  const built = getTemplatePlan(templateId);
  const isSingleStoreyTemplate = templateId === 'tn_35x50_chettinad';
  const effectiveFloors = isSingleStoreyTemplate ? 1 : Math.max(1, Math.min(3, floors));
  const cityMeta = TN_CITIES[city] || TN_CITIES.chennai;

  built.plot.city = city;
  built.plot.width = width;
  built.plot.depth = depth;
  built.plot.roadFacing = roadFacing;
  built.plot.roadWidthFt = roadWidthFt;
  built.plot.floors = effectiveFloors;
  built.plot.masonryType = masonryType;
  built.plot.siteBrief = {
    ...(built.plot.siteBrief || {}),
    plotShape,
    soilType,
    approvalBody,
    elderFriendlyGF,
    cars,
    twoWheelers: cars >= 2 ? 2 : 2,
    solarReady: solarEvReady,
    evCharger: solarEvReady,
    futureExpansion: effectiveFloors === 1 ? 'g_plus_1' : effectiveFloors === 2 ? 'g_plus_2' : 'none',
  };

  // Clone 1F onto 2F when G+2 is selected so 2F & cost estimate match 3 real floors
  if (effectiveFloors === 3 && templateId !== 'blank_30x40') {
    const hasFloor2 = built.rooms.some((r) => r.floor === 2);
    if (!hasFloor2) {
      const floor1Rooms = built.rooms.filter((r) => r.floor === 1);
      const cloned = floor1Rooms.map((r) => ({
        ...JSON.parse(JSON.stringify(r)),
        id: `${r.id}_f2`,
        floor: 2,
        label: r.label.includes('2F') ? r.label : `${r.label} (2F)`,
        openings: (r.openings || []).map((o) => ({ ...o, id: `${o.id}_f2` })),
        furniture: (r.furniture || []).map((f) => ({ ...f, id: `${f.id}_f2` })),
      }));
      built.rooms = [...built.rooms, ...cloned];
    }
  }

  // Keep room count aligned if G only is chosen on a multi-storey plan
  if (effectiveFloors === 1) {
    built.rooms = built.rooms.filter((r) => r.floor === 0);
  }

  let finalPlan = built;
  if (attachedBathsAll && templateId !== 'blank_30x40') {
    finalPlan = attachBathsToAllBedrooms(built).plan;
  }

  const floorTag = effectiveFloors === 1 ? 'G' : effectiveFloors === 2 ? 'G+1' : 'G+2';
  finalPlan.title = `${width}×${depth} ${cityMeta.shortLabel} ${floorTag}`;
  return { plan: finalPlan, effectiveFloors, isSingleStoreyTemplate };
}

export default function StartWizardModal({ onClose, onLaunch }) {
  const [step, setStep] = useState(1);
  const [city, setCity] = useState('chennai');
  const [width, setWidth] = useState(30);
  const [depth, setDepth] = useState(40);
  const [roadFacing, setRoadFacing] = useState('E');
  const [plotShape, setPlotShape] = useState('rectangular');
  const [soilType, setSoilType] = useState('red_earth');
  const [approvalBody, setApprovalBody] = useState('cmda');
  const [roadWidthFt, setRoadWidthFt] = useState(30);
  const [floors, setFloors] = useState(2);
  const [masonryType, setMasonryType] = useState('aac');
  const [elderFriendlyGF, setElderFriendlyGF] = useState(true);
  const [attachedBathsAll, setAttachedBathsAll] = useState(false);
  const [cars, setCars] = useState(1);
  const [solarEvReady, setSolarEvReady] = useState(true);
  const [costTier, setCostTier] = useState('standard');
  const [templateId, setTemplateId] = useState('tn_30x40_duplex');
  const [facingFilter, setFacingFilter] = useState('E');
  const [customSwitchedNote, setCustomSwitchedNote] = useState('');

  const plotArea = width * depth;
  const cityMeta = TN_CITIES[city] || TN_CITIES.chennai;
  const selectedTpl = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];

  const handleDimensionChange = (nextW, nextD) => {
    const safeW = Math.max(18, Math.min(120, nextW));
    const safeD = Math.max(20, Math.min(150, nextD));
    setWidth(safeW);
    setDepth(safeD);

    const tpl = TEMPLATES.find((t) => t.id === templateId);
    if (tpl && tpl.id !== 'blank_30x40' && (safeW < tpl.plan.plot.width || safeD < tpl.plan.plot.depth)) {
      setTemplateId('blank_30x40');
      setCustomSwitchedNote(
        `Switched to Blank Plot because ${safeW}'×${safeD}' is smaller than ${tpl.name} (${tpl.plan.plot.width}'×${tpl.plan.plot.depth}').`
      );
    } else {
      setCustomSwitchedNote('');
    }
  };

  const handleFacingChange = (nextFacing) => {
    setRoadFacing(nextFacing);
    setFacingFilter(nextFacing);
  };

  const builtPreview = useMemo(
    () =>
      buildWizardPlan({
        templateId,
        city,
        width,
        depth,
        roadFacing,
        roadWidthFt,
        floors,
        masonryType,
        plotShape,
        soilType,
        approvalBody,
        elderFriendlyGF,
        cars,
        solarEvReady,
        attachedBathsAll,
      }),
    [
      templateId,
      city,
      width,
      depth,
      roadFacing,
      roadWidthFt,
      floors,
      masonryType,
      plotShape,
      soilType,
      approvalBody,
      elderFriendlyGF,
      cars,
      solarEvReady,
      attachedBathsAll,
    ]
  );

  const metrics = calculatePlanMetrics(builtPreview.plan, costTier);
  const foundation = getFoundationGuidance(soilType);
  const facingMismatch =
    templateId !== 'blank_30x40' && selectedTpl.plan.plot.roadFacing !== roadFacing;

  const filteredTemplates = TEMPLATES.filter(
    (tpl) => facingFilter === 'all' || tpl.id === 'blank_30x40' || tpl.plan.plot.roadFacing === facingFilter
  );

  const handleFinish = () => {
    onLaunch({
      plan: builtPreview.plan,
      templateId,
      costTier,
    });
  };

  const floorLabel =
    builtPreview.effectiveFloors === 1
      ? 'Ground Only (G)'
      : builtPreview.effectiveFloors === 2
      ? 'Duplex (G+1)'
      : 'G+2 (3 Floors)';

  const masonryLabel = MASONRY_OPTIONS.find((m) => m.id === masonryType)?.label || 'AAC Blocks';
  const shapeLabel = PLOT_SHAPES.find((s) => s.id === plotShape)?.label || 'Rectangular';
  const approvalLabel = APPROVAL_BODIES.find((a) => a.id === approvalBody)?.label || 'CMDA';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Start My Home Wizard">
      <div className="brief-modal wizard-modal">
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
            { n: 1, label: 'Plot & Site' },
            { n: 2, label: 'Floors & Specs' },
            { n: 3, label: 'Home Style' },
            { n: 4, label: 'Feasibility' },
          ].map((s) => (
            <button
              key={s.n}
              type="button"
              className={`wizard-step-pill ${step === s.n ? 'active' : step > s.n ? 'done' : ''}`}
              onClick={() => setStep(s.n)}
            >
              <span>{s.n}</span> {s.label}
            </button>
          ))}
        </div>

        <div className="wizard-body">
          {step === 1 && (
            <div className="wizard-panel">
              <h3>Where in Tamil Nadu &amp; what plot conditions?</h3>

              <div className="field-grid">
                <div className="field">
                  <label htmlFor="wiz-city-select">City / Region (adjusts labour &amp; rates)</label>
                  <select
                    id="wiz-city-select"
                    className="select"
                    value={city}
                    onChange={(e) => {
                      const nextCity = e.target.value;
                      setCity(nextCity);
                      if (nextCity === 'chennai') setApprovalBody('cmda');
                      else if (nextCity === 'town') setApprovalBody('panchayat');
                      else setApprovalBody('dtcp');
                    }}
                  >
                    {TN_CITY_LIST.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label} — {c.note}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="wiz-approval-select">Approval Body</label>
                  <select
                    id="wiz-approval-select"
                    className="select"
                    value={approvalBody}
                    onChange={(e) => setApprovalBody(e.target.value)}
                  >
                    {APPROVAL_BODIES.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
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
                        setFacingFilter(p.facing);
                        setTemplateId(p.tpl);
                        setCustomSwitchedNote('');
                      }}
                    >
                      <strong>{p.label}</strong>
                      <span>{p.note}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="field-grid-3">
                <div className="field">
                  <label htmlFor="wiz-width-input">Width (ft)</label>
                  <input
                    id="wiz-width-input"
                    className="input input-mono"
                    type="number"
                    min="18"
                    max="120"
                    value={width}
                    onChange={(e) => handleDimensionChange(Number(e.target.value) || 30, depth)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="wiz-depth-input">Depth (ft)</label>
                  <input
                    id="wiz-depth-input"
                    className="input input-mono"
                    type="number"
                    min="20"
                    max="150"
                    value={depth}
                    onChange={(e) => handleDimensionChange(width, Number(e.target.value) || 40)}
                  />
                </div>
                <div className="field">
                  <label>Road Facing</label>
                  <div className="facing-grid">
                    {['N', 'E', 'S', 'W'].map((d) => (
                      <button
                        key={d}
                        id={`wiz-facing-${d}`}
                        type="button"
                        className={`facing-btn ${roadFacing === d ? 'active' : ''}`}
                        onClick={() => handleFacingChange(d)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="field-grid">
                <div className="field">
                  <label htmlFor="wiz-shape-select">Plot Shape</label>
                  <select
                    id="wiz-shape-select"
                    className="select"
                    value={plotShape}
                    onChange={(e) => setPlotShape(e.target.value)}
                  >
                    {PLOT_SHAPES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="wiz-soil-select">Soil Type (affects foundation)</label>
                  <select
                    id="wiz-soil-select"
                    className="select"
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                  >
                    {SOIL_TYPES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={`hint-box ${SPECIAL_SOILS.has(soilType) ? 'hint-box-warn' : 'hint-box-palm'}`}>
                <strong>{plotArea.toLocaleString('en-IN')} sq.ft</strong> = {sqftToCents(plotArea).toFixed(2)} Cents · {sqftToGrounds(plotArea).toFixed(2)} Grounds
                {SPECIAL_SOILS.has(soilType) && (
                  <span> · <strong>Soil Alert:</strong> {foundation.title} (+8–15% foundation reserve)</span>
                )}
              </div>

              {customSwitchedNote && (
                <div className="wiz-inline-note">
                  <AlertTriangle size={13} /> {customSwitchedNote}
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="wizard-panel">
              <h3>Floors, street width, masonry &amp; program</h3>
              <div className="field">
                <label>Number of Floors</label>
                <div className="wizard-card-row">
                  {[
                    { f: 1, label: 'Ground Only (G)', note: 'Elder-friendly single storey' },
                    { f: 2, label: 'Duplex (G+1)', note: 'Most popular TN urban build' },
                    { f: 3, label: 'G+2 Structure', note: 'Clones 1F layout to 2F' },
                  ].map((o) => (
                    <button
                      key={o.f}
                      id={`wiz-floor-${o.f}`}
                      type="button"
                      className={`wizard-choice ${floors === o.f ? 'active' : ''}`}
                      onClick={() => setFloors(o.f)}
                    >
                      <strong>{o.label}</strong>
                      <span>{o.note}</span>
                    </button>
                  ))}
                </div>
                {builtPreview.isSingleStoreyTemplate && floors > 1 && (
                  <div className="wiz-inline-note" style={{ marginTop: 6 }}>
                    <AlertTriangle size={13} /> Selected Chettinad courtyard template is single-storey (G) and will launch as Ground Only unless you change style in Step 3.
                  </div>
                )}
              </div>

              <div className="field">
                <label>Approach Road Width (TNCDBR 2019 non-high-rise FSI check)</label>
                <div className="floor-pills">
                  {[16, 20, 24, 30, 40].map((rw) => (
                    <button
                      key={rw}
                      id={`wiz-road-${rw}`}
                      type="button"
                      className={`pill-btn ${roadWidthFt === rw ? 'active' : ''}`}
                      onClick={() => setRoadWidthFt(rw)}
                    >
                      {rw}&apos;{rw === 40 ? '+' : ''} ({(rw * 0.3048).toFixed(1)}m)
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>Wall Masonry (pre-sets Tab 4 BOQ quantities)</label>
                <div className="wizard-card-row">
                  {MASONRY_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      id={`wiz-masonry-${m.id}`}
                      type="button"
                      className={`wizard-choice ${masonryType === m.id ? 'active' : ''}`}
                      onClick={() => setMasonryType(m.id)}
                    >
                      <strong>{m.label}</strong>
                      <span>{m.note}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>Construction &amp; Interior Tier ({cityMeta.shortLabel})</label>
                <div className="wizard-card-row">
                  {Object.values(COST_TIERS).map((t) => (
                    <button
                      key={t.id}
                      id={`wiz-tier-${t.id}`}
                      type="button"
                      className={`wizard-choice ${costTier === t.id ? 'active' : ''}`}
                      onClick={() => setCostTier(t.id)}
                    >
                      <strong>{t.label}</strong>
                      <span className="mono">~₹{Math.round(t.ratePerSqft * cityMeta.multiplier).toLocaleString('en-IN')}/sq.ft</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="wiz-toggle-row">
                <label className="wiz-chip-toggle">
                  <input
                    id="wiz-elder-toggle"
                    type="checkbox"
                    checked={elderFriendlyGF}
                    onChange={(e) => setElderFriendlyGF(e.target.checked)}
                  />
                  <span>Elder-Friendly GF Bed</span>
                </label>
                <label className="wiz-chip-toggle">
                  <input
                    id="wiz-attach-baths-toggle"
                    type="checkbox"
                    checked={attachedBathsAll}
                    onChange={(e) => setAttachedBathsAll(e.target.checked)}
                  />
                  <span>Attached Bath (All Beds)</span>
                </label>
                <label className="wiz-chip-toggle">
                  <input
                    id="wiz-solar-ev-toggle"
                    type="checkbox"
                    checked={solarEvReady}
                    onChange={(e) => setSolarEvReady(e.target.checked)}
                  />
                  <span>Solar &amp; 32A EV Ready</span>
                </label>
                <div className="wiz-car-pills" role="group" aria-label="Car parking count">
                  <span>Parking:</span>
                  {[1, 2].map((c) => (
                    <button
                      key={c}
                      id={`wiz-cars-${c}`}
                      type="button"
                      className={`q-pill ${cars === c ? 'active' : ''}`}
                      onClick={() => setCars(c)}
                    >
                      {c} Car{c > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="wizard-panel">
              <h3>Choose your starting architectural style</h3>
              <div className="floor-pills" style={{ marginBottom: 4 }} role="group" aria-label="Filter starter plans by facing">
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

              {facingMismatch && (
                <div className="wiz-inline-note">
                  <AlertTriangle size={13} />
                  <span>
                    <strong>{selectedTpl.name}</strong> was drafted for{' '}
                    <strong>{selectedTpl.plan.plot.roadFacing}-facing</strong>, while your plot is{' '}
                    <strong>{roadFacing}-facing</strong>. Pick a {roadFacing}-facing template or Blank
                    Plot for Vastu-aligned rooms.
                  </span>
                </div>
              )}

              <div className="wizard-style-grid">
                {filteredTemplates.map((tpl) => {
                  const tooBig =
                    tpl.id !== 'blank_30x40' &&
                    (width < tpl.plan.plot.width || depth < tpl.plan.plot.depth);
                  return (
                    <button
                      key={tpl.id}
                      id={`wiz-style-${tpl.id}`}
                      type="button"
                      className={`wizard-choice ${templateId === tpl.id ? 'active' : ''}`}
                      style={{ textAlign: 'left', padding: 11 }}
                      onClick={() => {
                        setTemplateId(tpl.id);
                        setCustomSwitchedNote('');
                        if (tpl.id !== 'blank_30x40') {
                          setRoadFacing(tpl.plan.plot.roadFacing);
                          if (width < tpl.plan.plot.width) setWidth(tpl.plan.plot.width);
                          if (depth < tpl.plan.plot.depth) setDepth(tpl.plan.plot.depth);
                        }
                      }}
                    >
                      <strong>{tpl.name}</strong>
                      <span>
                        {tpl.subtitle}
                        {tooBig ? ` · resizes plot to ${Math.max(width, tpl.plan.plot.width)}'×${Math.max(depth, tpl.plan.plot.depth)}'` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="wizard-panel">
              <h3>Pre-architect feasibility snapshot</h3>
              <div className="brief-summary-strip wiz-summary-grid">
                <div className="brief-stat">
                  <div className="brief-stat-label">Plot &amp; Location</div>
                  <div className="brief-stat-value">{width}&apos; × {depth}&apos; · {cityMeta.shortLabel}</div>
                  <div className="brief-stat-note">
                    {metrics.plotCents.toFixed(2)} Cents · {shapeLabel} · {roadFacing}-Facing
                  </div>
                </div>
                <div className="brief-stat">
                  <div className="brief-stat-label">Built-Up &amp; Floors</div>
                  <div className="brief-stat-value" id="wiz-sum-builtup">
                    {metrics.totalBuiltUp > 0 ? `${metrics.totalBuiltUp.toLocaleString('en-IN')} sq.ft` : 'Blank Plot'}
                  </div>
                  <div className="brief-stat-note">
                    {floorLabel} · Carpet: {metrics.carpetArea.toLocaleString('en-IN')} sq.ft
                  </div>
                </div>
                <div className="brief-stat">
                  <div className="brief-stat-label">TNCDBR 2019 FSI</div>
                  <div className="brief-stat-value" id="wiz-sum-fsi">
                    {metrics.fsi.toFixed(2)} / {metrics.recommendedMaxFsi.toFixed(2)}
                  </div>
                  <div className="brief-stat-note">
                    {roadWidthFt}&apos; Road · {approvalLabel}
                  </div>
                </div>
                <div className="brief-stat">
                  <div className="brief-stat-label">Est. All-In Turnkey</div>
                  <div className="brief-stat-value" id="wiz-sum-allin">
                    {metrics.totalBuiltUp > 0 ? formatINR(metrics.allInCost) : 'Blank Plot'}
                  </div>
                  <div className="brief-stat-note">
                    {metrics.tier.label} · ₹{metrics.effectiveRatePerSqft.toLocaleString('en-IN')}/sq.ft · {masonryLabel}
                  </div>
                </div>
              </div>

              {metrics.totalBuiltUp > 0 && (
                <div className="wiz-cost-split" id="wiz-cost-split">
                  <div>
                    <span>Civil Structure</span>
                    <strong className="mono">{formatINR(metrics.civilCost)}</strong>
                  </div>
                  <div>
                    <span>Interiors</span>
                    <strong className="mono">{formatINR(metrics.interiorCost)}</strong>
                  </div>
                  <div>
                    <span>Site / Sump / EB / Fees (+15%)</span>
                    <strong className="mono">{formatINR(metrics.siteAndApprovalsCost)}</strong>
                  </div>
                </div>
              )}

              <div className="wiz-tech-summary">
                <div className={`wiz-tech-row ${foundation.warn ? 'warn' : 'ok'}`}>
                  {foundation.warn ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
                  <div>
                    <strong>{foundation.title}</strong> — {foundation.note}
                  </div>
                </div>
                <div className="wiz-tech-row ok">
                  <CheckCircle2 size={14} />
                  <div>
                    <strong>Min Setbacks (TNCDBR guide):</strong> {getSetbackSummary(width, plotShape)}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: 11.5, color: 'var(--ink-secondary)', margin: 0 }}>
                All plot dimensions, soil, shape, masonry, parking, solar/EV &amp; city settings carry
                straight into <strong>2D/3D Studio</strong>, <strong>Tab 4 BOQ</strong>, and your
                printable <strong>Architect Vision Brief</strong>.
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
