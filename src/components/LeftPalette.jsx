import React, { useState } from 'react';
import { Compass, LayoutGrid, DoorOpen, Layers, Plus } from 'lucide-react';
import {
  ROOM_TYPES,
  ROOM_GROUPS,
  OPENING_PRESETS,
  FURNITURE_PRESETS,
  WALL_FINISHES,
} from '../data/catalog';
import {
  TN_CITY_LIST,
  SOIL_TYPES,
  PLOT_SHAPES,
  NEIGHBOR_OPTIONS,
  formatLengthShort,
  getFloorLabel,
  canvasEdgeToCompass,
  sqftToCents,
  sqftToGrounds,
} from '../utils/units';

export default function LeftPalette({
  plan,
  activeFloor,
  onActiveFloorChange,
  onUpdatePlot,
  onAddRoom,
  selectedRoom,
  onAddOpening,
  onAddFurniture,
  overlays,
  onToggleOverlay,
  gridSnap,
  onGridSnapChange,
  unitSystem,
}) {
  const [tab, setTab] = useState('rooms');
  const [targetWall, setTargetWall] = useState('S');

  const plotArea = plan.plot.width * plan.plot.depth;
  const siteBrief = plan.plot.siteBrief || {};

  const updateSiteBrief = (patch) => {
    onUpdatePlot({
      siteBrief: { ...siteBrief, ...patch },
    });
  };

  return (
    <aside className="rail rail-left" aria-label="Architecture palette">
      <div className="rail-tabs" role="tablist">
        <button
          id="palette-tab-plot"
          type="button"
          className={`rail-tab ${tab === 'plot' ? 'active' : ''}`}
          onClick={() => setTab('plot')}
        >
          <Compass size={15} />
          Plot
        </button>
        <button
          id="palette-tab-rooms"
          type="button"
          className={`rail-tab ${tab === 'rooms' ? 'active' : ''}`}
          onClick={() => setTab('rooms')}
        >
          <LayoutGrid size={15} />
          Rooms
        </button>
        <button
          id="palette-tab-items"
          type="button"
          className={`rail-tab ${tab === 'items' ? 'active' : ''}`}
          onClick={() => setTab('items')}
        >
          <DoorOpen size={15} />
          Items
        </button>
        <button
          id="palette-tab-overlays"
          type="button"
          className={`rail-tab ${tab === 'overlays' ? 'active' : ''}`}
          onClick={() => setTab('overlays')}
        >
          <Layers size={15} />
          Layers
        </button>
      </div>

      <div className="rail-scroll">
        {tab === 'plot' && (
          <>
            <div className="panel-section">
              <div className="section-label">
                <span>Plot &amp; City (ft)</span>
                <span className="mono">{Math.round(plotArea).toLocaleString('en-IN')} sq.ft</span>
              </div>
              <div className="field" style={{ marginBottom: 8 }}>
                <label htmlFor="plot-city-select">TN City / Region (live rates)</label>
                <select
                  id="plot-city-select"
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
              </div>
              <div className="field-grid">
                <div className="field">
                  <label htmlFor="plot-width">Width (ft)</label>
                  <input
                    id="plot-width"
                    className="input input-mono"
                    type="number"
                    min="18"
                    max="120"
                    step="1"
                    value={plan.plot.width}
                    onChange={(e) =>
                      onUpdatePlot({ width: Math.max(18, Math.min(120, Number(e.target.value) || 30)) })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="plot-depth">Depth (ft)</label>
                  <input
                    id="plot-depth"
                    className="input input-mono"
                    type="number"
                    min="20"
                    max="150"
                    step="1"
                    value={plan.plot.depth}
                    onChange={(e) =>
                      onUpdatePlot({ depth: Math.max(20, Math.min(150, Number(e.target.value) || 40)) })
                    }
                  />
                </div>
              </div>
              <div className="hint-box hint-box-palm">
                <strong>{sqftToCents(plotArea).toFixed(2)} Cents</strong> ·{' '}
                <strong>{sqftToGrounds(plotArea).toFixed(2)} Grounds</strong> (1 Cent = 435.6 sq.ft,
                1 Ground = 2,400 sq.ft)
              </div>
            </div>

            <div className="panel-section">
              <div className="section-label">Road Facing &amp; TNCDBR Inputs</div>
              <div className="facing-grid">
                {['N', 'E', 'S', 'W'].map((dir) => (
                  <button
                    key={dir}
                    id={`facing-${dir}`}
                    type="button"
                    className={`facing-btn ${plan.plot.roadFacing === dir ? 'active' : ''}`}
                    onClick={() => onUpdatePlot({ roadFacing: dir })}
                  >
                    {dir === 'N' ? 'North' : dir === 'E' ? 'East' : dir === 'S' ? 'South' : 'West'}
                  </button>
                ))}
              </div>
              <div className="field-grid" style={{ marginTop: 4 }}>
                <div className="field">
                  <label htmlFor="road-width-select">Road Width (ft)</label>
                  <select
                    id="road-width-select"
                    className="select input-mono"
                    value={plan.plot.roadWidthFt || 30}
                    onChange={(e) => onUpdatePlot({ roadWidthFt: Number(e.target.value) })}
                  >
                    {[16, 20, 24, 30, 40, 60].map((w) => (
                      <option key={w} value={w}>
                        {w}&apos; ({(w * 0.3048).toFixed(1)}m)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="plinth-height-select">Plinth Height</label>
                  <select
                    id="plinth-height-select"
                    className="select input-mono"
                    value={plan.plot.plinthHeightFt || 2.5}
                    onChange={(e) => onUpdatePlot({ plinthHeightFt: Number(e.target.value) })}
                  >
                    {[1.5, 2, 2.5, 3, 3.5, 4, 4.5].map((h) => (
                      <option key={h} value={h}>
                        {h}&apos; above road
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="panel-section">
              <div className="section-label">Floors &amp; Editing Level</div>
              <div className="floor-pills">
                {[1, 2, 3].map((count) => (
                  <button
                    key={count}
                    id={`floors-count-${count}`}
                    type="button"
                    className={`pill-btn ${plan.plot.floors === count ? 'active' : ''}`}
                    onClick={() => onUpdatePlot({ floors: count })}
                  >
                    {count === 1 ? 'G' : count === 2 ? 'G+1' : 'G+2'}
                  </button>
                ))}
              </div>
              <div className="floor-pills" style={{ marginTop: 4 }}>
                {Array.from({ length: plan.plot.floors }).map((_, idx) => (
                  <button
                    key={idx}
                    id={`edit-floor-${idx}`}
                    type="button"
                    className={`pill-btn ${activeFloor === idx ? 'active' : ''}`}
                    onClick={() => onActiveFloorChange(idx)}
                  >
                    {getFloorLabel(idx).replace(' Floor', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="panel-section">
              <div className="section-label">CMDA / DTCP Setbacks (ft)</div>
              <div className="field-grid-4">
                {[
                  { key: 'front', label: 'Front' },
                  { key: 'rear', label: 'Rear' },
                  { key: 'left', label: 'Left' },
                  { key: 'right', label: 'Right' },
                ].map(({ key, label }) => (
                  <div className="field" key={key}>
                    <label htmlFor={`setback-${key}`}>{label}</label>
                    <input
                      id={`setback-${key}`}
                      className="input input-mono"
                      type="number"
                      min="0"
                      max="20"
                      step="0.5"
                      value={plan.plot.setbacks[key]}
                      onChange={(e) =>
                        onUpdatePlot({
                          setbacks: {
                            ...plan.plot.setbacks,
                            [key]: Math.max(0, Math.min(20, Number(e.target.value) || 0)),
                          },
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="panel-section">
              <div className="section-label">Site &amp; 20-Year Family Brief</div>
              <div className="field-grid">
                <div className="field">
                  <label htmlFor="soil-type-select">Soil Type</label>
                  <select
                    id="soil-type-select"
                    className="select"
                    value={siteBrief.soilType || 'red_earth'}
                    onChange={(e) => updateSiteBrief({ soilType: e.target.value })}
                  >
                    {SOIL_TYPES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="plot-shape-select">Plot Shape (FMB)</label>
                  <select
                    id="plot-shape-select"
                    className="select"
                    value={siteBrief.plotShape || 'rectangular'}
                    onChange={(e) => updateSiteBrief({ plotShape: e.target.value })}
                  >
                    {PLOT_SHAPES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                {[
                  { key: 'neighborLeft', label: 'Left Side' },
                  { key: 'neighborRear', label: 'Rear Side' },
                  { key: 'neighborRight', label: 'Right Side' },
                ].map(({ key, label }) => (
                  <div className="field" key={key}>
                    <label>{label}</label>
                    <select
                      className="select"
                      style={{ padding: '5px 4px', fontSize: 10.5 }}
                      value={siteBrief[key] || 'open'}
                      onChange={(e) => updateSiteBrief({ [key]: e.target.value })}
                    >
                      {NEIGHBOR_OPTIONS.map((n) => (
                        <option key={n.id} value={n.id}>{n.label}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div className="field-grid">
                <div className="field">
                  <label htmlFor="occupants-input">Occupants</label>
                  <input
                    id="occupants-input"
                    className="input input-mono"
                    type="number"
                    min="1"
                    max="20"
                    value={siteBrief.occupants ?? 4}
                    onChange={(e) => updateSiteBrief({ occupants: Math.max(1, Number(e.target.value) || 4) })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="future-exp-select">Column Sizing</label>
                  <select
                    id="future-exp-select"
                    className="select"
                    value={siteBrief.futureExpansion || 'g_plus_1'}
                    onChange={(e) => updateSiteBrief({ futureExpansion: e.target.value })}
                  >
                    <option value="g">Future G only</option>
                    <option value="g_plus_1">Future G+1</option>
                    <option value="g_plus_2">Future G+2</option>
                  </select>
                </div>
              </div>

              <label className="toggle-row" style={{ padding: '4px 8px' }}>
                <span style={{ fontSize: 11, fontWeight: 600 }}>Elder-friendly GF bed &amp; bath</span>
                <input
                  type="checkbox"
                  checked={Boolean(siteBrief.elderFriendlyGF)}
                  onChange={(e) => updateSiteBrief({ elderFriendlyGF: e.target.checked })}
                />
              </label>
              <div className="field-grid">
                <label className="toggle-row" style={{ padding: '4px 7px' }}>
                  <span style={{ fontSize: 10.5, fontWeight: 600 }}>Solar Ready</span>
                  <input
                    type="checkbox"
                    checked={Boolean(siteBrief.solarReady)}
                    onChange={(e) => updateSiteBrief({ solarReady: e.target.checked })}
                  />
                </label>
                <label className="toggle-row" style={{ padding: '4px 7px' }}>
                  <span style={{ fontSize: 10.5, fontWeight: 600 }}>EV Conduit</span>
                  <input
                    type="checkbox"
                    checked={Boolean(siteBrief.evCharger)}
                    onChange={(e) => updateSiteBrief({ evCharger: e.target.checked })}
                  />
                </label>
              </div>
            </div>

            <div className="panel-section">
              <div className="section-label">Indian Wall &amp; Ceiling Defaults</div>
              <div className="field-grid">
                <div className="field">
                  <label htmlFor="outer-wall-in">Outer Wall (in)</label>
                  <select
                    id="outer-wall-in"
                    className="select input-mono"
                    value={plan.plot.outerWallIn}
                    onChange={(e) => onUpdatePlot({ outerWallIn: Number(e.target.value) })}
                  >
                    <option value={9}>9&quot; (230 mm)</option>
                    <option value={8}>8&quot; (200 mm)</option>
                    <option value={6}>6&quot; (150 mm)</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="ceiling-ft">Ceiling Height</label>
                  <select
                    id="ceiling-ft"
                    className="select input-mono"
                    value={plan.plot.ceilingHeightFt}
                    onChange={(e) => onUpdatePlot({ ceilingHeightFt: Number(e.target.value) })}
                  >
                    <option value={9.5}>9&apos; 6&quot;</option>
                    <option value={10}>10&apos; 0&quot;</option>
                    <option value={10.5}>10&apos; 6&quot;</option>
                    <option value={11}>11&apos; 0&quot;</option>
                    <option value={12}>12&apos; 0&quot;</option>
                  </select>
                </div>
              </div>
              <div className="field" style={{ marginTop: 4 }}>
                <label>Exterior Wall Finish</label>
                <div className="swatch-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                  {WALL_FINISHES.map((wf) => (
                    <button
                      key={wf.id}
                      type="button"
                      className={`swatch-option ${plan.plot.wallFinish === wf.id ? 'active' : ''}`}
                      onClick={() => onUpdatePlot({ wallFinish: wf.id })}
                      style={{ flexDirection: 'row', justifyContent: 'flex-start', padding: '5px 7px' }}
                    >
                      <span className="swatch-circle" style={{ background: wf.color, width: 16, height: 16 }} />
                      <span>{wf.label.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'rooms' && (
          <>
            <div className="hint-box hint-box-palm">
              Click any room below to place it on <strong>{getFloorLabel(activeFloor)}</strong>.
              Drag rooms to move, drag corners to resize, or drag furniture inside the selected room.
            </div>
            {ROOM_GROUPS.map((group) => (
              <div className="panel-section" key={group}>
                <div className="palette-group-title">{group}</div>
                <div className="room-palette-grid">
                  {ROOM_TYPES.filter((r) => r.group === group).map((rt) => (
                    <button
                      key={rt.id}
                      id={`add-room-${rt.id}`}
                      type="button"
                      className="room-card"
                      onClick={() => onAddRoom(rt.id)}
                    >
                      <div className="room-card-top">
                        <span className="room-swatch" style={{ background: rt.fill }} />
                        <span className="room-card-name">{rt.label}</span>
                      </div>
                      <span className="room-card-dim">
                        {formatLengthShort(rt.defaultW, unitSystem)} ×{' '}
                        {formatLengthShort(rt.defaultD, unitSystem)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'items' && (
          <>
            {!selectedRoom ? (
              <div className="hint-box">
                Select any room on the 2D floor plan first to place doors, windows, archways, or
                draggable furniture blocks inside it.
              </div>
            ) : (
              <div className="hint-box hint-box-palm">
                Adding items to <strong>{selectedRoom.label}</strong> (
                {formatLengthShort(selectedRoom.w, unitSystem)} ×{' '}
                {formatLengthShort(selectedRoom.d, unitSystem)})
              </div>
            )}

            <div className="panel-section">
              <div className="section-label">Target Wall Edge</div>
              <div className="facing-grid">
                {['N', 'E', 'S', 'W'].map((edge) => {
                  const compass = canvasEdgeToCompass(edge, plan.plot.roadFacing);
                  return (
                    <button
                      key={edge}
                      type="button"
                      className={`facing-btn ${targetWall === edge ? 'active' : ''}`}
                      onClick={() => setTargetWall(edge)}
                    >
                      {edge === 'N' ? 'Top' : edge === 'S' ? 'Bot' : edge === 'E' ? 'Right' : 'Left'} ({compass})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="panel-section">
              <div className="section-label">Indian Doors &amp; Windows</div>
              <div className="action-list">
                {OPENING_PRESETS.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    className="action-row-btn"
                    disabled={!selectedRoom}
                    onClick={() => onAddOpening(op, targetWall)}
                  >
                    <span className="action-row-title">
                      <Plus size={11} style={{ marginRight: 4, verticalAlign: -1 }} />
                      {op.label}
                    </span>
                    <span className="action-row-meta">
                      {formatLengthShort(op.width, unitSystem)} × {formatLengthShort(op.height, unitSystem)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="panel-section">
              <div className="section-label">Scale Furniture Blocks</div>
              <div className="action-list">
                {FURNITURE_PRESETS.map((fp) => (
                  <button
                    key={fp.id}
                    type="button"
                    className="action-row-btn"
                    disabled={!selectedRoom}
                    onClick={() => onAddFurniture(fp)}
                  >
                    <span className="action-row-title">
                      <Plus size={11} style={{ marginRight: 4, verticalAlign: -1 }} />
                      {fp.label}
                    </span>
                    <span className="action-row-meta">
                      {formatLengthShort(fp.w, unitSystem)} × {formatLengthShort(fp.d, unitSystem)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'overlays' && (
          <>
            <div className="panel-section">
              <div className="section-label">Architect Drafting Overlays</div>
              {[
                {
                  key: 'gfGhost',
                  id: 'toggle-gf-ghost',
                  title: 'GF Ghost Underlay (on 1F/2F)',
                  desc: 'Stack stairs & bath plumbing over Ground Floor',
                },
                {
                  key: 'columns',
                  id: 'toggle-columns',
                  title: 'RCC Column Grid (9"×12")',
                  desc: 'Suggested structural column corner points',
                },
                {
                  key: 'mep',
                  id: 'toggle-mep',
                  title: 'MEP Points (Electrical & Plumbing)',
                  desc: '16A sockets, AC drain, RO, geyser, DB & EV charger',
                },
                {
                  key: 'vastu',
                  id: 'toggle-vastu',
                  title: 'Vastu 3×3 Grid',
                  desc: 'Ishanya, Agni, Nairutya, Vayu & Brahmasthan',
                },
                {
                  key: 'sunPath',
                  id: 'toggle-sunpath',
                  title: 'TN Sun & Monsoon Breeze',
                  desc: 'East morning sun, harsh West heat & airflow',
                },
                {
                  key: 'setbacks',
                  id: 'toggle-setbacks',
                  title: 'CMDA / DTCP Setbacks',
                  desc: 'Dashed buildable envelope & dimension chains',
                },
                {
                  key: 'dimensions',
                  id: 'toggle-dimensions',
                  title: 'Room Dimensions',
                  desc: 'Show W × D and area inside rooms',
                },
                {
                  key: 'furniture',
                  id: 'toggle-furniture',
                  title: 'Furniture Silhouettes',
                  desc: 'Scale beds, sofas, dining & car blocks',
                },
              ].map((item) => (
                <label className="toggle-row" htmlFor={item.id} key={item.key}>
                  <div className="toggle-row-text">
                    <span className="toggle-row-title">{item.title}</span>
                    <span className="toggle-row-desc">{item.desc}</span>
                  </div>
                  <input
                    id={item.id}
                    type="checkbox"
                    checked={Boolean(overlays[item.key])}
                    onChange={() => onToggleOverlay(item.key)}
                  />
                </label>
              ))}
            </div>

            <div className="panel-section">
              <div className="section-label">2D Grid Snap Precision</div>
              <div className="floor-pills">
                {[0.5, 1].map((step) => (
                  <button
                    key={step}
                    type="button"
                    className={`pill-btn ${gridSnap === step ? 'active' : ''}`}
                    onClick={() => onGridSnapChange(step)}
                  >
                    {step === 0.5 ? `6" (0.5 ft)` : `1' (1 ft)`}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
