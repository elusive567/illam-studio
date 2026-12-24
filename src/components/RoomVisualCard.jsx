import React from 'react';
import { Eye, Sparkles } from 'lucide-react';
import livingPhoto from '../assets/rooms/living.jpg';
import { FLOOR_FINISH_MAP, WALL_FINISH_MAP, ROOM_TYPE_MAP } from '../data/catalog';
import { formatArea, formatLengthShort, getFloorShortLabel } from '../utils/units';

const ROOM_STYLES = [
  { id: 'modern', label: 'Modern' },
  { id: 'chettinad', label: 'Chettinad' },
  { id: 'minimal', label: 'Minimal' },
];

const STYLE_PALETTES = {
  modern: {
    name: 'Tropical Modern',
    wood: '#7a4e2e',
    woodDark: '#4f301a',
    woodLight: '#b38357',
    cabinetUpper: '#f3efe6',
    cabinetLower: '#7d5232',
    accent: '#2f664f',
    metal: '#2f3532',
    brass: '#c9973e',
    fabric: '#c97e5d',
    fabricAlt: '#e8e0d0',
    wallTint: '#f5f0e6',
    ceiling: '#faf7f1',
    coveGlow: '#ffd88a',
    skyTop: '#cbe6f2',
    skyBot: '#eef7fb',
    shadow: 'rgba(26, 22, 16, 0.24)',
    counter: '#2b302e',
  },
  chettinad: {
    name: 'Chettinad Heritage',
    wood: '#5c2f18',
    woodDark: '#3b1c0c',
    woodLight: '#8e512c',
    cabinetUpper: '#efe2c7',
    cabinetLower: '#6a381d',
    accent: '#a8472e',
    metal: '#b88635',
    brass: '#d9a43c',
    fabric: '#a8472e',
    fabricAlt: '#f2dfb3',
    wallTint: '#efe1c4',
    ceiling: '#f2e6cf',
    coveGlow: '#ffcf70',
    skyTop: '#d7e6ec',
    skyBot: '#f8eed6',
    shadow: 'rgba(42, 22, 10, 0.28)',
    counter: '#2a221d',
  },
  minimal: {
    name: 'Warm Minimalist',
    wood: '#bfa07d',
    woodDark: '#8c7051',
    woodLight: '#d9c5ad',
    cabinetUpper: '#faf9f6',
    cabinetLower: '#d6c7b4',
    accent: '#596b61',
    metal: '#5b615e',
    brass: '#a89674',
    fabric: '#8c968d',
    fabricAlt: '#f4f2ec',
    wallTint: '#f7f5f0',
    ceiling: '#fcfbf8',
    coveGlow: '#fff0cc',
    skyTop: '#ddebf0',
    skyBot: '#f6fafc',
    shadow: 'rgba(30, 36, 32, 0.16)',
    counter: '#d8d4cc',
  },
};

/**
 * High-craft South Indian architectural interior elevation SVG with gradient lighting,
 * ceiling coves, window daylight shafts, reflections, and 3 selectable design styles.
 * Reacts live to floor finish, exterior wall finish, and chosen style.
 */
