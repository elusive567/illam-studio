import React, { useState } from 'react';
import { X, Save, Trash2, Upload, GitCompare } from 'lucide-react';
import {
  calculatePlanMetrics,
  evaluateDesignChecks,
  formatArea,
  formatINR,
} from '../utils/units';
import { ROOF_STYLES } from '../data/catalog';

export default function SavedPlansModal({
  currentPlan,
  currentCostTier,
  savedPlans,
  onSaveCurrent,
  onLoadSaved,
  onDeleteSaved,
  unitSystem,
  onClose,
}) {
  const [label, setLabel] = useState(currentPlan.title || 'Option A');
  const [compareIds, setCompareIds] = useState(() => savedPlans.slice(0, 2).map((p) => p.id));

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const activeEntry = {
    id: '__current__',
    name: `Active: ${currentPlan.title}`,
    costTier: currentCostTier,
    plan: currentPlan,
  };

  const compareEntries = [
    activeEntry,
    ...savedPlans.filter((sp) => compareIds.includes(sp.id)),
  ];

  const handleSave = () => {
    const clean = label.trim() || currentPlan.title || 'Saved Layout';
    onSaveCurrent(clean);
    setLabel('');
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Save and compare house layouts">
      <div className="brief-modal" style={{ maxWidth: 920 }}>
        <div className="brief-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <GitCompare size={16} color="#2f664f" />
            <h2>Save &amp; Compare Layouts (Option A vs. Option B)</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <div className="brief-scroll" style={{ padding: 20 }}>
          {/* Save Current Layout Bar */}
          <div className="save-plan-bar">
            <input
              id="save-plan-name-input"
              className="input"
              type="text"
              placeholder='e.g. "Option A — With Mutram Courtyard"'
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
            <button id="save-current-plan-btn" type="button" className="btn btn-palm" onClick={handleSave}>
              <Save size={14} /> Save Current Plan
            </button>
          </div>

          {/* Saved List */}
          {savedPlans.length === 0 ? (
            <div className="hint-box" style={{ marginTop: 12 }}>
              No saved layouts yet. Click <strong>Save Current Plan</strong> above, then switch templates
              or edit rooms and save a second option to compare them side-by-side!
            </div>
          ) : (
            <div className="saved-list">
              {savedPlans.map((sp) => {
                const m = calculatePlanMetrics(sp.plan, sp.costTier);
                const checked = compareIds.includes(sp.id);
                return (
                  <div className={`saved-row ${checked ? 'selected' : ''}`} key={sp.id}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', flex: 1 }}>
                      <input type="checkbox" checked={checked} onChange={() => toggleCompare(sp.id)} />
                      <div>
                        <strong>{sp.name}</strong>
                        <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                          {m.cityMeta.shortLabel} · {sp.plan.plot.width}&apos;×{sp.plan.plot.depth}&apos; · {formatINR(m.allInCost)} · {sp.savedAt}
                        </div>
                      </div>
                    </label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-sm" onClick={() => onLoadSaved(sp)}>
                        <Upload size={12} /> Load
                      </button>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => onDeleteSaved(sp.id)} aria-label="Delete saved plan">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Side-by-Side Comparison Matrix */}
          <div style={{ marginTop: 20 }}>
            <h3 className="section-title" style={{ marginBottom: 10 }}>
              Side-by-Side Comparison ({compareEntries.length} Option{compareEntries.length > 1 ? 's' : ''})
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="brief-table">
                <thead>
                  <tr>
                    <th style={{ width: '24%' }}>Metric</th>
                    {compareEntries.map((entry) => (
                      <th key={entry.id}>{entry.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>TN City &amp; Facing</strong></td>
                    {compareEntries.map((e) => {
                      const m = calculatePlanMetrics(e.plan, e.costTier);
                      return (
                        <td key={e.id}>
                          {m.cityMeta.shortLabel} · {e.plan.plot.roadFacing}-Facing ({e.plan.plot.roadWidthFt || 30}&apos; Rd)
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td><strong>Plot Size</strong></td>
                    {compareEntries.map((e) => {
                      const m = calculatePlanMetrics(e.plan, e.costTier);
                      return (
                        <td key={e.id} className="mono">
                          {e.plan.plot.width}&apos;×{e.plan.plot.depth}&apos; ({m.plotCents.toFixed(2)} Cents)
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td><strong>Floors &amp; Style</strong></td>
                    {compareEntries.map((e) => (
                      <td key={e.id}>
                        {e.plan.plot.floors === 1 ? 'G' : `G+${e.plan.plot.floors - 1}`} · {(ROOF_STYLES.find((r) => r.id === e.plan.plot.roofStyle)?.label || e.plan.plot.roofStyle)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Carpet / Built-Up (+14%)</strong></td>
                    {compareEntries.map((e) => {
                      const m = calculatePlanMetrics(e.plan, e.costTier);
                      return (
                        <td key={e.id} className="mono">
                          {formatArea(m.carpetArea, unitSystem)} / {formatArea(m.totalBuiltUp, unitSystem)}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td><strong>FSI / GF Coverage</strong></td>
                    {compareEntries.map((e) => {
                      const m = calculatePlanMetrics(e.plan, e.costTier);
                      return (
                        <td key={e.id} className="mono">
                          {m.fsi.toFixed(2)} · {m.coveragePct.toFixed(0)}% ({m.openPct.toFixed(0)}% open)
                        </td>
                      );
                    })}
                  </tr>
                  <tr style={{ background: 'var(--bg-surface-warm)' }}>
                    <td><strong>All-In Turnkey Budget</strong></td>
                    {compareEntries.map((e) => {
                      const m = calculatePlanMetrics(e.plan, e.costTier);
                      return (
                        <td key={e.id} className="mono" style={{ fontWeight: 700, color: 'var(--accent-terracotta-dark)' }}>
                          {formatINR(m.allInCost)} (₹{m.effectiveRatePerSqft.toLocaleString('en-IN')}/sq.ft)
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td><strong>Architect &amp; Vastu Checks</strong></td>
                    {compareEntries.map((e) => {
                      const checks = evaluateDesignChecks(e.plan);
                      const passed = checks.filter((c) => c.status === 'pass').length;
                      return (
                        <td key={e.id} className="mono">
                          {passed} / {checks.length} passed
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
