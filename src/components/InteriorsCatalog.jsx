import React, { useState } from 'react';
import {
  Pin,
  Check,
  Sparkles,
  Droplets,
  Bug,
  ArrowRight,
  Search,
  CheckSquare,
  IndianRupee,
  ArrowDown,
  Scale,
  ShieldAlert,
  Wrench,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import {
  INTERIOR_CATEGORIES,
  INTERIOR_ITEMS,
  INTERIOR_BUYER_SECTIONS,
  TOTAL_INTERIOR_BUYER_POINTS,
  EXECUTION_ROUTES,
  WOODWORK_SPEC_MATRIX,
  HIDDEN_COST_TRAPS,
  PAYMENT_MILESTONES,
  WARRANTY_REALITY,
  SNAG_DEFECT_COSTS,
} from '../data/interiors';
import { calculateWholeHomeInteriors } from '../data/boq';
import { calculatePlanMetrics, formatINR, getFloorShortLabel } from '../utils/units';

function getSwatchStyle(item) {
  if (item.floorFinishId === 'athangudi') {
    return {
      background: `repeating-conic-gradient(${item.swatch} 0% 25%, #f0dfbe 0% 50%) 50% / 14px 14px`,
    };
  }
  if (item.floorFinishId === 'granite_black') {
    return {
      background: `radial-gradient(#9ea3a1 1px, transparent 1.2px) 0 0 / 6px 6px, radial-gradient(#343836 1px, transparent 1.2px) 3px 3px / 7px 7px, ${item.swatch}`,
    };
  }
  if (item.floorFinishId === 'terracotta') {
    return {
      background: `repeating-linear-gradient(90deg, transparent, transparent 10px, #8f4128 10px, #8f4128 11px), repeating-linear-gradient(0deg, transparent, transparent 10px, #8f4128 10px, #8f4128 11px), ${item.swatch}`,
    };
  }
  if (item.floorFinishId === 'teak_wood') {
    return {
      background: `repeating-linear-gradient(0deg, ${item.swatch}, ${item.swatch} 6px, #7d522d 6px, #7d522d 7px)`,
    };
  }
  if (item.floorFinishId === 'vitrified_ivory' || item.floorFinishId === 'kota_stone') {
    return {
      background: `repeating-linear-gradient(90deg, transparent, transparent 16px, rgba(30,36,32,0.12) 16px, rgba(30,36,32,0.12) 17px), repeating-linear-gradient(0deg, transparent, transparent 16px, rgba(30,36,32,0.12) 16px, rgba(30,36,32,0.12) 17px), ${item.swatch}`,
    };
  }
  return { background: item.swatch };
}

export default function InteriorsCatalog({
  plan,
  specShortlist,
  onToggleSpec,
  onApplyFloorFinish,
  checkedItems = {},
  onToggleCheck,
  costTier = 'standard',
}) {
  const [subTab, setSubTab] = useState('materials'); // 'materials' | 'compare' | 'traps' | 'checklist'
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedRoomByCard, setSelectedRoomByCard] = useState({});
  const [missingTraps, setMissingTraps] = useState({
    trap_gst: true,
    trap_countertop: true,
    trap_appliances: true,
    trap_loose_furniture: true,
  });

  const metrics = calculatePlanMetrics(plan, costTier);
  const wholeHome = calculateWholeHomeInteriors(plan, metrics.cityMeta?.multiplier || 1);

  const buyerDoneCount = INTERIOR_BUYER_SECTIONS.reduce(
    (sum, s) => sum + s.items.filter((it) => Boolean(checkedItems[it.id])).length,
    0
  );

  const toggleTrap = (id) =>
    setMissingTraps((prev) => ({ ...prev, [id]: !prev[id] }));

  const missingTrapCount = HIDDEN_COST_TRAPS.filter((t) => missingTraps[t.id]).length;
  const missingTrapTotal = HIDDEN_COST_TRAPS.reduce(
    (sum, t) => sum + (missingTraps[t.id] ? t.midAmount : 0),
    0
  );
  const contingencyBuffer = Math.round(wholeHome.total * 0.12);

  const q = query.trim().toLowerCase();
  const filtered = INTERIOR_ITEMS.filter((it) => {
    const catOk = category === 'all' || it.category === category;
    if (!catOk) return false;
    if (!q) return true;
    return (
      it.name.toLowerCase().includes(q) ||
      it.bestFor.toLowerCase().includes(q) ||
      it.tip.toLowerCase().includes(q)
    );
  });

  const activeRooms = plan.rooms.filter((r) => r.floor < plan.plot.floors && r.type !== 'sump_rwh');

  const jumpToChecklist = () => {
    setSubTab('checklist');
    setTimeout(() => {
      const el = document.getElementById('buyer-interior-checklist');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  return (
    <div className="guide-page">
      <div className="guide-hero">
        <div>
          <span className="pane-badge">Phase 3 · Building &amp; Interior Market Guide (Dec 2026 TN Rates)</span>
          <h1 className="guide-title">Materials, Rates &amp; Buyer Checklist</h1>
          <p className="guide-subtitle">
            {INTERIOR_ITEMS.length} Tamil Nadu building &amp; interior materials (cement, TMT steel,
            sand, blocks, solar, plumbing, plywood, tiles &amp; paints) — plus{' '}
            <strong>Turnkey vs. Carpenter</strong> pricing, <strong>10 hidden quote traps</strong>,
            payment milestones, warranties, and a{' '}
            <strong>{TOTAL_INTERIOR_BUYER_POINTS}-point Home Buyer&apos;s Checklist</strong>.
          </p>
          <button
            id="jump-buyer-checklist-btn"
            type="button"
            className="btn btn-sm"
            style={{ marginTop: 10 }}
            onClick={jumpToChecklist}
          >
            <ArrowDown size={12} /> Jump to {TOTAL_INTERIOR_BUYER_POINTS}-Point Buyer Checklist ({buyerDoneCount}/{TOTAL_INTERIOR_BUYER_POINTS})
          </button>
        </div>
        <div className="guide-progress-card">
          <div className="metric-k">Pinned for Architect Brief</div>
          <div className="metric-hero-val">{specShortlist.length} {specShortlist.length === 1 ? 'item' : 'items'}</div>
          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 4 }}>
            Checklist reviewed: <strong>{buyerDoneCount}/{TOTAL_INTERIOR_BUYER_POINTS}</strong>
          </div>
        </div>
      </div>

      {/* Whole-Home Interior Budget Strip */}
      <div className="guide-section-card whole-home-interior-bar" id="whole-home-interior-summary">
        <div className="whole-home-left">
          <div className="metric-k">
            <IndianRupee size={11} style={{ verticalAlign: -1 }} /> Whole-Home Interior Estimate ({metrics.cityMeta.shortLabel})
          </div>
          <div className="whole-home-total mono">{formatINR(wholeHome.total)}</div>
          <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
            Summed across {wholeHome.roomCount} interior rooms based on your live Studio selections (incl. room flooring; Civil BOQ deduplicates flooring)
          </div>
        </div>
        <div className="whole-home-chips">
          {wholeHome.byRoom.slice(0, 5).map((r) => (
            <div className="whole-home-chip" key={r.id}>
              <span>{getFloorShortLabel(r.floor)} · {r.label}</span>
              <strong className="mono">{formatINR(r.total)}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* 4-Tab Buyer Sub-Navigation Bar */}
      <div className="int-subtab-bar" id="interiors-subtabs" role="tablist" aria-label="Indian interiors handbook sections">
        <button
          id="int-subtab-materials"
          type="button"
          role="tab"
          aria-selected={subTab === 'materials'}
          className={`int-subtab-btn ${subTab === 'materials' ? 'active' : ''}`}
          onClick={() => setSubTab('materials')}
        >
          <Layers size={14} /> Materials &amp; Rates ({INTERIOR_ITEMS.length})
        </button>
        <button
          id="int-subtab-compare"
          type="button"
          role="tab"
          aria-selected={subTab === 'compare'}
          className={`int-subtab-btn ${subTab === 'compare' ? 'active' : ''}`}
          onClick={() => setSubTab('compare')}
        >
          <Scale size={14} /> Turnkey vs Carpenter &amp; Specs
        </button>
        <button
          id="int-subtab-traps"
          type="button"
          role="tab"
          aria-selected={subTab === 'traps'}
          className={`int-subtab-btn ${subTab === 'traps' ? 'active' : ''}`}
          onClick={() => setSubTab('traps')}
        >
          <ShieldAlert size={14} /> Hidden Costs, Payments &amp; Warranty
        </button>
        <button
          id="int-subtab-checklist"
          type="button"
          role="tab"
          aria-selected={subTab === 'checklist'}
          className={`int-subtab-btn ${subTab === 'checklist' ? 'active' : ''}`}
          onClick={() => setSubTab('checklist')}
        >
          <CheckSquare size={14} /> {TOTAL_INTERIOR_BUYER_POINTS}-Point Checklist ({buyerDoneCount}/{TOTAL_INTERIOR_BUYER_POINTS})
        </button>
      </div>

      {subTab === 'materials' && (
        <>
          {/* Category Filter Pills + Quick Search */}
          <div className="interiors-toolbar">
            <div className="category-strip">
          {INTERIOR_CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all'
                ? INTERIOR_ITEMS.length
                : INTERIOR_ITEMS.filter((it) => it.category === cat.id).length;
            return (
              <button
                key={cat.id}
                id={`interior-cat-${cat.id}`}
                type="button"
                className={`pill-btn ${category === cat.id ? 'active' : ''}`}
                style={{ flex: '0 0 auto', padding: '6px 12px' }}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="search-box">
          <Search size={14} color="var(--ink-muted)" />
          <input
            id="interiors-search-input"
            type="text"
            placeholder="Search cement, TMT steel, AAC, plywood, solar, UPVC..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search materials"
          />
        </div>
      </div>

      {/* Material Cards Grid */}
      <div className="interiors-grid">
        {filtered.map((item) => {
          const isPinned = specShortlist.includes(item.id);
          const chosenRoomId = selectedRoomByCard[item.id] || activeRooms[0]?.id || '';
          return (
            <article className={`interior-card ${isPinned ? 'pinned' : ''}`} key={item.id}>
              <div className="interior-card-head">
                <div className="interior-swatch" style={getSwatchStyle(item)} aria-hidden="true" />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h2 className="interior-name">{item.name}</h2>
                  <div className="interior-price mono">{item.priceRange}</div>
                </div>
                <button
                  id={`pin-spec-${item.id}`}
                  type="button"
                  className={`btn btn-sm ${isPinned ? 'btn-palm' : ''}`}
                  onClick={() => onToggleSpec(item.id)}
                >
                  {isPinned ? <Check size={12} /> : <Pin size={12} />}
                  {isPinned ? 'Pinned' : 'Pin'}
                </button>
              </div>

              <div className="interior-ratings">
                <span className="rating-chip">
                  <Droplets size={11} /> Humidity: <strong>{item.humidity}</strong>
                </span>
                <span className="rating-chip">
                  <Bug size={11} /> Termite: <strong>{item.termite}</strong>
                </span>
              </div>

              <p className="interior-best">
                <strong>Best used in:</strong> {item.bestFor}
              </p>

              <div className="interior-tip">
                <Sparkles size={12} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{item.tip}</span>
              </div>

              {item.floorFinishId && activeRooms.length > 0 && (
                <div className="interior-apply-bar">
                  <select
                    className="select"
                    style={{ fontSize: 11, padding: '4px 6px', flex: 1 }}
                    value={chosenRoomId}
                    onChange={(e) =>
                      setSelectedRoomByCard((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    aria-label="Choose room to apply flooring"
                  >
                    {activeRooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {getFloorShortLabel(r.floor)} · {r.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onApplyFloorFinish(chosenRoomId, item.floorFinishId)}
                  >
                    Apply in 3D <ArrowRight size={11} />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="hint-box" style={{ textAlign: 'center' }}>
          No materials matched &quot;{query}&quot;. Try searching for <strong>cement</strong>,{' '}
          <strong>TMT steel</strong>, <strong>AAC</strong>, <strong>plywood</strong>,{' '}
          <strong>solar</strong>, or <strong>Athangudi</strong>.
        </div>
      )}
        </>
      )}

      {/* SUB-TAB 2: Turnkey vs Local Studio vs Direct Carpenter + Woodwork Spec Matrix */}
      {subTab === 'compare' && (
        <div className="buyer-stack" id="buyer-compare-panel">
          <section className="guide-section-card">
            <h2 className="section-title" style={{ marginTop: 0 }}>
              <Scale size={16} style={{ verticalAlign: -2, marginRight: 6 }} />
              3 Execution Routes: Branded Turnkey vs. Local Studio vs. Direct Carpenter
            </h2>
            <p className="buyer-section-desc">
              2025–2026 Tamil Nadu &amp; South India market benchmarks. Choose based on how much
              time you can spend supervising on site, custom woodworking needs, and warranty comfort.
            </p>
            <div className="route-compare-grid">
              {EXECUTION_ROUTES.map((route) => (
                <article
                  key={route.id}
                  className={`route-card ${route.id === 'local_studio' ? 'recommended' : ''}`}
                >
                  <div className="route-card-top">
                    <span className="route-badge">{route.badge}</span>
                    <h3>{route.name}</h3>
                    <div className="route-examples">{route.examples}</div>
                  </div>
                  <div className="route-rate mono">{route.rateRange}</div>
                  {route.designFeeNote && (
                    <div className="route-fee-note">{route.designFeeNote}</div>
                  )}
                  <dl className="route-specs">
                    <div>
                      <dt>Timeline</dt>
                      <dd>{route.timeline}</dd>
                    </div>
                    <div>
                      <dt>Edge-banding</dt>
                      <dd>{route.edgeQuality}</dd>
                    </div>
                    <div>
                      <dt>Warranty</dt>
                      <dd>{route.warranty}</dd>
                    </div>
                    <div>
                      <dt>Site Supervision</dt>
                      <dd>{route.supervision}</dd>
                    </div>
                  </dl>
                  <div className="route-note route-best">
                    <strong>Best for:</strong> {route.bestFor}
                  </div>
                  <div className="route-note route-warn">
                    <strong>Watch out:</strong> {route.watchOut}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="guide-section-card">
            <h2 className="section-title" style={{ marginTop: 0 }}>
              <Wrench size={16} style={{ verticalAlign: -2, marginRight: 6 }} />
              Carcass Boards: Raw Sheet Rate vs. Finished Modular Rate (₹ / sq.ft)
            </h2>
            <p className="buyer-section-desc">
              A common buyer shock: timber yards quote <strong>raw sheet ₹/sq.ft</strong>, while
              turnkey firms quote <strong>finished cabinet ₹/sq.ft</strong> (adds carcass,
              laminate, edge-banding, hinges, factory cutting, transport &amp; installation).
            </p>
            <div className="buyer-table-wrap">
              <table className="spec-matrix-table">
                <thead>
                  <tr>
                    <th>Core / Carcass Material</th>
                    <th>Raw 18mm Sheet</th>
                    <th>Finished Cabinet*</th>
                    <th>Moisture Tolerance</th>
                    <th>TN Coastal Verdict</th>
                    <th>Best Used In</th>
                  </tr>
                </thead>
                <tbody>
                  {WOODWORK_SPEC_MATRIX.carcasses.map((row) => (
                    <tr key={row.name}>
                      <td><strong>{row.name}</strong></td>
                      <td className="mono">{row.rawRate}</td>
                      <td className="mono">{row.finishedRate}</td>
                      <td>{row.moisture}</td>
                      <td>
                        <span
                          className={`verdict-pill ${
                            row.coastalVerdict === 'Avoid Wet' ? 'warn' : 'ok'
                          }`}
                        >
                          {row.coastalVerdict}
                        </span>
                      </td>
                      <td>{row.useIn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="buyer-subhead" style={{ marginTop: 18 }}>
              Shutter Finishes Comparison (Finished Rate per sq.ft, incl. standard laminate inside)
            </h3>
            <div className="buyer-table-wrap">
              <table className="spec-matrix-table">
                <thead>
                  <tr>
                    <th>Shutter Finish</th>
                    <th>Finished Rate</th>
                    <th>Scratch Resistance</th>
                    <th>Buyer Verdict</th>
                    <th>Best Used In</th>
                  </tr>
                </thead>
                <tbody>
                  {WOODWORK_SPEC_MATRIX.shutters.map((row) => (
                    <tr key={row.name}>
                      <td><strong>{row.name}</strong></td>
                      <td className="mono">{row.finishedRate}</td>
                      <td>{row.scratchResist}</td>
                      <td>
                        <span
                          className={`verdict-pill ${
                            row.coastalVerdict === 'Caution Heat' ? 'warn' : 'ok'
                          }`}
                        >
                          {row.coastalVerdict}
                        </span>
                      </td>
                      <td>{row.useIn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="smart-hybrid-callout">
              <Sparkles size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Smart Hybrid Rule (Saves 20–30% without hurting durability):</strong> Use{' '}
                <strong>BWP Marine Ply (IS:710) + WPC under sink</strong> with laminate/acrylic in
                wet kitchens, <strong>BWR/HDHMR + 1mm laminate</strong> inside bedrooms &amp;
                overhead lofts, and spend on <strong>Veneer / PU / Fluted WPC</strong> only on the
                foyer, TV feature wall, and pooja unit that guests see every day.
              </div>
            </div>
            <p className="buyer-footnote">
              *Indicative 2025–2026 Indian retail/turnkey ranges before 18% GST, granite/quartz
              countertop, appliances, and civil/electrical rework.
            </p>
          </section>
        </div>
      )}

      {/* SUB-TAB 3: Hidden Costs Audit, Payment Milestones, Warranty Reality & Snag Defects */}
      {subTab === 'traps' && (
        <div className="buyer-stack" id="buyer-traps-panel">
          <section className="guide-section-card">
            <div className="trap-head-row">
              <div>
                <h2 className="section-title" style={{ margin: 0 }}>
                  <ShieldAlert size={16} style={{ verticalAlign: -2, marginRight: 6 }} />
                  10 Hidden Cost Traps in Indian Interior Quotes
                </h2>
                <p className="buyer-section-desc" style={{ marginBottom: 0 }}>
                  Check every line that is <strong>missing or unpriced</strong> in your vendor&apos;s
                  quote to estimate what you will actually spend before moving in.
                </p>
              </div>
            </div>

            <div className="trap-summary-banner" id="trap-audit-summary">
              <div>
                <div className="metric-k" style={{ color: '#8f2d22' }}>
                  Missing From Quote ({missingTrapCount} of {HIDDEN_COST_TRAPS.length} checked)
                </div>
                <div className="trap-summary-total mono" id="trap-missing-total">
                  +{formatINR(missingTrapTotal)}
                </div>
              </div>
              <div className="trap-summary-meta">
                <div>
                  Live Interior Estimate: <strong className="mono">{formatINR(wholeHome.total)}</strong>
                </div>
                <div>
                  + 12% Contingency Buffer: <strong className="mono">{formatINR(contingencyBuffer)}</strong>
                </div>
                <div style={{ color: '#8f2d22', fontWeight: 700 }}>
                  Realistic All-In Reserve: <span className="mono">{formatINR(wholeHome.total + missingTrapTotal + contingencyBuffer)}</span>
                </div>
              </div>
            </div>

            <div className="trap-list">
              {HIDDEN_COST_TRAPS.map((trap) => {
                const checked = Boolean(missingTraps[trap.id]);
                return (
                  <label
                    key={trap.id}
                    className={`trap-row ${checked ? 'checked' : ''}`}
                  >
                    <input
                      id={`trap-chk-${trap.id}`}
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTrap(trap.id)}
                    />
                    <div className="trap-row-body">
                      <div className="trap-row-top">
                        <strong>{trap.item}</strong>
                        <span className="trap-impact mono">{trap.typicalImpact}</span>
                      </div>
                      <div className="trap-row-why">{trap.whyMissed}</div>
                      <div className="trap-row-action">
                        <strong>Buyer ask:</strong> {trap.buyerAction}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="guide-section-card">
            <h2 className="section-title" style={{ marginTop: 0 }}>
              Standard Indian Payment Schedule (10 / 40 / 40 / 10)
            </h2>
            <p className="buyer-section-desc">
              Always link payments to verified physical milestones.{' '}
              <strong style={{ color: '#a83226' }}>
                Red flag: walk away from any vendor demanding 70%+ before factory production starts.
              </strong>
            </p>
            <div className="milestone-strip">
              {PAYMENT_MILESTONES.map((m) => (
                <div className="milestone-step" key={m.step}>
                  <div className="milestone-pct mono">{m.pct}%</div>
                  <div className="milestone-title">{m.title}</div>
                  <div className="milestone-detail">{m.detail}</div>
                  <div className="milestone-bar-track">
                    <div className="milestone-bar-fill" style={{ width: `${m.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="guide-section-card">
            <h2 className="section-title" style={{ marginTop: 0 }}>
              Warranty, Retention &amp; Defect-Liability Reality
            </h2>
            <div className="buyer-table-wrap">
              <table className="spec-matrix-table">
                <thead>
                  <tr>
                    <th>Protection Mechanism</th>
                    <th>Typical India Practice</th>
                    <th>What It Actually Covers / Protects</th>
                  </tr>
                </thead>
                <tbody>
                  {WARRANTY_REALITY.map((w) => (
                    <tr key={w.mechanism}>
                      <td><strong>{w.mechanism}</strong></td>
                      <td className="mono">{w.typical}</td>
                      <td>{w.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="guide-section-card">
            <h2 className="section-title" style={{ marginTop: 0 }}>
              <AlertTriangle size={16} style={{ verticalAlign: -2, marginRight: 6, color: '#a83226' }} />
              Top 6 Expensive Defects to Catch Before Final Handover
            </h2>
            <p className="buyer-section-desc">
              Indian home inspection data shows catching these before releasing the final 10%
              retention saves tens of thousands in tile-breaking and rework after move-in.
            </p>
            <div className="snag-defect-grid">
              {SNAG_DEFECT_COSTS.map((d) => (
                <div className="snag-defect-card" key={d.title}>
                  <div className="snag-defect-head">
                    <strong>{d.title}</strong>
                    <span className="snag-cost mono">{d.fixCost}</span>
                  </div>
                  <p>{d.check}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 4: 10-Module / 50-Point Home Buyer's Interior Checklist */}
      {subTab === 'checklist' && (
        <section className="guide-section-card" id="buyer-interior-checklist" style={{ marginTop: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div>
              <h2 className="section-title" style={{ margin: 0 }}>
                <CheckSquare size={16} style={{ verticalAlign: -2, marginRight: 6 }} />
                Complete Home Buyer&apos;s Interior Checklist ({buyerDoneCount} / {TOTAL_INTERIOR_BUYER_POINTS} reviewed)
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--ink-secondary)' }}>
                10 buyer modules covering space planning, woodwork, electrical, plumbing, paints,
                terrace coatings, flooring, doors/mesh, handover, contracts/GST, and snagging.
                Progress saves automatically in your browser.
              </p>
            </div>
            <div className="cost-bar" style={{ width: 180, height: 8 }}>
              <div
                className="cost-bar-civil"
                style={{ width: `${(buyerDoneCount / TOTAL_INTERIOR_BUYER_POINTS) * 100}%` }}
              />
            </div>
          </div>

          <div className="buyer-checklist-grid">
            {INTERIOR_BUYER_SECTIONS.map((mod) => {
              const modDone = mod.items.filter((it) => Boolean(checkedItems[it.id])).length;
              return (
                <div className="buyer-module-card" key={mod.id}>
                  <div className="buyer-module-head">
                    <div>
                      <h3>{mod.title}</h3>
                      <p>{mod.desc}</p>
                    </div>
                    <span className="subnav-badge mono">
                      {modDone}/{mod.items.length}
                    </span>
                  </div>
                  <div className="buyer-check-list">
                    {mod.items.map((it) => {
                      const checked = Boolean(checkedItems[it.id]);
                      return (
                        <label
                          key={it.id}
                          className={`buyer-check-row ${checked ? 'done' : ''}`}
                        >
                          <input
                            id={`buyer-chk-${it.id}`}
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleCheck?.(it.id)}
                          />
                          <div>
                            <div className="buyer-check-title">{it.title}</div>
                            <div className="buyer-check-why">{it.why}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
