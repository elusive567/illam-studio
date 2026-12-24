/**
 * Pure zero-overlap helpers for attaching en-suite bathrooms to bedrooms.
 * Strategy A: Place adjacent on any open side inside plot bounds (preferred).
 * Strategy B: Carve a compact 4.5'-deep en-suite neatly inside the bedroom when all 4 sides are occupied.
 */

const snapHalf = (v) => Math.round(v * 2) / 2;

function overlapsAny(cand, floorRooms, ignoreId = null) {
  for (const r of floorRooms) {
    if (r.id === ignoreId) continue;
    const ox = Math.min(cand.x + cand.w, r.x + r.w) - Math.max(cand.x, r.x);
    const oy = Math.min(cand.y + cand.d, r.y + r.d) - Math.max(cand.y, r.y);
    if (ox > 0.15 && oy > 0.15) return true;
  }
  return false;
}

function fitsInPlot(cand, plotW, plotD, floorRooms, ignoreId = null) {
  if (cand.x < -0.05 || cand.y < -0.05) return false;
  if (cand.x + cand.w > plotW + 0.05 || cand.y + cand.d > plotD + 0.05) return false;
  return !overlapsAny(cand, floorRooms, ignoreId);
}

/**
 * Returns true if a bathroom on the same floor already shares a wall (>= 2.5 ft) with the bedroom.
 */
export function hasAttachedBath(rooms, bedroom) {
  if (!bedroom) return false;
  const tol = 0.2;
  return rooms.some((r) => {
    if (r.id === bedroom.id || r.floor !== bedroom.floor || r.type !== 'bath') return false;
    const sharesHorizontal =
      (Math.abs(r.y + r.d - bedroom.y) <= tol || Math.abs(bedroom.y + bedroom.d - r.y) <= tol) &&
      Math.min(r.x + r.w, bedroom.x + bedroom.w) - Math.max(r.x, bedroom.x) >= 2.5;
    const sharesVertical =
      (Math.abs(r.x + r.w - bedroom.x) <= tol || Math.abs(bedroom.x + bedroom.w - r.x) <= tol) &&
      Math.min(r.y + r.d, bedroom.y + bedroom.d) - Math.max(r.y, bedroom.y) >= 2.5;
    return sharesHorizontal || sharesVertical;
  });
}

function makeBathLabel(bedroom) {
  const is2F = bedroom.floor === 2;
  const base = (bedroom.label || 'Bedroom').replace(/\s*\(2F\)\s*$/i, '').trim();
  const label = `${base} Bath`;
  return is2F ? `${label} (2F)` : label;
}

function buildBathObject(bedroom, placement, suffix) {
  const idBase = `${Date.now().toString(36)}_${suffix}`;
  return {
    id: `bath_att_${idBase}`,
    floor: bedroom.floor,
    type: 'bath',
    label: makeBathLabel(bedroom),
    x: snapHalf(placement.x),
    y: snapHalf(placement.y),
    w: snapHalf(placement.w),
    d: snapHalf(placement.d),
    finish: 'vitrified_ivory',
    openings: [
      {
        id: `o_ab_d_${idBase}`,
        kind: 'door',
        wall: placement.doorWall,
        offset: 0.5,
        width: 2.5,
        height: 7,
        sill: 0,
      },
      {
        id: `o_ab_v_${idBase}`,
        kind: 'window',
        wall: placement.ventWall,
        offset: 0.5,
        width: 2,
        height: 2,
        sill: 5,
      },
    ],
    furniture: [],
    notes: `Attached en-suite bath for ${bedroom.label}`,
  };
}

function clampFurniture(furniture, roomW, roomD) {
  return (furniture || []).map((fu) => {
    const fw = Math.min(fu.w, Math.max(1.5, roomW - 0.5));
    const fd = Math.min(fu.d, Math.max(1.5, roomD - 0.5));
    return {
      ...fu,
      w: fw,
      d: fd,
      x: Math.max(0.25, Math.min(roomW - fw - 0.25, fu.x)),
      y: Math.max(0.25, Math.min(roomD - fd - 0.25, fu.y)),
    };
  });
}

/**
 * Attaches a zero-overlap en-suite bathroom to the specified bedroom.
 * Returns { ok: true, plan, bathId, mode: 'adjacent' | 'carved' } or { ok: false, reason }.
 */
