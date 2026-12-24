import React from 'react';
import { Eye, Sparkles } from 'lucide-react';
import livingPhoto from '../assets/rooms/living.jpg';
import { FLOOR_FINISH_MAP, WALL_FINISH_MAP, ROOM_TYPE_MAP } from '../data/catalog';
import { formatArea, formatLengthShort, getFloorShortLabel } from '../utils/units';

/**
 * Bespoke South Indian architectural interior elevation SVG for room types
 * where live material pairing (chosen flooring + wall color) updates instantly.
 */
function RoomElevationSvg({ type, floorColor, floorAccent, wallColor }) {
  const isLightWall = wallColor === '#f4f0e6' || wallColor === '#e5d4b7';
  const stroke = isLightWall ? '#3c362e' : '#f4eee2';

  const renderInterior = () => {
    if (type === 'kitchen_wet' || type === 'kitchen_dry') {
      return (
        <>
          {/* Sunlit window */}
          <rect x="200" y="28" width="90" height="58" rx="2" fill="#d9eef5" stroke="#5f3b22" strokeWidth="4" />
          <line x1="245" y1="28" x2="245" y2="86" stroke="#5f3b22" strokeWidth="2.5" />
          <path d="M204 82 Q225 60 250 78 Q270 55 288 82 Z" fill="#6b9972" opacity="0.5" />
          {/* Upper ivory cabinets */}
          <rect x="24" y="22" width="146" height="44" rx="2" fill="#f3eee4" stroke="#7d7264" strokeWidth="1.5" />
          <line x1="72" y1="22" x2="72" y2="66" stroke="#b3a796" strokeWidth="1.2" />
          <line x1="120" y1="22" x2="120" y2="66" stroke="#b3a796" strokeWidth="1.2" />
          {/* Chimney */}
          <path d="M84 66 L108 66 L118 90 L74 90 Z" fill="#8b9498" stroke="#485054" strokeWidth="1.2" />
          {/* Black Galaxy granite counter */}
          <rect x="18" y="106" width="284" height="9" fill="#2c302e" />
          {/* Lower teak BWP cabinets */}
          <rect x="22" y="115" width="276" height="42" fill="#8a5a36" stroke="#5c3a20" strokeWidth="1.4" />
          <line x1="78" y1="115" x2="78" y2="157" stroke="#5c3a20" strokeWidth="1.2" />
          <line x1="138" y1="115" x2="138" y2="157" stroke="#5c3a20" strokeWidth="1.2" />
          <line x1="198" y1="115" x2="198" y2="157" stroke="#5c3a20" strokeWidth="1.2" />
          <line x1="250" y1="115" x2="250" y2="157" stroke="#5c3a20" strokeWidth="1.2" />
          {/* Gas hob */}
          <rect x="78" y="102" width="38" height="4" rx="1" fill="#181a19" />
          {/* Brass pots */}
          <circle cx="236" cy="99" r="7" fill="#c9953c" />
          <rect x="255" y="91" width="14" height="15" rx="2" fill="#9ea6aa" />
        </>
      );
    }

    if (type === 'pooja') {
      return (
        <>
          {/* Warm morning sunbeam */}
          <polygon points="240,0 320,0 200,175 110,175" fill="#f7d57c" opacity="0.24" />
          {/* Carved teak arch frame */}
          <path d="M90 156 L90 42 Q160 8 230 42 L230 156 Z" fill="#6b3e21" />
          <path d="M104 156 L104 52 Q160 22 216 52 L216 156 Z" fill="#efe0c2" />
          {/* Brass bell grid */}
          {[126, 148, 172, 194].map((bx) => (
            <circle key={bx} cx={bx} cy="72" r="4" fill="#c9953c" />
          ))}
          {/* Stone niche & Kuthu Vilakku lamps */}
          <rect x="118" y="114" width="84" height="42" fill="#d8c3a0" stroke="#99774d" strokeWidth="1.2" />
          <path d="M160 66 L160 112" stroke="#855c2e" strokeWidth="2.5" opacity="0.4" />
          <rect x="131" y="100" width="5" height="14" fill="#c9953c" />
          <ellipse cx="133.5" cy="97" rx="4" ry="5" fill="#f5b83d" />
          <rect x="184" y="100" width="5" height="14" fill="#c9953c" />
          <ellipse cx="186.5" cy="97" rx="4" ry="5" fill="#f5b83d" />
          <circle cx="160" cy="90" r="14" fill="#c9953c" opacity="0.32" />
          <path d="M150 112 Q160 76 170 112 Z" fill="#b88435" />
          {/* Garland */}
          <path d="M106 54 Q160 78 214 54" fill="none" stroke="#e8b83a" strokeWidth="3.5" strokeDasharray="4 3" />
        </>
      );
    }

    if (type === 'mutram') {
      return (
        <>
          {/* Bright sky opening */}
          <rect x="0" y="0" width="320" height="72" fill="#cde5f0" />
          <circle cx="255" cy="28" r="16" fill="#fae191" />
          {/* Sloped Mangalore clay-tile eaves left & right */}
          <polygon points="0,12 96,58 0,72" fill="#a8472e" />
          <polygon points="320,12 224,58 320,72" fill="#a8472e" />
          {/* Slender Chettinad pillars */}
          <rect x="44" y="58" width="12" height="100" fill="#6b4226" />
          <rect x="264" y="58" width="12" height="100" fill="#6b4226" />
          {/* Raised brick planter & Frangipani tree */}
          <rect x="118" y="130" width="84" height="27" rx="2" fill="#b85b3c" stroke="#7e371f" strokeWidth="1.5" />
          <path d="M160 130 Q158 100 144 82 M160 110 Q176 94 184 78" stroke="#5e3e27" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="142" cy="74" r="24" fill="#3b754f" />
          <circle cx="182" cy="70" r="22" fill="#4a8a5f" />
          <circle cx="162" cy="62" r="26" fill="#2f664f" />
          {/* Rainwater dots */}
          <line x1="120" y1="68" x2="112" y2="110" stroke="#78b1cc" strokeWidth="1" opacity="0.5" strokeDasharray="3 4" />
          <line x1="205" y1="68" x2="198" y2="112" stroke="#78b1cc" strokeWidth="1" opacity="0.5" strokeDasharray="3 4" />
        </>
      );
    }

    if (type === 'master_bed' || type === 'bedroom') {
      return (
        <>
          {/* Shaded louvered window */}
          <rect x="26" y="30" width="70" height="72" rx="2" fill="#d9eef5" stroke="#5f3b22" strokeWidth="4" />
          {[44, 58, 72, 86].map((ly) => (
            <line key={ly} x1="28" y1={ly} x2="94" y2={ly} stroke="#5f3b22" strokeWidth="1.6" opacity="0.65" />
          ))}
          {/* Wardrobe */}
          <rect x="226" y="24" width="74" height="132" rx="2" fill="#d6c6b2" stroke="#7d6e5c" strokeWidth="1.5" />
          <line x1="263" y1="24" x2="263" y2="156" stroke="#7d6e5c" strokeWidth="1.2" />
          <line x1="257" y1="86" x2="257" y2="104" stroke="#5c4b37" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="269" y1="86" x2="269" y2="104" stroke="#5c4b37" strokeWidth="2.5" strokeLinecap="round" />
          {/* King/Queen Bed */}
          <rect x="92" y="88" width="122" height="28" rx="3" fill="#6e472b" />
          <rect x="86" y="112" width="134" height="44" rx="3" fill="#f7f4ec" stroke="#b5aa98" strokeWidth="1.2" />
          <rect x="92" y="128" width="122" height="28" rx="2" fill="#c9896c" opacity="0.82" />
          <rect x="102" y="102" width="44" height="18" rx="4" fill="#fff" stroke="#d5cbb9" />
          <rect x="158" y="102" width="44" height="18" rx="4" fill="#fff" stroke="#d5cbb9" />
          {/* Warm pendant lamp */}
          <line x1="153" y1="0" x2="153" y2="42" stroke="#5c5349" strokeWidth="1.2" />
          <path d="M140 46 Q153 32 166 46 Z" fill="#d9a84c" />
        </>
      );
    }

    if (type === 'bath') {
      return (
        <>
          {/* High ventilator */}
          <rect x="218" y="18" width="60" height="24" rx="2" fill="#cde5f0" stroke="#555e5b" strokeWidth="2.5" />
          {/* Glass shower partition */}
          <rect x="172" y="20" width="124" height="136" fill="rgba(165, 207, 222, 0.25)" stroke="#7b99a3" strokeWidth="2" />
          <line x1="234" y1="20" x2="234" y2="44" stroke="#555e5b" strokeWidth="3" />
          <rect x="224" y="44" width="20" height="5" rx="2" fill="#555e5b" />
          {/* Mirror & vanity */}
          <rect x="34" y="34" width="68" height="52" rx="4" fill="#d9edf5" stroke="#7d8587" strokeWidth="2" />
          <rect x="28" y="102" width="80" height="8" fill="#2c302e" />
          <rect x="32" y="110" width="72" height="32" fill="#8b6343" />
          {/* Concealed cistern WC */}
          <rect x="120" y="104" width="38" height="18" rx="3" fill="#fff" stroke="#b3b7b5" strokeWidth="1.2" />
          <ellipse cx="139" cy="134" rx="14" ry="12" fill="#fff" stroke="#b3b7b5" strokeWidth="1.4" />
        </>
      );
    }

    if (type === 'staircase') {
      return (
        <>
          {/* Tall skylight window */}
          <rect x="206" y="14" width="76" height="110" rx="2" fill="#d8edf5" stroke="#634027" strokeWidth="3" />
          <line x1="244" y1="14" x2="244" y2="124" stroke="#634027" strokeWidth="1.5" />
          {/* Rising granite treads */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect
              key={i}
              x={22 + i * 24}
              y={144 - i * 16}
              width={118 - i * 6}
              height={16}
              fill={i % 2 === 0 ? '#5c615f' : '#4a4f4d'}
              stroke="#2d302f"
              strokeWidth="0.8"
            />
          ))}
          {/* Warm teak handrail */}
          <line x1="22" y1="108" x2="196" y2="-4" stroke="#7d4f2d" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    }

    if (type === 'thinnai' || type === 'balcony' || type === 'porch') {
      return (
        <>
          <rect x="0" y="0" width="320" height="106" fill="#d6ebf5" />
          <path d="M0 98 Q60 66 130 92 Q210 56 320 88 L320 120 L0 120 Z" fill="#6b9972" opacity="0.55" />
          {/* Canopy / Roof beam */}
          <rect x="0" y="0" width="320" height="22" fill="#a8472e" />
          {/* Wooden pillars */}
          <rect x="34" y="22" width="16" height="134" fill="#6b4226" />
          <rect x="270" y="22" width="16" height="134" fill="#6b4226" />
          {/* Sit-out bench or parapet */}
          <rect x="50" y="114" width="220" height="14" rx="2" fill="#c4a482" stroke="#7d5e3d" strokeWidth="1.2" />
          <rect x="50" y="128" width="220" height="28" fill="#dfd5c3" />
          {/* Brass pot */}
          <circle cx="96" cy="107" r="7" fill="#c9953c" />
        </>
      );
    }

    // Utility / Sump / Default
    return (
      <>
        <rect x="44" y="42" width="232" height="102" rx="6" fill={type === 'sump_rwh' ? '#7bb6cf' : '#dcd8ce'} stroke={stroke} strokeWidth="1.5" opacity="0.7" />
        <text x="160" y="96" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e2420" fontFamily="Plus Jakarta Sans, sans-serif">
          {type === 'sump_rwh' ? 'Underground Sump & RWH Filter' : 'Service / Utility Wash Zone'}
        </text>
      </>
    );
  };

  return (
    <svg viewBox="0 0 320 180" className="room-visual-svg" role="img" aria-label={`${type} interior preview`}>
      {/* Dynamic Wall Finish Background */}
      <rect x="0" y="0" width="320" height="156" fill={wallColor} />
      {renderInterior()}
      {/* Dynamic Floor Slab Perspective Strip */}
      <polygon points="0,156 320,156 320,180 0,180" fill={floorColor} />
      {[40, 80, 120, 160, 200, 240, 280].map((fx) => (
        <line key={fx} x1={fx} y1="156" x2={fx + (fx - 160) * 0.14} y2="180" stroke={floorAccent} strokeWidth="1.5" opacity="0.55" />
      ))}
    </svg>
  );
}

