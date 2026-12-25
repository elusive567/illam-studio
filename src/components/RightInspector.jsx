import React from 'react';
import {
  Trash2,
  Copy,
  X,
  RotateCw,
  CheckCircle2,
  AlertTriangle,
  Info,
  IndianRupee,
  Bath,
  Check,
} from 'lucide-react';
import RoomVisualCard from './RoomVisualCard';
import { FLOOR_FINISHES, ROOM_TYPES, FURNITURE_MAP } from '../data/catalog';
import { calculateRoomInteriorCost } from '../data/boq';
import { hasAttachedBath } from '../utils/attachBath';
import {
  COST_TIERS,
  M_PER_FT,
  calculatePlanMetrics,
  evaluateDesignChecks,
  formatArea,
  formatINR,
  formatLengthShort,
  getFloorShortLabel,
  canvasEdgeToCompass,
} from '../utils/units';

const EDGE_SHORT = { N: 'Top', S: 'Bot', E: 'Right', W: 'Left' };

export default function RightInspector({
  plan,
  selectedRoom,
  onClearSelection,
  onUpdateRoom,
  onDeleteRoom,
  onDuplicateRoom,
  onAttachBath,
  onRemoveOpening,
  onRemoveFurniture,
  onRotateFurniture,
  unitSystem,
  costTier,
  onCostTierChange,
  autoFocus3D,
  onToggleAutoFocus3D,
  onFocusRoom3D,
}) {
  const metrics = calculatePlanMetrics(plan, costTier);
  const checks = evaluateDesignChecks(plan);

  const isMetric = unitSystem === 'metric';
  const toDisplayVal = (ft) => (isMetric ? Number((ft * M_PER_FT).toFixed(2)) : ft);
  const fromDisplayVal = (val) => (isMetric ? Number((val / M_PER_FT).toFixed(2)) : val);
  const unitSuffix = isMetric ? 'm' : 'ft';

  return (
    <aside className="rail rail-right" aria-label="Inspector and Indian metrics">
      <div className="rail-scroll">
        {/* Selected Room Inspector + Room-by-Room Visual Card */}
        {selectedRoom && (
          <div className="panel-section">
            <div className="section-label">
              <span>Selected Room · {getFloorShortLabel(selectedRoom.floor)}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button
                  id="inspector-delete-room-top"
                  type="button"
                  className="btn btn-danger btn-xs"
                  style={{ height: 22, padding: '0 7px', fontSize: 10.5 }}
                  onClick={() => onDeleteRoom(selectedRoom.id)}
                  title="Delete room (Del / Backspace)"
                >
                  <Trash2 size={11} />
                  <span>Delete</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ height: 22, minWidth: 22, padding: 2 }}
                  onClick={onClearSelection}
                  title="Close room inspector"
                >
                  <X size={13} />
                </button>
              </div>
            </div>

            {/* 1-Click Attach Bath for Bedrooms */}
            {(selectedRoom.type === 'master_bed' || selectedRoom.type === 'bedroom') &&
              onAttachBath &&
              (() => {
                const linked = hasAttachedBath(plan.rooms, selectedRoom);
                return (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                      marginBottom: 8,
                      padding: '6px 8px',
                      borderRadius: 6,
                      background: linked ? 'var(--accent-palm-soft)' : 'var(--bg-surface-warm)',
                      border: linked ? '1px solid #b8d8c8' : '1px solid var(--border-hairline)',
                    }}
                  >
                    <span style={{ fontSize: 11, fontWeight: 600, color: linked ? 'var(--accent-palm)' : 'var(--ink-secondary)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      {linked ? <Check size={12} /> : <Bath size={12} />}
                      {linked ? 'Attached Bath Linked' : 'No en-suite bath yet'}
                    </span>
                    <button
                      id="inspector-attach-bath-btn"
                      type="button"
                      className={`btn btn-sm ${linked ? '' : 'btn-palm'}`}
                      style={{ height: 24, padding: '0 9px', fontSize: 11 }}
                      onClick={() => onAttachBath(selectedRoom.id)}
                      title="Automatically place a zero-overlap attached bathroom with door & ventilator"
                    >
                      <Bath size={11} />
                      <span>{linked ? '+ Add Another' : '+ Attach Bath'}</span>
                    </button>
                  </div>
                );
              })()}

            {/* Room-by-Room Visual Preview Card */}
            <RoomVisualCard
              room={selectedRoom}
              wallFinishId={plan.plot.wallFinish}
              unitSystem={unitSystem}
              autoFocus3D={autoFocus3D}
              onToggleAutoFocus={onToggleAutoFocus3D}
              onFocusNow={() => onFocusRoom3D?.(selectedRoom.id)}
              selectedStyle={selectedRoom.interiorConfig?.style || (selectedRoom.type === 'living' ? 'photo' : 'modern')}
              onChangeStyle={(style) =>
                onUpdateRoom(selectedRoom.id, {
                  interiorConfig: { ...(selectedRoom.interiorConfig || {}), style },
                })
              }
            />

            {/* HomeLane-Style Live Room Interior Quote */}
            {!selectedRoom.openToSky && selectedRoom.type !== 'sump_rwh' && (() => {
              const quote = calculateRoomInteriorCost(selectedRoom, metrics.cityMeta?.multiplier || 1);
              const cfg = selectedRoom.interiorConfig || {};
              const patchCfg = (p) =>
                onUpdateRoom(selectedRoom.id, { interiorConfig: { ...cfg, ...p } });
              const isKitchen = selectedRoom.type === 'kitchen_wet' || selectedRoom.type === 'kitchen_dry';
              const isBed = selectedRoom.type === 'master_bed' || selectedRoom.type === 'bedroom';
              const isLivingOnly = selectedRoom.type === 'living';
              const isDiningOnly = selectedRoom.type === 'dining';
              const isLiving = isLivingOnly || isDiningOnly;
              const isBath = selectedRoom.type === 'bath';
              const isPooja = selectedRoom.type === 'pooja';
              const hasUniversal = isKitchen || isBed || isLiving;

              return (
                <div className="room-quote-box" id="room-quote-box">
                  <div className="room-quote-head">
                    <span>Live Interior Estimate ({metrics.cityMeta.shortLabel})</span>
                    <strong className="mono" id="room-quote-total">{formatINR(quote.total)}</strong>
                  </div>

                  {isKitchen && (
                    <div className="room-quote-controls">
                      <div className="quote-row">
                        <span className="quote-lbl">Shape</span>
                        <div className="quote-pills">
                          {[
                            { id: 'l_shape', label: 'L' },
                            { id: 'u_shape', label: 'U' },
                            { id: 'parallel', label: 'II' },
                            { id: 'straight', label: 'Straight' },
                          ].map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              className={`q-pill ${(cfg.shape || 'l_shape') === o.id ? 'active' : ''}`}
                              onClick={() => patchCfg({ shape: o.id })}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="quote-row">
                        <span className="quote-lbl">Core</span>
                        <div className="quote-pills">
                          {[
                            { id: 'bwr', label: 'BWR' },
                            { id: 'hdhmr', label: 'HDHMR' },
                            { id: 'bwp', label: 'BWP' },
                          ].map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              className={`q-pill ${(cfg.core || 'bwp') === o.id ? 'active' : ''}`}
                              onClick={() => patchCfg({ core: o.id })}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="quote-row">
                        <span className="quote-lbl">Shutter</span>
                        <div className="quote-pills">
                          {[
                            { id: 'laminate', label: 'Lam' },
                            { id: 'acrylic', label: 'Acrylic' },
                            { id: 'pu', label: 'PU' },
                          ].map((o) => (
                            <button
                              key={o.id}
                              id={`kitchen-finish-${o.id}`}
                              type="button"
                              className={`q-pill ${(cfg.finish || 'laminate') === o.id ? 'active' : ''}`}
                              onClick={() => patchCfg({ finish: o.id })}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="quote-row">
                        <span className="quote-lbl">Top</span>
                        <div className="quote-pills">
                          {[
                            { id: 'granite', label: 'Granite' },
                            { id: 'quartz', label: 'Quartz' },
                          ].map((o) => (
                            <button
                              key={o.id}
                              id={`kitchen-top-${o.id}`}
                              type="button"
                              className={`q-pill ${(cfg.countertop || 'granite') === o.id ? 'active' : ''}`}
                              onClick={() => patchCfg({ countertop: o.id })}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="kitchen-pantry-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.tallPantry)}
                          onChange={(e) => patchCfg({ tallPantry: e.target.checked })}
                        />
                        <span>Tall Pantry Unit + Loft Cabinets</span>
                      </label>
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="kitchen-appliances-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.appliancesPack)}
                          onChange={(e) => patchCfg({ appliancesPack: e.target.checked })}
                        />
                        <span>Hob, Chimney &amp; RO/DW Points</span>
                      </label>
                    </div>
                  )}

                  {isBed && (
                    <div className="room-quote-controls">
                      <div className="quote-row">
                        <span className="quote-lbl">Wardrobe</span>
                        <div className="quote-pills">
                          {[6, 8, 10].map((ft) => (
                            <button
                              key={ft}
                              type="button"
                              className={`q-pill ${(cfg.wardrobeFt || (selectedRoom.type === 'master_bed' ? 8 : 6)) === ft ? 'active' : ''}`}
                              onClick={() => patchCfg({ wardrobeFt: ft })}
                            >
                              {ft}&apos;
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="quote-row">
                        <span className="quote-lbl">Finish</span>
                        <div className="quote-pills">
                          {['laminate', 'acrylic', 'veneer'].map((fin) => (
                            <button
                              key={fin}
                              type="button"
                              className={`q-pill ${(cfg.finish || 'laminate') === fin ? 'active' : ''}`}
                              onClick={() => patchCfg({ finish: fin })}
                            >
                              {fin === 'laminate' ? 'Lam' : fin === 'acrylic' ? 'Acrylic' : 'Veneer'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="bed-loft-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.loftStorage)}
                          onChange={(e) => patchCfg({ loftStorage: e.target.checked })}
                        />
                        <span>Overhead Loft Cabinets</span>
                      </label>
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="bed-study-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.studyDresser)}
                          onChange={(e) => patchCfg({ studyDresser: e.target.checked })}
                        />
                        <span>Study / Dresser + Bed Back Panel</span>
                      </label>
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="bed-ac-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.acPiping)}
                          onChange={(e) => patchCfg({ acPiping: e.target.checked })}
                        />
                        <span>Concealed Split AC Copper &amp; Drain</span>
                      </label>
                    </div>
                  )}

                  {isLivingOnly && (
                    <div className="room-quote-controls">
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="living-foyer-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.foyerUnit)}
                          onChange={(e) => patchCfg({ foyerUnit: e.target.checked })}
                        />
                        <span>Foyer Shoe Rack &amp; Privacy Jaali</span>
                      </label>
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="living-tv-fluted"
                          type="checkbox"
                          checked={cfg.tvPanelling === 'fluted_stone'}
                          onChange={(e) =>
                            patchCfg({ tvPanelling: e.target.checked ? 'fluted_stone' : 'basic' })
                          }
                        />
                        <span>Fluted Louver + Stone TV Wall</span>
                      </label>
                    </div>
                  )}

                  {isDiningOnly && (
                    <div className="room-quote-controls">
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="dining-crockery-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.crockeryBar)}
                          onChange={(e) => patchCfg({ crockeryBar: e.target.checked })}
                        />
                        <span>Full Crockery &amp; Wash Unit</span>
                      </label>
                    </div>
                  )}

                  {isBath && (
                    <div className="room-quote-controls">
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="bath-glass-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.glassPartition)}
                          onChange={(e) => patchCfg({ glassPartition: e.target.checked })}
                        />
                        <span>Glass Shower Partition (Dry/Wet)</span>
                      </label>
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="bath-vanity-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.vanityUnit)}
                          onChange={(e) => patchCfg({ vanityUnit: e.target.checked })}
                        />
                        <span>WPC Vanity + LED Mirror</span>
                      </label>
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="bath-geyser-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.geyserExhaust)}
                          onChange={(e) => patchCfg({ geyserExhaust: e.target.checked })}
                        />
                        <span>Geyser + Silent Exhaust Fan</span>
                      </label>
                    </div>
                  )}

                  {isPooja && (
                    <div className="room-quote-controls">
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="pooja-jaali-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.backlitJaali)}
                          onChange={(e) => patchCfg({ backlitJaali: e.target.checked })}
                        />
                        <span>Backlit Stone Jaali &amp; Brass Frame</span>
                      </label>
                    </div>
                  )}

                  {(isBed || isLiving) && (
                    <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                      <input
                        type="checkbox"
                        checked={Boolean(cfg.falseCeiling)}
                        onChange={(e) => patchCfg({ falseCeiling: e.target.checked })}
                      />
                      <span>Include Gypsum False Ceiling + Warm LEDs</span>
                    </label>
                  )}

                  {hasUniversal && (
                    <div className="room-quote-controls room-quote-universal">
                      <div className="quote-row">
                        <span className="quote-lbl">Wall</span>
                        <div className="quote-pills">
                          {[
                            { id: 'standard', label: 'Std' },
                            { id: 'royale', label: 'Royale' },
                            { id: 'texture_wallpaper', label: 'Texture' },
                          ].map((o) => (
                            <button
                              key={o.id}
                              id={`room-wall-${o.id}`}
                              type="button"
                              className={`q-pill ${(cfg.wallFinish || 'standard') === o.id ? 'active' : ''}`}
                              onClick={() => patchCfg({ wallFinish: o.id })}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="quote-row">
                        <span className="quote-lbl">Light</span>
                        <div className="quote-pills">
                          {[
                            { id: 'basic', label: 'Basic' },
                            { id: 'layered', label: 'Layered + BLDC' },
                          ].map((o) => (
                            <button
                              key={o.id}
                              id={`room-light-${o.id}`}
                              type="button"
                              className={`q-pill ${(cfg.lightingTier || 'basic') === o.id ? 'active' : ''}`}
                              onClick={() => patchCfg({ lightingTier: o.id })}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="autofocus-toggle" style={{ fontSize: 10.5 }}>
                        <input
                          id="room-curtains-toggle"
                          type="checkbox"
                          checked={Boolean(cfg.curtainsMesh)}
                          onChange={(e) => patchCfg({ curtainsMesh: e.target.checked })}
                        />
                        <span>Curtains / Blinds &amp; Mosquito Mesh</span>
                      </label>
                    </div>
                  )}

                  <div className="room-quote-lines">
                    {quote.breakdown.map((b, i) => (
                      <div className="quote-line" key={i}>
                        <span>{b.label}</span>
                        <span className="mono">{formatINR(b.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="field">
              <label htmlFor="room-label-input">Room Name</label>
              <input
                id="room-label-input"
                className="input"
                type="text"
                value={selectedRoom.label}
                onChange={(e) => onUpdateRoom(selectedRoom.id, { label: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="room-type-select">Room Category</label>
              <select
                id="room-type-select"
                className="select"
                value={selectedRoom.type}
                onChange={(e) => onUpdateRoom(selectedRoom.id, { type: e.target.value })}
              >
                {ROOM_TYPES.map((rt) => (
                  <option key={rt.id} value={rt.id}>
                    {rt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-grid-4">
              <div className="field">
                <label>X ({unitSuffix})</label>
                <input
                  className="input input-mono"
                  type="number"
                  step={isMetric ? '0.1' : '0.5'}
                  value={toDisplayVal(selectedRoom.x)}
                  onChange={(e) =>
                    onUpdateRoom(selectedRoom.id, { x: Math.max(0, fromDisplayVal(Number(e.target.value) || 0)) })
                  }
                />
              </div>
              <div className="field">
                <label>Y ({unitSuffix})</label>
                <input
                  className="input input-mono"
                  type="number"
                  step={isMetric ? '0.1' : '0.5'}
                  value={toDisplayVal(selectedRoom.y)}
                  onChange={(e) =>
                    onUpdateRoom(selectedRoom.id, { y: Math.max(0, fromDisplayVal(Number(e.target.value) || 0)) })
                  }
                />
              </div>
              <div className="field">
                <label>W ({unitSuffix})</label>
                <input
                  className="input input-mono"
                  type="number"
                  min={isMetric ? '0.9' : '3'}
                  step={isMetric ? '0.1' : '0.5'}
                  value={toDisplayVal(selectedRoom.w)}
                  onChange={(e) =>
                    onUpdateRoom(selectedRoom.id, { w: Math.max(3, fromDisplayVal(Number(e.target.value) || 3)) })
                  }
                />
              </div>
              <div className="field">
                <label>D ({unitSuffix})</label>
                <input
                  className="input input-mono"
                  type="number"
                  min={isMetric ? '0.9' : '3'}
                  step={isMetric ? '0.1' : '0.5'}
                  value={toDisplayVal(selectedRoom.d)}
                  onChange={(e) =>
                    onUpdateRoom(selectedRoom.id, { d: Math.max(3, fromDisplayVal(Number(e.target.value) || 3)) })
                  }
                />
              </div>
            </div>

            <div className="field-grid" style={{ alignItems: 'center' }}>
              <label className="toggle-row" style={{ padding: '4px 7px' }}>
                <span style={{ fontSize: 11, fontWeight: 600 }}>Open to Sky</span>
                <input
                  type="checkbox"
                  checked={Boolean(selectedRoom.openToSky)}
                  onChange={(e) =>
                    onUpdateRoom(selectedRoom.id, { openToSky: e.target.checked, semiOpen: false })
                  }
                />
              </label>
              <label className="toggle-row" style={{ padding: '4px 7px' }}>
                <span style={{ fontSize: 11, fontWeight: 600 }}>Semi-Open</span>
                <input
                  type="checkbox"
                  checked={Boolean(selectedRoom.semiOpen)}
                  onChange={(e) =>
                    onUpdateRoom(selectedRoom.id, { semiOpen: e.target.checked, openToSky: false })
                  }
                />
              </label>
            </div>

            <div className="field">
              <label>Indian Flooring (live 3D + preview)</label>
              <div className="swatch-grid">
                {FLOOR_FINISHES.map((ff) => (
                  <button
                    key={ff.id}
                    type="button"
                    className={`swatch-option ${selectedRoom.finish === ff.id ? 'active' : ''}`}
                    onClick={() => onUpdateRoom(selectedRoom.id, { finish: ff.id })}
                    title={`${ff.label} · ${ff.pricePerSqft}/sq.ft`}
                  >
                    <span className="swatch-circle" style={{ background: ff.color }} />
                    <span>{ff.shortLabel}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedRoom.openings?.length > 0 && (
              <div className="field">
                <label>Doors &amp; Windows ({selectedRoom.openings.length})</label>
                <div className="item-chip-list">
                  {selectedRoom.openings.map((op) => (
                    <div className="item-chip" key={op.id}>
                      <span>
                        <strong style={{ textTransform: 'capitalize' }}>{op.kind}</strong> ·{' '}
                        {EDGE_SHORT[op.wall]} ({canvasEdgeToCompass(op.wall, plan.plot.roadFacing)}) ·{' '}
                        <span className="mono">{formatLengthShort(op.width, unitSystem)}</span>
                      </span>
                      <button
                        type="button"
                        className="item-chip-remove"
                        onClick={() => onRemoveOpening(selectedRoom.id, op.id)}
                        aria-label="Remove opening"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedRoom.furniture?.length > 0 && (
              <div className="field">
                <label>Furniture ({selectedRoom.furniture.length}) — drag inside room</label>
                <div className="item-chip-list">
                  {selectedRoom.furniture.map((fu) => (
                    <div className="item-chip" key={fu.id}>
                      <span>
                        {FURNITURE_MAP[fu.preset]?.label || fu.preset}{' '}
                        <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                          {formatLengthShort(fu.w, unitSystem)}×{formatLengthShort(fu.d, unitSystem)}
                        </span>
                      </span>
                      <div style={{ display: 'inline-flex', gap: 2 }}>
                        <button
                          type="button"
                          className="item-chip-remove"
                          onClick={() => onRotateFurniture?.(selectedRoom.id, fu.id)}
                          title="Rotate 90°"
                          aria-label="Rotate furniture"
                        >
                          <RotateCw size={11} />
                        </button>
                        <button
                          type="button"
                          className="item-chip-remove"
                          onClick={() => onRemoveFurniture(selectedRoom.id, fu.id)}
                          aria-label="Remove furniture"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="room-notes">Architect Notes</label>
              <textarea
                id="room-notes"
                className="textarea"
                value={selectedRoom.notes || ''}
                placeholder="Ceiling fan point, wardrobe depth, material preference..."
                onChange={(e) => onUpdateRoom(selectedRoom.id, { notes: e.target.value })}
              />
            </div>

            <div className="field-grid">
              <button type="button" className="btn btn-sm" onClick={() => onDuplicateRoom(selectedRoom.id)}>
                <Copy size={12} /> Duplicate
              </button>
              <button type="button" className="btn btn-sm btn-danger" onClick={() => onDeleteRoom(selectedRoom.id)}>
                <Trash2 size={12} /> Delete
              </button>
            </div>
          </div>
        )}

        {/* Indian Plot & Area Metrics */}
        <div className="panel-section">
          <div className="section-label">
            <span>Plot &amp; Architect Area Summary</span>
            <span className="mono">{formatLengthShort(plan.plot.roadWidthFt || 30, unitSystem)} Rd</span>
          </div>
          <div className="metrics-primary">
            <div className="metric-hero">
              <div>
                <div className="metric-k">Total Plot Area</div>
                <div className="metric-hero-val">{formatArea(metrics.plotArea, unitSystem)}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="metric-hero-sub">{metrics.plotCents.toFixed(2)} Cents</div>
                <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }} className="mono">
                  {metrics.plotGrounds.toFixed(2)} Ground
                </div>
              </div>
            </div>

            <div className="metric-kv-grid">
              <div className="metric-kv">
                <div className="metric-k">Room Carpet</div>
                <div className="metric-v">{formatArea(metrics.carpetArea, unitSystem)}</div>
              </div>
              <div className="metric-kv">
                <div className="metric-k">Built-Up (+14%)</div>
                <div className="metric-v">{formatArea(metrics.totalBuiltUp, unitSystem)}</div>
              </div>
              <div className="metric-kv">
                <div className="metric-k">FSI Achieved</div>
                <div className="metric-v">
                  {metrics.fsi.toFixed(2)}{' '}
                  <span style={{ fontSize: 9.5, color: 'var(--ink-muted)' }}>
                    / ~{metrics.recommendedMaxFsi}
                  </span>
                </div>
              </div>
              <div className="metric-kv">
                <div className="metric-k">GF Coverage</div>
                <div className="metric-v">
                  {metrics.coveragePct.toFixed(0)}%{' '}
                  <span style={{ fontSize: 10, color: 'var(--accent-palm)' }}>
                    ({metrics.openPct.toFixed(0)}% open)
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 10.5 }} className="mono">
              {Object.entries(metrics.perFloor).map(([fIdx, area]) => (
                <span
                  key={fIdx}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                    borderRadius: 4,
                    padding: '2px 6px',
                  }}
                >
                  {getFloorShortLabel(Number(fIdx))}: {formatArea(area, unitSystem)}
                </span>
              ))}
            </div>
            <div style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
              TNCDBR 2019 ({formatLengthShort(plan.plot.roadWidthFt || 30, unitSystem)} road): {metrics.permittedFsiNote} · Plinth{' '}
              {formatLengthShort(plan.plot.plinthHeightFt || 2.5, unitSystem)}
              {plan.plot.floors > 1 ? ` · ~${metrics.requiredRisers} stair risers/floor` : ' · Single Floor (G)'}
            </div>
          </div>
        </div>

        {/* Indicative TN Construction & All-In Turnkey Budget */}
        <div className="panel-section">
          <div className="section-label">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <IndianRupee size={11} /> {metrics.cityMeta.shortLabel} Budget
            </span>
            <span className="mono">
              {isMetric
                ? `₹${Math.round(metrics.effectiveRatePerSqft * 10.7639).toLocaleString('en-IN')}/sq.m`
                : `₹${metrics.effectiveRatePerSqft.toLocaleString('en-IN')}/sq.ft`}
            </span>
          </div>

          <div className="cost-box">
            <div className="floor-pills">
              {Object.values(COST_TIERS).map((t) => (
                <button
                  key={t.id}
                  id={`cost-tier-${t.id}`}
                  type="button"
                  className={`pill-btn ${costTier === t.id ? 'active' : ''}`}
                  style={{ fontSize: 10.5, padding: '4px 6px' }}
                  onClick={() => onCostTierChange(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink-muted)' }}>
                Est. All-In Turnkey (+15% Site &amp; Fees)
              </div>
              <div className="cost-total">{formatINR(metrics.allInCost)}</div>
              <div style={{ fontSize: 10.5, color: 'var(--ink-secondary)' }}>
                Build Only: <strong className="mono">{formatINR(metrics.estimatedCost)}</strong> · Site/EB/Approvals:{' '}
                <strong className="mono">{formatINR(metrics.siteAndApprovalsCost)}</strong>
              </div>
            </div>

            <div className="cost-bar" aria-hidden="true">
              <div className="cost-bar-civil" style={{ width: `${(metrics.civilCost / Math.max(1, metrics.allInCost)) * 100}%` }} />
              <div className="cost-bar-interior" style={{ width: `${(metrics.interiorCost / Math.max(1, metrics.allInCost)) * 100}%` }} />
              <div style={{ flex: 1, background: '#b88635' }} />
            </div>

            <div className="cost-legend mono" style={{ flexWrap: 'wrap', gap: 4 }}>
              <span>Civil: {formatINR(metrics.civilCost)}</span>
              <span>Interiors: {formatINR(metrics.interiorCost)}</span>
              <span style={{ color: '#875f1a' }}>Site/Fees: {formatINR(metrics.siteAndApprovalsCost)}</span>
            </div>
            <div style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
              Site/Fees covers compound wall, sump, septic/STP, borewell, TNPDCL (TANGEDCO) EB, DTCP/CMDA &amp; architect fees.
            </div>
          </div>
        </div>

        {/* Vastu, Climate & Architect Checks */}
        <div className="panel-section">
          <div className="section-label">Architect, Vastu &amp; Climate Checks</div>
          <div className="check-list">
            {checks.map((c, idx) => (
              <div className={`check-item ${c.status}`} key={idx}>
                {c.status === 'pass' ? (
                  <CheckCircle2 size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                ) : c.status === 'tip' ? (
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                ) : (
                  <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                )}
                <div>
                  <strong>{c.title}</strong>
                  {c.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
