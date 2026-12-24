import React, { useState } from 'react';
import { Pin, Check, Sparkles, Droplets, Bug, ArrowRight } from 'lucide-react';
import { INTERIOR_CATEGORIES, INTERIOR_ITEMS } from '../data/interiors';
import { getFloorShortLabel } from '../utils/units';

export default function InteriorsCatalog({
  plan,
  specShortlist,
  onToggleSpec,
  onApplyFloorFinish,
}) {
  const [category, setCategory] = useState('all');
  const [selectedRoomByCard, setSelectedRoomByCard] = useState({});

  const filtered =
    category === 'all' ? INTERIOR_ITEMS : INTERIOR_ITEMS.filter((it) => it.category === category);

  const activeRooms = plan.rooms.filter((r) => r.floor < plan.plot.floors && r.type !== 'sump_rwh');

  return (
    <div className="guide-page">
      <div className="guide-hero">
        <div>
          <span className="pane-badge">Phase 3 · Indian Market</span>
          <h1 className="guide-title">Interiors &amp; Material Selector</h1>
          <p className="guide-subtitle">
            Real products sold in Tamil Nadu showrooms — rated for South Indian heat, monsoon
            humidity, termites, and indicative ₹ rates. Pin your favorites straight into the
            <strong> Architect Vision Brief</strong>, or apply flooring directly to rooms in your
            2D/3D home plan.
          </p>
        </div>
        <div className="guide-progress-card">
          <div className="metric-k">Pinned for Architect Brief</div>
          <div className="metric-hero-val">{specShortlist.length} items</div>
          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 4 }}>
            Automatically printed in your PDF dossier
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="category-strip">
        {INTERIOR_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            id={`interior-cat-${cat.id}`}
            type="button"
            className={`pill-btn ${category === cat.id ? 'active' : ''}`}
            style={{ flex: '0 0 auto', padding: '7px 14px' }}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Material Cards Grid */}
      <div className="interiors-grid">
        {filtered.map((item) => {
          const isPinned = specShortlist.includes(item.id);
          const chosenRoomId = selectedRoomByCard[item.id] || activeRooms[0]?.id || '';
          return (
            <article className={`interior-card ${isPinned ? 'pinned' : ''}`} key={item.id}>
              <div className="interior-card-head">
                <div className="interior-swatch" style={{ background: item.swatch }} aria-hidden="true" />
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
    </div>
  );
}