export function attachBathToBedroom(plan, bedroomId) {
  const bed = (plan.rooms || []).find((r) => r.id === bedroomId);
  if (!bed || (bed.type !== 'master_bed' && bed.type !== 'bedroom')) {
    return { ok: false, reason: 'Select a bedroom first' };
  }

  const plotW = Number(plan.plot?.width) || 30;
  const plotD = Number(plan.plot?.depth) || 40;
  const floorRooms = plan.rooms.filter((r) => r.floor === bed.floor);
  const suffix = Math.random().toString(36).slice(2, 6);

  // Strategy A: Try placing adjacent without shrinking the bedroom
  const sizeTries = [
    [5, 7],
    [4.5, 7],
    [5, 6],
    [4.5, 5.5],
  ];

  for (const [bw, bh] of sizeTries) {
    const candidates = [
      // North (above bedroom)
      { x: bed.x, y: bed.y - bh, w: bw, d: bh, doorWall: 'S', ventWall: 'N' },
      { x: bed.x + bed.w - bw, y: bed.y - bh, w: bw, d: bh, doorWall: 'S', ventWall: 'N' },
      // East (right of bedroom)
      { x: bed.x + bed.w, y: bed.y, w: bw, d: bh, doorWall: 'W', ventWall: 'E' },
      { x: bed.x + bed.w, y: bed.y + bed.d - bh, w: bw, d: bh, doorWall: 'W', ventWall: 'E' },
      // West (left of bedroom)
      { x: bed.x - bw, y: bed.y, w: bw, d: bh, doorWall: 'E', ventWall: 'W' },
      { x: bed.x - bw, y: bed.y + bed.d - bh, w: bw, d: bh, doorWall: 'E', ventWall: 'W' },
      // South (below bedroom)
      { x: bed.x, y: bed.y + bed.d, w: bw, d: bh, doorWall: 'N', ventWall: 'S' },
      { x: bed.x + bed.w - bw, y: bed.y + bed.d, w: bw, d: bh, doorWall: 'N', ventWall: 'S' },
    ];

    for (const raw of candidates) {
      const cand = {
        ...raw,
        x: snapHalf(raw.x),
        y: snapHalf(raw.y),
        w: snapHalf(raw.w),
        d: snapHalf(raw.d),
      };
      if (fitsInPlot(cand, plotW, plotD, floorRooms)) {
        const newBath = buildBathObject(bed, cand, suffix);
        return {
          ok: true,
          mode: 'adjacent',
          bathId: newBath.id,
          plan: {
            ...plan,
            rooms: [...plan.rooms, newBath],
          },
        };
      }
    }
  }

  // Strategy B: Carve cleanly inside the bedroom if all 4 sides are blocked
  if (bed.d >= 11) {
    const carveH = 4.5;
    const carveW = snapHalf(Math.min(7.5, Math.max(5, bed.w * 0.6)));
    const bathPlacement = {
      x: bed.x,
      y: bed.y,
      w: carveW,
      d: carveH,
      doorWall: 'S',
      ventWall: 'N',
    };
    const newBedD = snapHalf(bed.d - carveH);
    const updatedBed = {
      ...bed,
      y: snapHalf(bed.y + carveH),
      d: newBedD,
      furniture: clampFurniture(bed.furniture, bed.w, newBedD),
    };
    const newBath = buildBathObject(bed, bathPlacement, suffix);
    return {
      ok: true,
      mode: 'carved',
      bathId: newBath.id,
      plan: {
        ...plan,
        rooms: [...plan.rooms.map((r) => (r.id === bed.id ? updatedBed : r)), newBath],
      },
    };
  }

  if (bed.w >= 11) {
    const carveW = 4.5;
    const carveH = snapHalf(Math.min(7.5, Math.max(5, bed.d * 0.6)));
    const bathPlacement = {
      x: bed.x + bed.w - carveW,
      y: bed.y,
      w: carveW,
      d: carveH,
      doorWall: 'W',
      ventWall: 'E',
    };
    const newBedW = snapHalf(bed.w - carveW);
    const updatedBed = {
      ...bed,
      w: newBedW,
      furniture: clampFurniture(bed.furniture, newBedW, bed.d),
    };
    const newBath = buildBathObject(bed, bathPlacement, suffix);
    return {
      ok: true,
      mode: 'carved',
      bathId: newBath.id,
      plan: {
        ...plan,
        rooms: [...plan.rooms.map((r) => (r.id === bed.id ? updatedBed : r)), newBath],
      },
    };
  }

  return {
    ok: false,
    reason: 'Bedroom is too compact — resize it or clear space beside it first',
  };
}

/**
 * Attaches an en-suite bathroom to every active-floor bedroom that does not already share a wall with a bath.
 */
export function attachBathsToAllBedrooms(plan) {
  let curr = plan;
  let addedCount = 0;
  const maxFloor = Number(plan.plot?.floors) || 1;
  const targetIds = (plan.rooms || [])
    .filter((r) => r.floor < maxFloor && (r.type === 'master_bed' || r.type === 'bedroom'))
    .map((r) => r.id);

  for (const id of targetIds) {
    const bed = curr.rooms.find((r) => r.id === id);
    if (!bed || hasAttachedBath(curr.rooms, bed)) continue;
    const res = attachBathToBedroom(curr, id);
    if (res.ok) {
      curr = res.plan;
      addedCount += 1;
    }
  }

  return { plan: curr, addedCount };
}
