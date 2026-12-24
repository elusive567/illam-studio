import React, { useState } from 'react';
import { Pin, Check, Sparkles, Droplets, Bug, ArrowRight, Search } from 'lucide-react';
import { INTERIOR_CATEGORIES, INTERIOR_ITEMS } from '../data/interiors';
import { getFloorShortLabel } from '../utils/units';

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
}) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedRoomByCard, setSelectedRoomByCard] = useState({});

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

  return (
    <div className="guide-page">
      <div className="guide-hero">
        <div>
          <span className="pane-badge">Phase 3 · Indian Market</span>
          <h1 className="guide-title">Interiors &amp; Material Selector</h1>
          <p className="guide-subtitle">
            Real products sold in Tamil Nadu showrooms — rated for South Indian heat, monsoon
            humidity, termites, and indicative ₹ rates. Pin your favorites straight into the{' '}
            <strong>Architect Vision Brief</strong>, or apply flooring directly to rooms in your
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

      {/* Category Filter Pills + Quick Search */}
      <div className="interiors-toolbar">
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

        <div className="search-box">
          <Search size={14} color="var(--ink-muted)" />
          <input
            id="interiors-search-input"
            type="text"
            placeholder="Search plywood, Athangudi, granite..."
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
          No materials matched &quot;{query}&quot;. Try searching for <strong>plywood</strong>,{' '}
          <strong>granite</strong>, or <strong>Athangudi</strong>.
        </div>
      )}
    </div>
  );
}