function RoomElevationSvg({ type, styleId = 'modern', floorColor, floorAccent, wallColor }) {
  const pal = STYLE_PALETTES[styleId] || STYLE_PALETTES.modern;
  const uid = `rv_${type}_${styleId}`;

  const renderRoom = () => {
    if (type === 'living') {
      return (
        <>
          {/* Recessed warm ceiling & cove LED glow */}
          <rect x="0" y="0" width="320" height="14" fill={pal.ceiling} />
          <rect x="26" y="10" width="268" height="4" rx="2" fill={pal.coveGlow} opacity="0.9" />
          <rect x="26" y="14" width="268" height="18" fill={`url(#${uid}_cove)`} />

          {/* Sunlit window with teak louvers */}
          <rect x="14" y="28" width="76" height="86" rx="2" fill={`url(#${uid}_sky)`} stroke={pal.woodDark} strokeWidth="4" />
          <line x1="52" y1="28" x2="52" y2="114" stroke={pal.woodDark} strokeWidth="2.5" />
          <path d="M16 106 Q36 80 56 98 Q74 74 88 106 Z" fill="#4f825b" opacity="0.45" />
          {/* Curtain fold */}
          <path d="M8 24 L26 24 L22 146 L6 146 Z" fill={pal.fabricAlt} opacity="0.88" />
          <path d="M78 24 L96 24 L98 146 L82 146 Z" fill={pal.fabricAlt} opacity="0.88" />
          {/* Soft sunlight beam */}
          <polygon points="18,32 88,32 185,176 58,176" fill={`url(#${uid}_sun)`} />

          {/* TV Console & Fluted Wall Panel */}
          <rect x="116" y="28" width="128" height="90" rx="2" fill={styleId === 'chettinad' ? pal.woodDark : pal.woodLight} opacity="0.28" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={i} x1={122 + i * 7} y1="30" x2={122 + i * 7} y2="116" stroke={pal.wood} strokeWidth="2" opacity="0.45" />
          ))}
          <rect x="150" y="48" width="84" height="50" rx="2" fill="#1b1f1d" stroke={pal.metal} strokeWidth="2" />
          <polygon points="154,52 192,52 162,94 154,94" fill="#ffffff" opacity="0.06" />
          {/* Floating console */}
          <rect x="118" y="122" width="124" height="18" rx="2" fill={pal.wood} stroke={pal.woodDark} strokeWidth="1" />
          <line x1="159" y1="122" x2="159" y2="140" stroke={pal.woodDark} strokeWidth="1" />
          <line x1="201" y1="122" x2="201" y2="140" stroke={pal.woodDark} strokeWidth="1" />

          {/* Accent framed art / heritage brass plate */}
          {styleId === 'chettinad' ? (
            <>
              <circle cx="282" cy="68" r="18" fill={pal.brass} opacity="0.88" stroke={pal.woodDark} strokeWidth="1.5" />
              <circle cx="282" cy="68" r="11" fill="none" stroke={pal.woodDark} strokeWidth="1" opacity="0.5" />
            </>
          ) : (
            <rect x="266" y="44" width="38" height="48" rx="2" fill={pal.fabricAlt} stroke={pal.woodDark} strokeWidth="2" />
          )}
          {styleId !== 'chettinad' && (
            <circle cx="285" cy="68" r="10" fill={pal.accent} opacity="0.6" />
          )}

          {/* Soft sofa edge & coffee table */}
          <ellipse cx="180" cy="154" rx="88" ry="6" fill={pal.shadow} />
          <rect x="28" y="114" width="66" height="36" rx="4" fill={pal.fabric} />
          <rect x="24" y="124" width="74" height="28" rx="4" fill={pal.fabric} stroke={pal.woodDark} strokeWidth="1" />
          <rect x="34" y="118" width="22" height="16" rx="3" fill={pal.fabricAlt} />

          {/* Indoor areca palm */}
          <rect x="266" y="126" width="22" height="26" rx="3" fill="#b36544" />
          <path d="M277 126 Q266 100 250 86 M277 126 Q278 94 276 74 M277 126 Q290 98 304 88" stroke="#2f664f" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <circle cx="256" cy="92" r="9" fill="#3b754f" opacity="0.7" />
          <circle cx="276" cy="79" r="10" fill="#2f664f" opacity="0.82" />
          <circle cx="297" cy="94" r="9" fill="#47855b" opacity="0.7" />

          {/* Pendant brass lamp */}
          <line x1="180" y1="14" x2="180" y2="34" stroke={pal.metal} strokeWidth="1.2" />
          <path d="M168 38 Q180 26 192 38 Z" fill={pal.brass} />
        </>
      );
    }

    if (type === 'dining') {
      return (
        <>
          <rect x="0" y="0" width="320" height="14" fill={pal.ceiling} />
          <rect x="34" y="10" width="252" height="4" rx="2" fill={pal.coveGlow} opacity="0.85" />
          <rect x="34" y="14" width="252" height="16" fill={`url(#${uid}_cove)`} />

          {/* Crockery & Wash Basin Unit */}
          <rect x="20" y="28" width="110" height="122" rx="2" fill={pal.cabinetLower} stroke={pal.woodDark} strokeWidth="1.2" />
          <rect x="26" y="34" width="98" height="62" rx="2" fill={pal.cabinetUpper} stroke={pal.woodDark} strokeWidth="1" />
          <line x1="58" y1="34" x2="58" y2="96" stroke={pal.woodDark} strokeWidth="1" opacity="0.5" />
          <line x1="92" y1="34" x2="92" y2="96" stroke={pal.woodDark} strokeWidth="1" opacity="0.5" />
          {/* Plates & brass vessels */}
          <circle cx="42" cy="60" r="8" fill={pal.accent} opacity="0.55" />
          <circle cx="75" cy="60" r="8" fill={pal.brass} opacity="0.7" />
          <circle cx="108" cy="60" r="7" fill="#fff" opacity="0.85" />
          {/* Counter */}
          <rect x="18" y="96" width="114" height="7" fill={pal.counter} />

          {/* Arch mirror / courtyard window */}
          <path d="M180 120 L180 42 Q232 16 284 42 L284 120 Z" fill={`url(#${uid}_sky)`} stroke={pal.woodDark} strokeWidth="3.5" />
          <line x1="232" y1="29" x2="232" y2="120" stroke={pal.woodDark} strokeWidth="2" />
          <polygon points="184,42 280,42 296,176 150,176" fill={`url(#${uid}_sun)`} />

          {/* Chandelier pendants */}
          {[184, 212, 240].map((lx, idx) => (
            <g key={lx}>
              <line x1={lx} y1="14" x2={lx} y2={idx === 1 ? 56 : 46} stroke={pal.metal} strokeWidth="1.2" />
              <circle cx={lx} cy={idx === 1 ? 60 : 50} r="6.5" fill={pal.coveGlow} stroke={pal.brass} strokeWidth="1.2" />
            </g>
          ))}

          {/* 6-Seater Dining Table */}
          <ellipse cx="204" cy="156" rx="76" ry="5" fill={pal.shadow} />
          <rect x="148" y="114" width="112" height="9" rx="2" fill={pal.wood} stroke={pal.woodDark} strokeWidth="1" />
          <rect x="160" y="123" width="8" height="33" fill={pal.woodDark} />
          <rect x="240" y="123" width="8" height="33" fill={pal.woodDark} />
          {/* Chairs */}
          {[156, 192, 228].map((cx) => (
            <g key={cx}>
              <rect x={cx} y="96" width="22" height="18" rx="3" fill={pal.fabric} opacity="0.88" stroke={pal.woodDark} strokeWidth="0.9" />
              <rect x={cx + 2} y="123" width="18" height="6" rx="1" fill={pal.woodLight} />
            </g>
          ))}
          {/* Brass fruit bowl */}
          <ellipse cx="204" cy="111" rx="14" ry="4" fill={pal.brass} />
        </>
      );
    }

    if (type === 'kitchen_wet' || type === 'kitchen_dry') {
      return (
        <>
          <rect x="0" y="0" width="320" height="12" fill={pal.ceiling} />
          {/* Under-cabinet warm task strip */}
          <rect x="22" y="64" width="146" height="3" fill={pal.coveGlow} opacity="0.9" />
          <rect x="22" y="67" width="146" height="32" fill={`url(#${uid}_cove)`} opacity="0.65" />

          {/* Sunlit kitchen window */}
          <rect x="196" y="26" width="98" height="60" rx="2" fill={`url(#${uid}_sky)`} stroke={pal.woodDark} strokeWidth="4" />
          <line x1="245" y1="26" x2="245" y2="86" stroke={pal.woodDark} strokeWidth="2.5" />
          <path d="M200 82 Q222 58 248 76 Q268 54 290 82 Z" fill="#528c61" opacity="0.52" />
          <polygon points="198,28 292,28 310,164 166,164" fill={`url(#${uid}_sun)`} />

          {/* Subtle backsplash tile lines */}
          <rect x="18" y="66" width="284" height="40" fill={styleId === 'chettinad' ? '#efe2c7' : '#ffffff'} opacity="0.45" />
          {[36, 72, 108, 144, 180].map((tx) => (
            <line key={tx} x1={tx} y1="66" x2={tx} y2="106" stroke="rgba(40,40,36,0.12)" strokeWidth="1" />
          ))}

          {/* Upper cabinets */}
          <rect x="20" y="18" width="152" height="46" rx="2" fill={pal.cabinetUpper} stroke={pal.woodDark} strokeWidth="1.2" />
          <line x1="70" y1="18" x2="70" y2="64" stroke={pal.woodDark} strokeWidth="1" opacity="0.5" />
          <line x1="120" y1="18" x2="120" y2="64" stroke={pal.woodDark} strokeWidth="1" opacity="0.5" />
          {/* Chimney hood */}
          <path d="M84 64 L106 64 L120 90 L70 90 Z" fill="#7c8589" stroke={pal.metal} strokeWidth="1.2" />
          <rect x="89" y="18" width="12" height="46" fill="#9aa3a6" />

          {/* Countertop */}
          <rect x="14" y="106" width="292" height="9" fill={pal.counter} />
          <rect x="14" y="106" width="292" height="2" fill="#ffffff" opacity="0.18" />
          {/* Lower modular cabinets */}
          <rect x="18" y="115" width="284" height="41" fill={pal.cabinetLower} stroke={pal.woodDark} strokeWidth="1.2" />
          {[74, 130, 186, 242].map((dx) => (
            <g key={dx}>
              <line x1={dx} y1="115" x2={dx} y2="156" stroke={pal.woodDark} strokeWidth="1.1" />
              <line x1={dx - 16} y1="123" x2={dx - 4} y2="123" stroke={pal.brass} strokeWidth="2" strokeLinecap="round" />
            </g>
          ))}
          {/* Built-in hob & brass/SS vessels */}
          <rect x="75" y="102" width="40" height="4" rx="1" fill="#181a19" />
          <circle cx="236" cy="99" r="7" fill={pal.brass} />
          <rect x="256" y="90" width="15" height="16" rx="2" fill="#adb5b8" stroke="#626a6d" strokeWidth="1" />
        </>
      );
    }

    if (type === 'pooja') {
      return (
        <>
          <rect x="0" y="0" width="320" height="14" fill={pal.ceiling} />
          <polygon points="240,0 320,0 205,176 98,176" fill={`url(#${uid}_sun)`} />
          {/* Carved arch sanctuary */}
          <path d="M84 156 L84 40 Q160 4 236 40 L236 156 Z" fill={pal.woodDark} />
          <path d="M98 156 L98 50 Q160 18 222 50 L222 156 Z" fill={styleId === 'minimal' ? '#f6f2e8' : '#efe0c0'} />
          {/* Backlit glow */}
          <circle cx="160" cy="86" r="36" fill={`url(#${uid}_lamp)`} />
          {/* Brass bell grid */}
          {[124, 148, 172, 196].map((bx) => (
            <circle key={bx} cx={bx} cy="66" r="4.2" fill={pal.brass} stroke={pal.woodDark} strokeWidth="0.6" />
          ))}
          {/* Garland */}
          <path d="M102 52 Q160 76 218 52" fill="none" stroke="#eab83a" strokeWidth="3.5" strokeDasharray="4 3" />
          {/* Stone niche & twin Kuthu Vilakku lamps */}
          <rect x="114" y="114" width="92" height="42" fill="#d9c6a3" stroke="#99774d" strokeWidth="1.2" />
          <path d="M150 114 Q160 72 170 114 Z" fill={pal.brass} />
          {[132, 188].map((lx) => (
            <g key={lx}>
              <rect x={lx - 2.5} y="98" width="5" height="16" fill={pal.brass} />
              <ellipse cx={lx} cy="94" rx="4.5" ry="6" fill="#ffcf54" />
            </g>
          ))}
          {/* Small Kolam motif at base */}
          <polygon points="160,162 172,168 160,174 148,168" fill="none" stroke="#fff" strokeWidth="1.3" opacity="0.7" />
        </>
      );
    }

    if (type === 'mutram') {
      return (
        <>
          <rect x="0" y="0" width="320" height="76" fill={`url(#${uid}_sky)`} />
          <circle cx="256" cy="28" r="16" fill="#fce495" />
          {/* Sloped Mangalore clay-tile eaves */}
          <polygon points="0,10 100,58 0,74" fill="#a8472e" />
          <polygon points="320,10 220,58 320,74" fill="#a8472e" />
          {/* Pillars */}
          <rect x="42" y="58" width="13" height="100" fill={pal.woodDark} />
          <rect x="265" y="58" width="13" height="100" fill={pal.woodDark} />
          {/* Raised brick planter & lush Frangipani tree */}
          <rect x="116" y="130" width="88" height="27" rx="2" fill="#b85b3c" stroke="#7e371f" strokeWidth="1.4" />
          <path d="M160 130 Q158 98 142 80 M160 110 Q176 92 186 76" stroke="#5e3e27" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="140" cy="74" r="24" fill="#3b754f" />
          <circle cx="182" cy="70" r="22" fill="#4a8a5f" />
          <circle cx="162" cy="60" r="26" fill="#2f664f" />
          <line x1="122" y1="68" x2="112" y2="112" stroke="#78b1cc" strokeWidth="1" opacity="0.55" strokeDasharray="3 4" />
          <line x1="204" y1="68" x2="196" y2="112" stroke="#78b1cc" strokeWidth="1" opacity="0.55" strokeDasharray="3 4" />
        </>
      );
    }

    if (type === 'master_bed' || type === 'bedroom') {
      return (
        <>
          <rect x="0" y="0" width="320" height="14" fill={pal.ceiling} />
          <rect x="30" y="10" width="260" height="4" rx="2" fill={pal.coveGlow} opacity="0.85" />
          <rect x="30" y="14" width="260" height="20" fill={`url(#${uid}_cove)`} />

          {/* Shaded louvered window + curtain */}
          <rect x="20" y="30" width="66" height="72" rx="2" fill={`url(#${uid}_sky)`} stroke={pal.woodDark} strokeWidth="3.5" />
          {[44, 58, 72, 86].map((ly) => (
            <line key={ly} x1="22" y1={ly} x2="84" y2={ly} stroke={pal.woodDark} strokeWidth="1.5" opacity="0.55" />
          ))}
          <polygon points="22,32 84,32 146,162 40,162" fill={`url(#${uid}_sun)`} />

          {/* Floor-to-ceiling wardrobe + loft */}
          <rect x="226" y="18" width="76" height="22" rx="1" fill={pal.cabinetUpper} stroke={pal.woodDark} strokeWidth="1.1" />
          <rect x="226" y="40" width="76" height="116" rx="1" fill={pal.cabinetLower} stroke={pal.woodDark} strokeWidth="1.2" />
          <line x1="264" y1="40" x2="264" y2="156" stroke={pal.woodDark} strokeWidth="1.1" />
          <line x1="258" y1="88" x2="258" y2="108" stroke={pal.brass} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="270" y1="88" x2="270" y2="108" stroke={pal.brass} strokeWidth="2.5" strokeLinecap="round" />

          {/* Headboard back panel + King/Queen bed */}
          <ellipse cx="152" cy="155" rx="72" ry="5" fill={pal.shadow} />
          <rect x="88" y="64" width="128" height="44" rx="2" fill={pal.woodLight} opacity="0.35" />
          <rect x="92" y="84" width="120" height="30" rx="3" fill={pal.wood} />
          <rect x="86" y="110" width="132" height="45" rx="3" fill="#f9f7f1" stroke="#b9b09f" strokeWidth="1.1" />
          <rect x="92" y="126" width="120" height="29" rx="2" fill={pal.fabric} opacity="0.86" />
          <rect x="102" y="99" width="42" height="18" rx="4" fill="#fff" stroke="#d5cbb9" />
          <rect x="160" y="99" width="42" height="18" rx="4" fill="#fff" stroke="#d5cbb9" />

          {/* Warm bedside pendant */}
          <line x1="152" y1="14" x2="152" y2="44" stroke={pal.metal} strokeWidth="1.2" />
          <path d="M139 48 Q152 34 165 48 Z" fill={pal.brass} />
        </>
      );
    }

    if (type === 'bath') {
      return (
        <>
          <rect x="0" y="0" width="320" height="12" fill={pal.ceiling} />
          {/* High ventilator */}
          <rect x="218" y="20" width="60" height="24" rx="2" fill={`url(#${uid}_sky)`} stroke={pal.metal} strokeWidth="2.5" />
          {/* Toughened glass shower partition */}
          <rect x="172" y="20" width="124" height="136" fill="rgba(165, 207, 222, 0.24)" stroke="#6e8c96" strokeWidth="2" />
          <polygon points="178,26 218,26 184,148 178,148" fill="#ffffff" opacity="0.22" />
          <line x1="234" y1="20" x2="234" y2="46" stroke={pal.metal} strokeWidth="3" />
          <rect x="223" y="46" width="22" height="5" rx="2" fill={pal.metal} />
          {/* Backlit LED mirror & WPC vanity */}
          <rect x="29" y="30" width="78" height="60" rx="6" fill={pal.coveGlow} opacity="0.35" />
          <rect x="34" y="34" width="68" height="52" rx="4" fill={`url(#${uid}_sky)`} stroke={pal.metal} strokeWidth="1.8" />
          <rect x="26" y="102" width="84" height="8" fill={pal.counter} />
          <rect x="30" y="110" width="76" height="32" fill={pal.wood} />
          {/* Concealed cistern WC */}
          <rect x="120" y="104" width="38" height="18" rx="3" fill="#fff" stroke="#b3b7b5" strokeWidth="1.2" />
          <ellipse cx="139" cy="134" rx="14" ry="12" fill="#fff" stroke="#b3b7b5" strokeWidth="1.4" />
        </>
      );
    }

    if (type === 'staircase') {
      return (
        <>
          <rect x="206" y="14" width="78" height="114" rx="2" fill={`url(#${uid}_sky)`} stroke={pal.woodDark} strokeWidth="3" />
          <line x1="245" y1="14" x2="245" y2="128" stroke={pal.woodDark} strokeWidth="1.5" />
          <polygon points="208,16 282,16 250,168 156,168" fill={`url(#${uid}_sun)`} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect
              key={i}
              x={22 + i * 24}
              y={144 - i * 16}
              width={118 - i * 6}
              height={16}
              fill={i % 2 === 0 ? '#5c615f' : '#464b49'}
              stroke="#2a2e2d"
              strokeWidth="0.8"
            />
          ))}
          <line x1="22" y1="108" x2="196" y2="-4" stroke={pal.wood} strokeWidth="5.5" strokeLinecap="round" />
        </>
      );
    }

    if (type === 'thinnai' || type === 'balcony' || type === 'porch') {
      return (
        <>
          <rect x="0" y="0" width="320" height="106" fill={`url(#${uid}_sky)`} />
          <path d="M0 98 Q60 64 130 92 Q210 56 320 88 L320 120 L0 120 Z" fill="#6b9972" opacity="0.58" />
          <rect x="0" y="0" width="320" height="22" fill={styleId === 'minimal' ? pal.metal : '#a8472e'} />
          <rect x="34" y="22" width="16" height="134" fill={pal.woodDark} />
          <rect x="270" y="22" width="16" height="134" fill={pal.woodDark} />
          <rect x="50" y="114" width="220" height="14" rx="2" fill={pal.woodLight} stroke={pal.woodDark} strokeWidth="1.2" />
          <rect x="50" y="128" width="220" height="28" fill="#dfd5c3" />
          <circle cx="96" cy="107" r="7" fill={pal.brass} />
        </>
      );
    }

    return (
      <>
        <rect x="44" y="42" width="232" height="102" rx="6" fill={type === 'sump_rwh' ? '#7bb6cf' : '#dcd8ce'} stroke={pal.woodDark} strokeWidth="1.4" opacity="0.78" />
        <text x="160" y="96" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e2420" fontFamily="Plus Jakarta Sans, sans-serif">
          {type === 'sump_rwh' ? 'Underground Sump & RWH Filter' : 'Service / Utility Wash Zone'}
        </text>
      </>
    );
  };

  return (
    <svg viewBox="0 0 320 180" className="room-visual-svg" role="img" aria-label={`${type} ${pal.name} preview`}>
      <defs>
        <linearGradient id={`${uid}_wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wallColor} />
          <stop offset="100%" stopColor={pal.wallTint} stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id={`${uid}_cove`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.coveGlow} stopOpacity="0.52" />
          <stop offset="100%" stopColor={pal.coveGlow} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.skyTop} />
          <stop offset="100%" stopColor={pal.skyBot} />
        </linearGradient>
        <linearGradient id={`${uid}_sun`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5cc" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#fff5cc" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}_lamp`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd770" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffd770" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}_floor_shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Wall background with subtle vertical shading */}
      <rect x="0" y="0" width="320" height="156" fill={`url(#${uid}_wall)`} />
      {/* Subtle architectural side-wall depth vignettes */}
      <rect x="0" y="0" width="16" height="156" fill="#000000" opacity="0.06" />
      <rect x="304" y="0" width="16" height="156" fill="#000000" opacity="0.06" />
      {renderRoom()}
      {/* Recessed ceiling spotlights */}
      {type !== 'mutram' && type !== 'thinnai' && type !== 'balcony' && type !== 'porch' && (
        <>
          {[68, 160, 252].map((sx) => (
            <g key={sx}>
              <ellipse cx={sx} cy="5" rx="5" ry="2" fill={pal.coveGlow} opacity="0.92" />
              <ellipse cx={sx} cy="7" rx="14" ry="5" fill={pal.coveGlow} opacity="0.16" />
            </g>
          ))}
        </>
      )}
      {/* Baseboard skirting strip */}
      <rect x="0" y="151" width="320" height="5" fill={pal.woodDark} opacity="0.42" />

      {/* Dynamic Floor Slab Perspective Strip */}
      <polygon points="0,156 320,156 320,180 0,180" fill={floorColor} />
      {[36, 76, 118, 160, 202, 244, 284].map((fx) => (
        <line key={fx} x1={fx} y1="156" x2={fx + (fx - 160) * 0.16} y2="180" stroke={floorAccent} strokeWidth="1.4" opacity="0.52" />
      ))}
      <rect x="0" y="156" width="320" height="10" fill={`url(#${uid}_floor_shade)`} />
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
  selectedStyle = 'modern',
  onChangeStyle,
}) {
  const meta = ROOM_TYPE_MAP[room.type] || {};
  const floorMeta = FLOOR_FINISH_MAP[room.finish] || FLOOR_FINISH_MAP.vitrified_ivory;
  const wallMeta = WALL_FINISH_MAP[wallFinishId] || WALL_FINISH_MAP.lime_white;
  const isLiving = room.type === 'living';
  const showPhoto = isLiving && selectedStyle === 'photo';
  const activeStyleId = selectedStyle === 'photo' ? 'modern' : selectedStyle;

  return (
    <div className="room-visual-card">
      <div className="room-visual-frame">
        {showPhoto ? (
          <img src={livingPhoto} alt={`${room.label} — South Indian inspiration`} className="room-visual-img" />
        ) : (
          <RoomElevationSvg
            type={room.type}
            styleId={activeStyleId}
            floorColor={floorMeta.color}
            floorAccent={floorMeta.accent}
            wallColor={wallMeta.color}
          />
        )}
        <span className="room-visual-mode-badge">
          {showPhoto ? 'Photo Inspiration' : 'Live Elevation'}
        </span>
        <div className="room-visual-overlay">
          <span className="room-visual-pill">
            {getFloorShortLabel(room.floor)} · {formatLengthShort(room.w, unitSystem)} × {formatLengthShort(room.d, unitSystem)}
          </span>
          <span className="room-visual-pill">{formatArea(room.w * room.d, unitSystem)}</span>
        </div>
      </div>

      <div className="room-visual-meta">
        {/* Interactive Style Switcher */}
        <div className="room-style-bar" role="group" aria-label="Interior preview style">
          {ROOM_STYLES.map((st) => (
            <button
              key={st.id}
              id={`room-style-${st.id}`}
              type="button"
              className={`room-style-pill ${selectedStyle === st.id ? 'active' : ''}`}
              onClick={() => onChangeStyle?.(st.id)}
            >
              {st.label}
            </button>
          ))}
          {isLiving && (
            <button
              id="room-style-photo"
              type="button"
              className={`room-style-pill ${selectedStyle === 'photo' ? 'active' : ''}`}
              onClick={() => onChangeStyle?.('photo')}
            >
              Photo
            </button>
          )}
        </div>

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
