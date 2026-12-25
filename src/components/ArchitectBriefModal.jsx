import React from 'react';
import { Printer, X, Download } from 'lucide-react';
import { FloorPlanDrawing } from './FloorPlan2D';
import { FLOOR_FINISH_MAP, WALL_FINISH_MAP, ROOF_STYLES } from '../data/catalog';
import { INTERIOR_ITEM_MAP } from '../data/interiors';
import {
  BRAND_MATRIX,
  calculateExteriorMaintenancePlan,
  calculateMaterialBoq,
  calculateWholeHomeInteriors,
} from '../data/boq';
import { SOIL_SBC_MAP } from '../data/curriculum';
import {
  SOIL_TYPES,
  PLOT_SHAPES,
  NEIGHBOR_OPTIONS,
  calculatePlanMetrics,
  evaluateDesignChecks,
  formatArea,
  formatINR,
  formatLength,
  formatLengthShort,
  getFloorLabel,
} from '../utils/units';

const PX_PER_FT = 14;
const PAD = 72;

export default function ArchitectBriefModal({
  plan,
  snapshotUrl,
  unitSystem,
  costTier,
  onClose,
  onExportJson,
  onExportDxf,
}) {
  const metrics = calculatePlanMetrics(plan, costTier);
  const boq = calculateMaterialBoq(plan, metrics);
  const maint = calculateExteriorMaintenancePlan(plan, metrics, {
    horizonYears: 5,
    annualTouchUp: true,
  });
  const homeInteriors = calculateWholeHomeInteriors(plan, metrics.cityMeta?.multiplier || 1);
  const checks = evaluateDesignChecks(plan);
  const { width, depth, roadFacing, setbacks, floors, ceilingHeightFt, outerWallIn } = plan.plot;
  const siteBrief = plan.plot.siteBrief || {};
  const roofLabel = ROOF_STYLES.find((r) => r.id === plan.plot.roofStyle)?.label || 'Flat Cool-Roof';
  const wallLabel = WALL_FINISH_MAP[plan.plot.wallFinish]?.label || 'Chunam / Warm White';
  const soilLabel = SOIL_TYPES.find((s) => s.id === siteBrief.soilType)?.label || 'Red Earth';
  const soilSbc = SOIL_SBC_MAP[siteBrief.soilType] || SOIL_SBC_MAP.red_earth;
  const shapeLabel = PLOT_SHAPES.find((s) => s.id === siteBrief.plotShape)?.label || 'Rectangular (90°)';
  const neighborLabel = (id) => NEIGHBOR_OPTIONS.find((n) => n.id === id)?.label || 'Open';
  const pinnedSpecs = (plan.specShortlist || []).map((id) => INTERIOR_ITEM_MAP[id]).filter(Boolean);

  const [today] = React.useState(() =>
    new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  );

  const vbW = width * PX_PER_FT + PAD * 2 + 64;
  const vbH = depth * PX_PER_FT + PAD * 2 + 30;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Architect Vision Brief">
      <div className="brief-modal">
        <div className="brief-toolbar">
          <h2>Architect Vision Brief — Print / PDF</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button id="brief-export-dxf-btn" type="button" className="btn btn-sm" onClick={onExportDxf}>
              <Download size={13} /> Export DXF
            </button>
            <button type="button" className="btn btn-sm" onClick={onExportJson}>
              <Download size={13} /> Save JSON
            </button>
            <button id="print-brief-btn" type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
              <Printer size={13} /> Print / Save PDF
            </button>
            <button id="close-brief-btn" type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close modal">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="brief-scroll">
          <div className="brief-doc-header">
            <div>
              <div className="brief-kicker">Illam Studio · Client Vision Dossier (Tamil Nadu)</div>
              <h1>{plan.title}</h1>
            </div>
            <div className="brief-meta-right">
              <div>Date: {today}</div>
              <div>
                {metrics.cityMeta.shortLabel} · {roadFacing === 'N' ? 'North' : roadFacing === 'E' ? 'East' : roadFacing === 'S' ? 'South' : 'West'}-Facing ·{' '}
                {formatLengthShort(plan.plot.roadWidthFt || 30, unitSystem)} Road
              </div>
              <div>Style: {roofLabel}</div>
            </div>
          </div>

          <div className="brief-summary-strip">
            <div className="brief-stat">
              <div className="brief-stat-label">Plot Size (Indian)</div>
              <div className="brief-stat-value">
                {formatLength(width, unitSystem)} × {formatLength(depth, unitSystem)}
              </div>
              <div className="brief-stat-note">
                {metrics.plotCents.toFixed(2)} Cents · {metrics.plotGrounds.toFixed(2)} Grounds ({metrics.plotSqm.toFixed(1)} sq.m)
              </div>
            </div>
            <div className="brief-stat">
              <div className="brief-stat-label">Built-Up (+14% Walls)</div>
              <div className="brief-stat-value">{formatArea(metrics.totalBuiltUp, unitSystem)}</div>
              <div className="brief-stat-note">
                Carpet {formatArea(metrics.carpetArea, unitSystem)} · FSI {metrics.fsi.toFixed(2)}
              </div>
            </div>
            <div className="brief-stat">
              <div className="brief-stat-label">Setbacks &amp; Structure</div>
              <div className="brief-stat-value">
                {floors === 1 ? 'G' : floors === 2 ? 'G+1' : 'G+2'} · {outerWallIn}&quot; Wall
              </div>
              <div className="brief-stat-note">
                Front {formatLengthShort(setbacks.front, unitSystem)} · Rear {formatLengthShort(setbacks.rear, unitSystem)} · L {formatLengthShort(setbacks.left, unitSystem)} · R {formatLengthShort(setbacks.right, unitSystem)} · Plinth {formatLengthShort(plan.plot.plinthHeightFt || 2.5, unitSystem)}
              </div>
            </div>
            <div className="brief-stat">
              <div className="brief-stat-label">All-In Turnkey ({metrics.tier.label})</div>
              <div className="brief-stat-value">{formatINR(metrics.allInCost)}</div>
              <div className="brief-stat-note">
                Build {formatINR(metrics.estimatedCost)} @{' '}
                {unitSystem === 'metric'
                  ? `₹${Math.round(metrics.effectiveRatePerSqft * 10.7639).toLocaleString('en-IN')}/sq.m`
                  : `₹${metrics.effectiveRatePerSqft.toLocaleString('en-IN')}/sq.ft`}{' '}
                + 15% Site/EB/Fees
              </div>
            </div>
          </div>

          {/* Site, Soil, Neighbors & 20-Year Family Program */}
          <div className="brief-section">
            <h3>Site Context &amp; 20-Year Family Program</h3>
            <table className="brief-table">
              <tbody>
                <tr>
                  <th style={{ width: '22%' }}>Soil Type</th>
                  <td>{soilLabel}</td>
                  <th style={{ width: '22%' }}>Plot Shape (FMB)</th>
                  <td>{shapeLabel}</td>
                </tr>
                <tr>
                  <th>Soil SBC &amp; IS:456</th>
                  <td colSpan={3}>
                    <strong>{soilSbc.sbc}</strong> · Suggested Footing: <strong>{soilSbc.footing}</strong>{' '}
                    <span style={{ color: 'var(--ink-muted)' }}>
                      (Verify via SPT borehole test; IS:456 default 225 kN/m² if untested)
                    </span>
                  </td>
                </tr>
                <tr>
                  <th>Approach Road &amp; Plinth</th>
                  <td>
                    {formatLengthShort(plan.plot.roadWidthFt || 30, unitSystem)} road · Plinth{' '}
                    {formatLengthShort(plan.plot.plinthHeightFt || 2.5, unitSystem)} above crown
                  </td>
                  <th>Floor-to-Floor / Stairs</th>
                  <td>
                    {formatLengthShort(metrics.floorToFloorFt, unitSystem)} (Ceiling {formatLengthShort(ceilingHeightFt, unitSystem)})
                    {floors > 1 ? ` · ~${metrics.requiredRisers} risers/floor` : ' · Single floor (no interior stairs)'}
                  </td>
                </tr>
                <tr>
                  <th>Neighboring Plots</th>
                  <td>
                    Left: {neighborLabel(siteBrief.neighborLeft)} · Rear: {neighborLabel(siteBrief.neighborRear)} · Right:{' '}
                    {neighborLabel(siteBrief.neighborRight)}
                  </td>
                  <th>Future Expansion</th>
                  <td>
                    Size columns for{' '}
                    <strong>
                      {siteBrief.futureExpansion === 'g_plus_2'
                        ? 'G+2'
                        : siteBrief.futureExpansion === 'g_plus_1'
                        ? 'G+1'
                        : 'G only'}
                    </strong>{' '}
                    · {siteBrief.occupants ?? 4} occupants
                  </td>
                </tr>
                <tr>
                  <th>Key Priorities</th>
                  <td colSpan={3}>
                    {[
                      siteBrief.approvalBody === 'cmda'
                        ? 'CMDA'
                        : siteBrief.approvalBody === 'panchayat'
                        ? 'Panchayat'
                        : siteBrief.approvalBody === 'dtcp'
                        ? 'DTCP'
                        : null,
                      `${siteBrief.cars ?? 1} car${(siteBrief.cars ?? 1) === 1 ? '' : 's'} parking`,
                      siteBrief.elderFriendlyGF ? '✓ Elder-friendly GF bedroom & bath' : null,
                      siteBrief.solarReady ? '✓ Solar-ready roof conduits' : null,
                      siteBrief.evCharger ? '✓ 32A EV charger point in porch' : 'Standard electrical',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 3D Massing Snapshot */}
          <div className="brief-section">
            <h3>3D Exterior &amp; Sunlight Snapshot</h3>
            {snapshotUrl ? (
              <img src={snapshotUrl} alt="Captured 3D home vision" className="brief-snapshot-img" />
            ) : (
              <div
                style={{
                  padding: '22px',
                  border: '1px dashed var(--border-strong)',
                  borderRadius: 8,
                  textAlign: 'center',
                  color: 'var(--ink-muted)',
                  background: 'var(--bg-surface-warm)',
                }}
              >
                Tip: Click <strong>&quot;Capture 3D Snapshot&quot;</strong> inside the Live 3D View before printing to include your preferred 3D angle right here.
              </div>
            )}
          </div>

          {/* 2D Floor Plans */}
          <div className="brief-section">
            <h3>Conceptual Floor Plans ({floors === 1 ? 'Ground Only' : `Ground + ${floors - 1}`})</h3>
            <div className="brief-plans-grid">
              {Array.from({ length: floors }).map((_, idx) => (
                <div className="brief-plan-card" key={idx}>
                  <h4>
                    <span>{getFloorLabel(idx)}</span>
                    <span className="mono" style={{ color: 'var(--ink-secondary)' }}>
                      {formatArea(metrics.perFloor[idx] || 0, unitSystem)} built-up
                    </span>
                  </h4>
                  <svg
                    viewBox={`${-PAD} ${-PAD} ${vbW} ${vbH}`}
                    style={{ width: '100%', height: 'auto', display: 'block', background: '#f8fafc', borderRadius: 4 }}
                  >
                    <FloorPlanDrawing
                      plan={plan}
                      floor={idx}
                      unitSystem={unitSystem}
                      overlays={{ setbacks: true, dimensions: true, furniture: true, vastu: false, sunPath: false, gfGhost: idx > 0, columns: false }}
                    />
                  </svg>
                </div>
              ))}
            </div>
          </div>

          {/* Room Schedule */}
          <div className="brief-section">
            <h3>Room Schedule &amp; Preferred Materials</h3>
            <p style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 0 }}>
              Exterior Finish: <strong>{wallLabel}</strong> · Roof Style: <strong>{roofLabel}</strong>
            </p>
            <table className="brief-table">
              <thead>
                <tr>
                  <th>Floor</th>
                  <th>Room</th>
                  <th>Dimensions</th>
                  <th>Carpet Area</th>
                  <th>Preferred Flooring</th>
                  <th>Client Notes</th>
                </tr>
              </thead>
              <tbody>
                {plan.rooms
                  .filter((r) => r.floor < floors)
                  .sort((a, b) => a.floor - b.floor || a.label.localeCompare(b.label))
                  .map((r) => {
                    const fMeta = FLOOR_FINISH_MAP[r.finish] || FLOOR_FINISH_MAP.vitrified_ivory;
                    return (
                      <tr key={r.id}>
                        <td className="mono">{r.floor === 0 ? 'GF' : `${r.floor}F`}</td>
                        <td>
                          <strong>{r.label}</strong>
                          {r.openToSky && <span style={{ fontSize: 10, color: '#2f664f' }}> (Open to sky)</span>}
                          {r.semiOpen && <span style={{ fontSize: 10, color: '#8f6c2e' }}> (Semi-open)</span>}
                        </td>
                        <td className="mono">
                          {formatLengthShort(r.w, unitSystem)} × {formatLengthShort(r.d, unitSystem)}
                        </td>
                        <td className="mono">{formatArea(r.w * r.d, unitSystem)}</td>
                        <td>
                          {fMeta.label} <span style={{ color: 'var(--ink-muted)' }}>({fMeta.pricePerSqft})</span>
                        </td>
                        <td>{r.notes || '—'}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {/* Pinned Indian Interior Specifications */}
          {pinnedSpecs.length > 0 && (
            <div className="brief-section">
              <h3>Shortlisted Building &amp; Interior Specifications ({pinnedSpecs.length})</h3>
              <table className="brief-table">
                <thead>
                  <tr>
                    <th>Material / Spec</th>
                    <th>Market Range</th>
                    <th>Humidity / Termite</th>
                    <th>Best Used In</th>
                  </tr>
                </thead>
                <tbody>
                  {pinnedSpecs.map((spec) => (
                    <tr key={spec.id}>
                      <td><strong>{spec.name}</strong></td>
                      <td className="mono">{spec.priceRange}</td>
                      <td>{spec.humidity} · {spec.termite}</td>
                      <td>{spec.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Exterior Coatings, Annual Reserve & Interior Budget Summary */}
          <div className="brief-section" id="brief-coatings-summary">
            <h3>Exterior Coatings, Maintenance &amp; Interior Budget Summary</h3>
            <table className="brief-table">
              <tbody>
                <tr>
                  <th style={{ width: '24%' }}>Outdoor Exterior Paint</th>
                  <td>
                    {boq.extPaintMeta.label}{' '}
                    <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                      ({formatArea(boq.exteriorWallSqft, unitSystem)} · {boq.extPaintMeta.warranty})
                    </span>
                  </td>
                  <th style={{ width: '24%' }}>Terrace Waterproofing</th>
                  <td>
                    {boq.terraceMeta.label}{' '}
                    <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                      ({formatArea(boq.terraceSqft, unitSystem)} · {boq.terraceMeta.tempDrop} cooler)
                    </span>
                  </td>
                </tr>
                <tr>
                  <th>Annual Finishing Reserve</th>
                  <td className="mono">
                    <strong>{formatINR(maint.avgAnnualReserve)} / yr</strong>{' '}
                    <span style={{ color: 'var(--ink-muted)' }}>
                      (5-yr lifecycle incl. wash &amp; recoat: {formatINR(maint.totalLifecycleCost)})
                    </span>
                  </td>
                  <th>Whole-Home Interior Est.</th>
                  <td className="mono">
                    <strong>{formatINR(homeInteriors.total)}</strong>{' '}
                    <span style={{ color: 'var(--ink-muted)' }}>
                      (across {homeInteriors.roomCount} rooms; incl. room flooring, deduplicated in Civil BOQ)
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Approved Brand Specification Summary for Contractor */}
          <div className="brief-section">
            <h3>Approved Brand Specification ({metrics.tier.label} Package · {metrics.cityMeta.shortLabel})</h3>
            <table className="brief-table">
              <thead>
                <tr>
                  <th style={{ width: '36%' }}>Category</th>
                  <th>Committed Brand / Specification</th>
                </tr>
              </thead>
              <tbody>
                {BRAND_MATRIX.map((b) => (
                  <tr key={b.category}>
                    <td><strong>{b.category}</strong></td>
                    <td>{b[costTier] || b.standard}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Vastu, Climate & Technical Notes */}
          <div className="brief-section">
            <h3>Architect, Vastu &amp; South India Climate Checks</h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, lineHeight: 1.7 }}>
              {checks.map((c, idx) => (
                <li key={idx}>
                  <strong>{c.title}:</strong> {c.detail}
                </li>
              ))}
            </ul>
            <p style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 14 }}>
              Note: This conceptual dossier expresses the homeowner&apos;s functional vision. Final structural sizing,
              soil foundation design, and statutory CMDA / DTCP / Panchayat approval drawings must be prepared and
              stamped by a licensed Tamil Nadu architect and structural engineer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