export default function RoomVisualCard({
  room,
  wallFinishId,
  unitSystem,
  autoFocus3D,
  onToggleAutoFocus,
  onFocusNow,
}) {
  const meta = ROOM_TYPE_MAP[room.type] || {};
  const floorMeta = FLOOR_FINISH_MAP[room.finish] || FLOOR_FINISH_MAP.vitrified_ivory;
  const wallMeta = WALL_FINISH_MAP[wallFinishId] || WALL_FINISH_MAP.lime_white;
  const usePhoto = room.type === 'living' || room.type === 'dining';

  return (
    <div className="room-visual-card">
      <div className="room-visual-frame">
        {usePhoto ? (
          <img src={livingPhoto} alt={`${room.label} — South Indian inspiration`} className="room-visual-img" />
        ) : (
          <RoomElevationSvg
            type={room.type}
            floorColor={floorMeta.color}
            floorAccent={floorMeta.accent}
            wallColor={wallMeta.color}
          />
        )}
        <div className="room-visual-overlay">
          <span className="room-visual-pill">
            {getFloorShortLabel(room.floor)} · {formatLengthShort(room.w, unitSystem)} × {formatLengthShort(room.d, unitSystem)}
          </span>
          <span className="room-visual-pill">{formatArea(room.w * room.d, unitSystem)}</span>
        </div>
      </div>

      <div className="room-visual-meta">
        <div className="room-visual-chips">
          <span className="rating-chip">
            <span className="swatch-dot" style={{ background: floorMeta.color }} />
            {floorMeta.shortLabel}
          </span>
          <span className="rating-chip">
            <span className="swatch-dot" style={{ background: wallMeta.color }} />
            {wallMeta.label.split(' ')[0]}
          </span>
          {meta.minSizeNote && <span className="rating-chip">{meta.minSizeNote}</span>}
        </div>

        {meta.tnTip && (
          <div className="room-visual-tip">
            <Sparkles size={11} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{meta.tnTip}</span>
          </div>
        )}

        <div className="room-visual-actions">
          <button type="button" className="btn btn-sm btn-palm" onClick={onFocusNow} style={{ flex: 1 }}>
            <Eye size={12} /> Focus Room in 3D
          </button>
          <label className="autofocus-toggle" title="Automatically cutaway & zoom 3D when clicking rooms">
            <input type="checkbox" checked={autoFocus3D} onChange={(e) => onToggleAutoFocus(e.target.checked)} />
            <span>Auto-focus</span>
          </label>
        </div>
      </div>
    </div>
  );
}
