import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Camera, Sun } from 'lucide-react';
import { FLOOR_FINISH_MAP, WALL_FINISH_MAP, FURNITURE_MAP, ROOF_STYLES } from '../data/catalog';
import { clamp } from '../utils/units';

/**
 * Procedural canvas textures for Indian floor finishes.
 */
function createFloorTexture(finishId) {
  const meta = FLOOR_FINISH_MAP[finishId] || FLOOR_FINISH_MAP.vitrified_ivory;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = meta.color;
  ctx.fillRect(0, 0, size, size);

  if (meta.pattern === 'athangudi') {
    ctx.fillStyle = meta.accent;
    ctx.beginPath();
    ctx.moveTo(size / 2, 10);
    ctx.lineTo(size - 10, size / 2);
    ctx.lineTo(size / 2, size - 10);
    ctx.lineTo(10, size / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7e371f';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, size - 8, size - 8);
    ctx.fillStyle = '#2f664f';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = meta.accent;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (meta.pattern === 'tile') {
    ctx.strokeStyle = meta.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size - 2, size - 2);
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();
  } else if (meta.pattern === 'speckle') {
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#8c9491' : meta.accent;
      ctx.fillRect((i * 37) % size, (i * 73) % size, 2, 2);
    }
    ctx.strokeStyle = '#313634';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, size, size);
  } else if (meta.pattern === 'brick') {
    ctx.strokeStyle = meta.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, size / 2 - 4, size / 2 - 4);
    ctx.strokeRect(size / 2 + 2, 2, size / 2 - 4, size / 2 - 4);
    ctx.strokeRect(2, size / 2 + 2, size / 2 - 4, size / 2 - 4);
    ctx.strokeRect(size / 2 + 2, size / 2 + 2, size / 2 - 4, size / 2 - 4);
  } else if (meta.pattern === 'plank') {
    ctx.strokeStyle = meta.accent;
    ctx.lineWidth = 2;
    for (let y = 0; y < size; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildWallWithOpenings({ length, wallH, thickness, openings, wallMat, glassMat, doorMat, frameMat }) {
  const group = new THREE.Group();
  if (!openings || openings.length === 0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(length, wallH, thickness), wallMat);
    mesh.position.set(0, wallH / 2, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return group;
  }

  const intervals = openings
    .map((op) => {
      const w = Math.min(op.width || 3, length - 0.6);
      const center = (clamp(op.offset ?? 0.5, 0.1, 0.9) - 0.5) * length;
      const start = clamp(center - w / 2, -length / 2 + 0.15, length / 2 - w - 0.15);
      return {
        ...op,
        start,
        end: start + w,
        w,
        h: Math.min(op.height || 7, wallH - 0.35),
        sill: op.kind === 'window' ? clamp(op.sill ?? 3, 0.4, Math.max(0.4, wallH - 1.2)) : 0,
      };
    })
    .sort((a, b) => a.start - b.start);

  let cursor = -length / 2;
  for (const iv of intervals) {
    if (iv.start < cursor) continue;
    const solidW = iv.start - cursor;
    if (solidW > 0.1) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(solidW, wallH, thickness), wallMat);
      m.position.set(cursor + solidW / 2, wallH / 2, 0);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    }

    const cx = iv.start + iv.w / 2;
    if (iv.sill > 0.1 && iv.sill < wallH) {
      const sillMesh = new THREE.Mesh(new THREE.BoxGeometry(iv.w, iv.sill, thickness), wallMat);
      sillMesh.position.set(cx, iv.sill / 2, 0);
      sillMesh.castShadow = true;
      sillMesh.receiveShadow = true;
      group.add(sillMesh);
    }

    const topY = Math.min(wallH, iv.sill + iv.h);
    const lintelH = wallH - topY;
    if (lintelH > 0.1) {
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(iv.w, lintelH, thickness), wallMat);
      lintel.position.set(cx, topY + lintelH / 2, 0);
      lintel.castShadow = true;
      lintel.receiveShadow = true;
      group.add(lintel);
    }

    const paneH = Math.max(0.2, topY - iv.sill - 0.1);
    if (iv.kind === 'window' && paneH > 0.3) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(iv.w - 0.18, paneH - 0.08, thickness * 0.2), glassMat);
      pane.position.set(cx, iv.sill + paneH / 2, 0);
      group.add(pane);
      // Thin architectural window frame rails (top, bottom, left, right, center mullion)
      const ft = 0.14;
      const fd = thickness * 0.62;
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(iv.w, ft, fd), doorMat);
      topRail.position.set(cx, topY - ft / 2, 0);
      const botRail = new THREE.Mesh(new THREE.BoxGeometry(iv.w, ft, fd), doorMat);
      botRail.position.set(cx, iv.sill + ft / 2, 0);
      const leftRail = new THREE.Mesh(new THREE.BoxGeometry(ft, paneH, fd), doorMat);
      leftRail.position.set(cx - iv.w / 2 + ft / 2, iv.sill + paneH / 2, 0);
      const rightRail = new THREE.Mesh(new THREE.BoxGeometry(ft, paneH, fd), doorMat);
      rightRail.position.set(cx + iv.w / 2 - ft / 2, iv.sill + paneH / 2, 0);
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, paneH - ft, thickness * 0.38), doorMat);
      mullion.position.set(cx, iv.sill + paneH / 2, 0);
      group.add(topRail, botRail, leftRail, rightRail, mullion);
      if (wallH > topY + 0.2) {
        const chajja = new THREE.Mesh(new THREE.BoxGeometry(iv.w + 0.8, 0.18, 1.2), frameMat);
        chajja.position.set(cx, topY + 0.09, 0.6);
        chajja.castShadow = true;
        group.add(chajja);
      }
    } else if (iv.kind === 'door' && paneH > 0.3) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(iv.w - 0.15, paneH, thickness * 0.42), doorMat);
      panel.position.set(cx, paneH / 2, 0);
      panel.castShadow = true;
      group.add(panel);
      // Small brass door handles on both sides
      const handleMat = new THREE.MeshStandardMaterial({ color: '#c9973e', roughness: 0.3, metalness: 0.75 });
      const handleGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.28, 8);
      const hFront = new THREE.Mesh(handleGeo, handleMat);
      hFront.position.set(cx + (iv.w - 0.15) * 0.34, Math.min(3.3, paneH * 0.48), thickness * 0.28);
      const hBack = new THREE.Mesh(handleGeo, handleMat);
      hBack.position.set(cx + (iv.w - 0.15) * 0.34, Math.min(3.3, paneH * 0.48), -thickness * 0.28);
      group.add(hFront, hBack);
    }

    cursor = iv.end;
  }

  const tailW = length / 2 - cursor;
  if (tailW > 0.1) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(tailW, wallH, thickness), wallMat);
    m.position.set(cursor + tailW / 2, wallH / 2, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  return group;
}

/**
 * Add a sloped Mangalore clay-tile roof panel spanning rectangle [x1..x2] x [z1..z2],
 * pitched cleanly down toward the courtyard or eaves.
 */
function createSlopedWing(x1, x2, z1, z2, baseY, pitchH, clayTileMat, side) {
  const w = Math.max(0.5, x2 - x1);
  const d = Math.max(0.5, z2 - z1);
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const span = side === 'N' || side === 'S' ? d : w;
  const slopeLen = Math.hypot(span, pitchH);
  const angle = Math.atan2(pitchH, span);

  const geo =
    side === 'N' || side === 'S'
      ? new THREE.BoxGeometry(w, 0.4, slopeLen)
      : new THREE.BoxGeometry(slopeLen, 0.4, d);
  const mesh = new THREE.Mesh(geo, clayTileMat);
  mesh.position.set(cx, baseY + pitchH / 2, cz);

  if (side === 'N') mesh.rotation.x = -angle;
  if (side === 'S') mesh.rotation.x = angle;
  if (side === 'W') mesh.rotation.z = angle;
  if (side === 'E') mesh.rotation.z = -angle;

  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildDetailedFurnitureMesh(fu, fmeta, maxH) {
  const g = new THREE.Group();
  const w = Math.max(0.8, fu.w || 3);
  const d = Math.max(0.8, fu.d || 3);
  const baseColor = fmeta.color || '#7c847d';
  const addBox = (bw, bh, bd, px, py, pz, color, roughness = 0.72, metalness = 0.05) => {
    const clampedH = Math.max(0.08, Math.min(bh, maxH - py + bh / 2));
    if (py - bh / 2 >= maxH) return null;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(bw, clampedH, bd),
      new THREE.MeshStandardMaterial({ color, roughness, metalness })
    );
    mesh.position.set(px, py - (bh - clampedH) / 2, pz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };

  if (fu.preset === 'king_bed' || fu.preset === 'queen_bed') {
    // Wood base, crisp mattress, duvet throw, 2 pillows, headboard
    addBox(w, 0.7, d, 0, 0.35, 0, '#6e472b', 0.68);
    addBox(w * 0.94, 0.55, d * 0.94, 0, 0.95, 0.04, '#f7f4ec', 0.9);
    addBox(w * 0.96, 0.16, d * 0.56, 0, 1.24, d * 0.18, baseColor, 0.85);
    addBox(w * 0.36, 0.24, d * 0.2, -w * 0.22, 1.32, -d * 0.28, '#ffffff', 0.92);
    addBox(w * 0.36, 0.24, d * 0.2, w * 0.22, 1.32, -d * 0.28, '#ffffff', 0.92);
    addBox(w, 2.6, 0.24, 0, 1.3, -d / 2 + 0.12, '#5a3820', 0.65);
    return g;
  }

  if (fu.preset === 'sofa_set') {
    const isHoriz = w >= d;
    addBox(w, 1.1, d, 0, 0.55, 0, baseColor, 0.86);
    if (isHoriz) {
      addBox(w, 1.5, d * 0.25, 0, 1.35, -d * 0.37, baseColor, 0.88);
      addBox(w * 0.1, 1.0, d * 0.92, -w * 0.45, 1.1, 0, baseColor, 0.84);
      addBox(w * 0.1, 1.0, d * 0.92, w * 0.45, 1.1, 0, baseColor, 0.84);
      addBox(0.95, 0.72, 0.42, -w * 0.24, 1.42, -d * 0.14, '#e7decb', 0.92);
      addBox(0.95, 0.72, 0.42, w * 0.24, 1.42, -d * 0.14, '#c9886b', 0.92);
    } else {
      addBox(w * 0.25, 1.5, d, -w * 0.37, 1.35, 0, baseColor, 0.88);
      addBox(w * 0.92, 1.0, d * 0.1, 0, 1.1, -d * 0.45, baseColor, 0.84);
      addBox(w * 0.92, 1.0, d * 0.1, 0, 1.1, d * 0.45, baseColor, 0.84);
      addBox(0.42, 0.72, 0.95, -w * 0.14, 1.42, -d * 0.24, '#e7decb', 0.92);
      addBox(0.42, 0.72, 0.95, -w * 0.14, 1.42, d * 0.24, '#c9886b', 0.92);
    }
    return g;
  }

  if (fu.preset === 'dining_6') {
    const legH = Math.min(2.25, maxH);
    addBox(w, 0.2, d * 0.84, 0, legH + 0.1, 0, '#7c5130', 0.62);
    const lx = w * 0.38;
    const lz = d * 0.3;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([px, pz]) => {
      addBox(0.2, legH, 0.2, px, legH / 2, pz, '#54351e', 0.7);
    });
    // 6 compact side chairs
    [-w * 0.28, 0, w * 0.28].forEach((cx) => {
      addBox(1.1, 0.15, 0.9, cx, 1.45, -d * 0.45, '#b88d65', 0.78);
      addBox(1.1, 0.15, 0.9, cx, 1.45, d * 0.45, '#b88d65', 0.78);
      addBox(1.1, 1.25, 0.16, cx, 2.05, -d * 0.5 + 0.08, '#5a3820', 0.72);
      addBox(1.1, 1.25, 0.16, cx, 2.05, d * 0.5 - 0.08, '#5a3820', 0.72);
    });
    return g;
  }

  if (fu.preset === 'kitchen_counter') {
    addBox(w, 2.6, d, 0, 1.3, 0, '#825737', 0.68);
    addBox(w + 0.12, 0.18, d + 0.12, 0, 2.69, 0, '#2c302e', 0.38, 0.15);
    // Silver SS sink basin + dark glass hob
    addBox(Math.min(2.0, w * 0.28), 0.08, d * 0.62, -w * 0.26, 2.8, 0, '#b5bdc2', 0.25, 0.8);
    addBox(Math.min(2.1, w * 0.3), 0.08, d * 0.6, w * 0.22, 2.8, 0, '#141716', 0.18, 0.25);
    return g;
  }

  if (fu.preset === 'wardrobe') {
    const wh = Math.min(7.0, maxH);
    addBox(w, wh, d, 0, wh / 2, 0, '#9c7856', 0.66);
    if (wh > 1.2) {
      const doorFace = w >= d ? [w * 0.47, wh * 0.94, 0.08] : [0.08, wh * 0.94, d * 0.47];
      if (w >= d) {
        addBox(doorFace[0], doorFace[1], doorFace[2], -w * 0.24, wh / 2, d / 2 + 0.02, '#c8b39a', 0.62);
        addBox(doorFace[0], doorFace[1], doorFace[2], w * 0.24, wh / 2, d / 2 + 0.02, '#c8b39a', 0.62);
        addBox(0.08, Math.min(1.4, wh * 0.25), 0.1, -0.22, Math.min(3.5, wh * 0.55), d / 2 + 0.08, '#c9973e', 0.3, 0.75);
        addBox(0.08, Math.min(1.4, wh * 0.25), 0.1, 0.22, Math.min(3.5, wh * 0.55), d / 2 + 0.08, '#c9973e', 0.3, 0.75);
      } else {
        addBox(doorFace[0], doorFace[1], doorFace[2], w / 2 + 0.02, wh / 2, -d * 0.24, '#c8b39a', 0.62);
        addBox(doorFace[0], doorFace[1], doorFace[2], w / 2 + 0.02, wh / 2, d * 0.24, '#c8b39a', 0.62);
        addBox(0.1, Math.min(1.4, wh * 0.25), 0.08, w / 2 + 0.08, Math.min(3.5, wh * 0.55), -0.22, '#c9973e', 0.3, 0.75);
        addBox(0.1, Math.min(1.4, wh * 0.25), 0.08, w / 2 + 0.08, Math.min(3.5, wh * 0.55), 0.22, '#c9973e', 0.3, 0.75);
      }
    }
    return g;
  }

  if (fu.preset === 'car_suv') {
    const isAlongZ = d >= w;
    const len = Math.max(w, d);
    const wid = Math.min(w, d);
    const carBody = new THREE.Group();
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(wid, 2.0, len * 0.94),
      new THREE.MeshStandardMaterial({ color: '#4f5e66', roughness: 0.32, metalness: 0.45 })
    );
    chassis.position.set(0, 1.55, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(wid * 0.86, 1.85, len * 0.56),
      new THREE.MeshStandardMaterial({ color: '#2b3840', roughness: 0.18, metalness: 0.3 })
    );
    cabin.position.set(0, 3.35, -len * 0.04);
    cabin.castShadow = true;
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(wid * 0.84, 0.22, len * 0.52),
      new THREE.MeshStandardMaterial({ color: '#5d6e78', roughness: 0.3, metalness: 0.4 })
    );
    roof.position.set(0, 4.35, -len * 0.04);
    const wheelGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.55, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#1f2221', roughness: 0.9 });
    [
      [-wid * 0.46, 0.95, -len * 0.3],
      [wid * 0.46, 0.95, -len * 0.3],
      [-wid * 0.46, 0.95, len * 0.3],
      [wid * 0.46, 0.95, len * 0.3],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(wx, wy, wz);
      wheel.castShadow = true;
      carBody.add(wheel);
    });
    carBody.add(chassis, cabin, roof);
    if (!isAlongZ) carBody.rotation.y = Math.PI / 2;
    g.add(carBody);
    return g;
  }

  const fh = Math.min(fmeta.h || 2.2, maxH);
  addBox(w, fh, d, 0, fh / 2, 0, baseColor, 0.72);
  return g;
}

function disposeObjectTree(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
}

function formatHourLabel(hourFloat) {
  const h = Math.floor(hourFloat);
  const m = Math.round((hourFloat - h) * 60);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export default function HousePreview3D({
  plan,
  onUpdatePlot,
  onCaptureSnapshot,
  selectedRoomId,
  cutawayMode,
  onCutawayModeChange,
  focusSignal,
  captureRef,
}) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const houseGroupRef = useRef(null);
  const highlightGroupRef = useRef(null);
  const planRef = useRef(plan);
  const sunLightRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const rendererRef = useRef(null);

  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  const [sunHour, setSunHour] = useState(9.5);
  const [webglError] = useState(() => {
    if (typeof document === 'undefined') return null;
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      return gl ? null : 'WebGL is unavailable in this browser environment.';
    } catch {
      return 'WebGL is unavailable in this browser environment.';
    }
  });
  const [snapToast, setSnapToast] = useState(false);

  const roofStyle = plan.plot.roofStyle || 'flat_cool';

  // Expose synchronous snapshot capture so Architect Brief can auto-capture
  useEffect(() => {
    if (!captureRef) return;
    captureRef.current = () => {
      const renderer = rendererRef.current;
      const scene = sceneRef.current;
      const camera = cameraRef.current;
      if (!renderer || !scene || !camera) return null;
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    };
  }, [captureRef]);

  // Initialize Three.js scene once
  useEffect(() => {
    const container = containerRef.current;
    if (!container || webglError) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
        alpha: false,
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 400, container.clientHeight || 400);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dde9f0');
    scene.fog = new THREE.Fog('#dde9f0', 120, 260);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.5,
      450
    );
    camera.position.set(58, 46, 68);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 10;
    controls.maxDistance = 190;
    controls.target.set(0, 6, 0);
    controls.update();
    controlsRef.current = controls;

    const hemi = new THREE.HemisphereLight('#fffaf0', '#9f947c', 0.85);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff2d6', 1.65);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 190;
    const sc = 56;
    sun.shadow.camera.left = -sc;
    sun.shadow.camera.right = sc;
    sun.shadow.camera.top = sc;
    sun.shadow.camera.bottom = -sc;
    sun.shadow.bias = -0.0002;
    sun.shadow.normalBias = 0.04;
    scene.add(sun);
    sunLightRef.current = sun;

    const fill = new THREE.DirectionalLight('#c9dce8', 0.45);
    fill.position.set(-40, 28, -30);
    scene.add(fill);

    const houseGroup = new THREE.Group();
    scene.add(houseGroup);
    houseGroupRef.current = houseGroup;

    const highlightGroup = new THREE.Group();
    scene.add(highlightGroup);
    highlightGroupRef.current = highlightGroup;

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeObjectTree(houseGroup);
      disposeObjectTree(highlightGroup);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglError]);

  // Auto-fit Iso camera cleanly when plot dimensions or template change (prevents staying zoomed into an old room corner)
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const maxDim = Math.max(plan.plot.width, plan.plot.depth);
    const dist = maxDim * 1.48;
    cam.position.set(dist * 0.78, dist * 0.68, dist * 0.96);
    ctrl.target.set(0, plan.plot.floors > 1 ? 8 : 4, 2);
    ctrl.update();
  }, [plan.plot.width, plan.plot.depth, plan.plot.floors, plan.title]);

  // Focus camera smoothly onto selected room only when focusSignal explicitly increments
  useEffect(() => {
    if (!focusSignal || !focusSignal.roomId) return;
    const currPlan = planRef.current;
    const room = currPlan.rooms.find((r) => r.id === focusSignal.roomId);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!room || !cam || !ctrl) return;

    const { width: plotW, depth: plotD, ceilingHeightFt, slabThicknessIn } = currPlan.plot;
    const plinthH = clamp(Number(currPlan.plot.plinthHeightFt) || 2.5, 1.0, 5.0);
    const wallH = ceilingHeightFt || 10;
    const slabH = (slabThicknessIn || 5) / 12 + 0.13;
    const rx = room.x + room.w / 2 - plotW / 2;
    const rz = room.y + room.d / 2 - plotD / 2;
    const ry = plinthH + room.floor * (wallH + slabH) + 2.5;
    const span = Math.max(room.w, room.d, 10);

    ctrl.target.set(rx, ry, rz);
    cam.position.set(rx + span * 1.55, ry + span * 1.4, rz + span * 1.75);
    ctrl.update();
  }, [focusSignal]);

  // Update sun position & sky tint
  useEffect(() => {
    const sun = sunLightRef.current;
    const scene = sceneRef.current;
    if (!sun || !scene) return;

    const progress = clamp((sunHour - 6) / 12.5, 0, 1);
    const angle = progress * Math.PI;
    const radius = 72;
    sun.position.set(Math.cos(angle) * radius, Math.max(10, Math.sin(angle) * radius * 0.9), 16 + Math.sin(angle) * 12);

    const midday = Math.sin(angle);
    sun.intensity = 1.0 + midday * 0.85;
    sun.color.setHSL(0.08 + midday * 0.04, 0.65 - midday * 0.35, 0.86 + midday * 0.1);

    const dawnSky = new THREE.Color('#f2ded0');
    const middaySky = new THREE.Color('#dceaf3');
    const skyHex = dawnSky.clone().lerp(middaySky, Math.pow(midday, 0.7));
    scene.background = skyHex;
    if (scene.fog) scene.fog.color.copy(skyHex);
  }, [sunHour]);

  // Rebuild 3D house geometry whenever plan, cutawayMode, or selectedRoomId changes
  useEffect(() => {
    const group = houseGroupRef.current;
    if (!group) return;

    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      disposeObjectTree(child);
    }

    const { width: plotW, depth: plotD, ceilingHeightFt, outerWallIn, floors } = plan.plot;
    const roadWidthFt = Number(plan.plot.roadWidthFt) || 30;
    const wallH = ceilingHeightFt || 10;
    const wallT = Math.max(0.45, (outerWallIn || 9) / 12);
    const slabH = (plan.plot.slabThicknessIn || 5) / 12 + 0.13;
    const plinthH = clamp(Number(plan.plot.plinthHeightFt) || 2.5, 1.0, 5.0);
    const wallColor = WALL_FINISH_MAP[plan.plot.wallFinish]?.color || '#f4f0e6';

    const wallMat = new THREE.MeshStandardMaterial({
      color: wallColor,
      roughness: 0.88,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const parapetMat = new THREE.MeshStandardMaterial({
      color: '#e9e2d4',
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const coolRoofMat = new THREE.MeshStandardMaterial({
      color: '#f6f3eb',
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const clayTileMat = new THREE.MeshStandardMaterial({ color: '#a8472e', roughness: 0.78 });
    const timberMat = new THREE.MeshStandardMaterial({ color: '#6b4226', roughness: 0.72 });
    const doorMat = new THREE.MeshStandardMaterial({ color: '#6e3f22', roughness: 0.65 });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#dfd6c7', roughness: 0.8 });
    const tankMat = new THREE.MeshStandardMaterial({ color: '#e8e5dc', roughness: 0.6, metalness: 0.1 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#9ec5d6',
      transparent: true,
      opacity: 0.55,
      roughness: 0.15,
      metalness: 0.1,
    });

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      new THREE.MeshStandardMaterial({ color: '#dedad0', roughness: 0.96 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    group.add(ground);

    const plotBase = new THREE.Mesh(
      new THREE.BoxGeometry(plotW, 0.14, plotD),
      new THREE.MeshStandardMaterial({ color: '#b2c6a6', roughness: 0.95 })
    );
    plotBase.position.set(0, -0.01, 0); // top at +0.06
    plotBase.receiveShadow = true;
    group.add(plotBase);

    const visRoadD = Math.min(20, Math.max(9, roadWidthFt * 0.36));
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(plotW + 26, 0.1, visRoadD),
      new THREE.MeshStandardMaterial({ color: '#3b403d', roughness: 0.92 })
    );
    road.position.set(0, -0.01, plotD / 2 + visRoadD / 2 + 1.0); // top at +0.04
    road.receiveShadow = true;
    group.add(road);

    // 3D North Arrow marker
    const facing = plan.plot.roadFacing || 'E';
    const nRotY = facing === 'N' ? Math.PI : facing === 'E' ? Math.PI / 2 : facing === 'S' ? 0 : -Math.PI / 2;
    const northGroup = new THREE.Group();
    const nCone = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 3.2, 4),
      new THREE.MeshStandardMaterial({ color: '#b85032', roughness: 0.6 })
    );
    nCone.rotation.x = -Math.PI / 2;
    nCone.position.set(0, 0.4, -1.6);
    northGroup.add(nCone);
    northGroup.position.set(plotW / 2 + 5.5, 0.05, -plotD / 2 + 2.5);
    northGroup.rotation.y = nRotY;
    group.add(northGroup);

    // Low TN Compound Wall
    const compH = 4.0;
    const compMat = new THREE.MeshStandardMaterial({ color: '#e6dfd1', roughness: 0.9 });
    const addCompWall = (w, d, cx, cz) => {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(w, compH, d), compMat);
      cw.position.set(cx, compH / 2, cz);
      cw.castShadow = true;
      cw.receiveShadow = true;
      group.add(cw);
    };
    addCompWall(0.5, plotD, -plotW / 2 + 0.25, 0);
    addCompWall(0.5, plotD, plotW / 2 - 0.25, 0);
    addCompWall(plotW, 0.5, 0, -plotD / 2 + 0.25);
    addCompWall(plotW * 0.42, 0.5, -plotW * 0.29, plotD / 2 - 0.25);
    addCompWall(plotW * 0.18, 0.5, plotW * 0.41, plotD / 2 - 0.25);

    // Front Gate Pillars, Caps & Dark MS Gate Bars
    const gateLeftX = -plotW * 0.08;
    const gateRightX = plotW * 0.32;
    const gateZ = plotD / 2 - 0.25;
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#b85032', roughness: 0.78 });
    const capMat = new THREE.MeshStandardMaterial({ color: '#dfd6c7', roughness: 0.85 });
    [gateLeftX, gateRightX].forEach((gx) => {
      const gp = new THREE.Mesh(new THREE.BoxGeometry(1.1, compH + 1.1, 1.1), pillarMat);
      gp.position.set(gx, (compH + 1.1) / 2, gateZ);
      gp.castShadow = true;
      gp.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.26, 1.38), capMat);
      cap.position.set(gx, compH + 1.23, gateZ);
      cap.castShadow = true;
      group.add(gp, cap);
    });
    const gateSpan = Math.max(2, gateRightX - gateLeftX - 1.1);
    const gateCenterX = (gateLeftX + gateRightX) / 2;
    const gateBarMat = new THREE.MeshStandardMaterial({ color: '#2b302e', roughness: 0.45, metalness: 0.55 });
    const topRailG = new THREE.Mesh(new THREE.BoxGeometry(gateSpan, 0.16, 0.16), gateBarMat);
    topRailG.position.set(gateCenterX, compH - 0.3, gateZ);
    const botRailG = new THREE.Mesh(new THREE.BoxGeometry(gateSpan, 0.16, 0.16), gateBarMat);
    botRailG.position.set(gateCenterX, 0.45, gateZ);
    group.add(topRailG, botRailG);
    const barCount = Math.max(4, Math.floor(gateSpan / 0.9));
    for (let bi = 0; bi <= barCount; bi++) {
      const bx = gateLeftX + 0.55 + (bi * gateSpan) / barCount;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, compH - 0.5, 0.1), gateBarMat);
      bar.position.set(bx, (compH - 0.3) / 2 + 0.15, gateZ);
      bar.castShadow = true;
      group.add(bar);
    }

    // Two compact tropical setback trees near front corners (outside buildable footprint)
    [
      [-plotW / 2 - 2.4, plotD / 2 - 3.5, 1.0],
      [plotW / 2 + 2.4, plotD / 2 - 5.0, 0.86],
    ].forEach(([tx, tz, scale]) => {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28 * scale, 0.42 * scale, 5.2 * scale, 8),
        timberMat
      );
      trunk.position.set(tx, 2.6 * scale, tz);
      trunk.castShadow = true;
      const foliageA = new THREE.Mesh(
        new THREE.DodecahedronGeometry(2.6 * scale, 1),
        new THREE.MeshStandardMaterial({ color: '#3b754f', roughness: 0.9 })
      );
      foliageA.position.set(tx, 6.2 * scale, tz);
      foliageA.castShadow = true;
      const foliageB = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.9 * scale, 1),
        new THREE.MeshStandardMaterial({ color: '#2f664f', roughness: 0.92 })
      );
      foliageB.position.set(tx + 1.1 * scale, 5.6 * scale, tz + 0.8 * scale);
      foliageB.castShadow = true;
      group.add(trunk, foliageA, foliageB);
    });

    const maxVisibleFloor = cutawayMode === 'gf_only' ? 0 : floors - 1;
    const showRoof = cutawayMode === 'full';
    const wallCutFactor = cutawayMode === 'no_roof' ? 0.52 : 1;

    const floorMatCache = {};
    const getFloorMat = (finishId, roomW, roomD) => {
      const key = `${finishId}_${Math.round(roomW)}_${Math.round(roomD)}`;
      if (!floorMatCache[key]) {
        const tex = createFloorTexture(finishId);
        // Scale UV repeat proportionally to room size so tiles never stretch diagonally
        tex.repeat.set(Math.max(1, Math.round(roomW / 4)), Math.max(1, Math.round(roomD / 4)));
        floorMatCache[key] = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: finishId === 'granite_black' ? 0.45 : 0.78,
        });
      }
      return floorMatCache[key];
    };

    let minBX = Infinity;
    let maxBX = -Infinity;
    let minBZ = Infinity;
    let maxBZ = -Infinity;
    let openMutram = null;

    for (let f = 0; f <= maxVisibleFloor; f++) {
      const floorRooms = plan.rooms.filter((r) => r.floor === f);
      const baseY = plinthH + f * (wallH + slabH);
      const currentWallH = f === maxVisibleFloor ? wallH * wallCutFactor : wallH;

      for (const room of floorRooms) {
        const rx = room.x + room.w / 2 - plotW / 2;
        const rz = room.y + room.d / 2 - plotD / 2;

        if (!room.openToSky && room.type !== 'sump_rwh' && room.type !== 'porch' && room.type !== 'thinnai') {
          minBX = Math.min(minBX, rx - room.w / 2);
          maxBX = Math.max(maxBX, rx + room.w / 2);
          minBZ = Math.min(minBZ, rz - room.d / 2);
          maxBZ = Math.max(maxBZ, rz + room.d / 2);
        }
        if (room.openToSky && room.type === 'mutram' && f === maxVisibleFloor) {
          openMutram = { x1: rx - room.w / 2, x2: rx + room.w / 2, z1: rz - room.d / 2, z2: rz + room.d / 2 };
        }

        if (f === 0 && room.type !== 'sump_rwh') {
          // Stop plinth top cleanly below floor slab bottom so they never Z-fight
          const plinthBodyH = Math.max(0.2, plinthH - slabH - 0.08);
          const plinth = new THREE.Mesh(
            new THREE.BoxGeometry(room.w, plinthBodyH, room.d),
            new THREE.MeshStandardMaterial({ color: '#c8bfb0', roughness: 0.92 })
          );
          plinth.position.set(rx, 0.06 + plinthBodyH / 2, rz);
          plinth.receiveShadow = true;
          group.add(plinth);

          if (room.type === 'thinnai') {
            const stepCount = Math.max(2, Math.round(plinthH / 0.65));
            for (let s = 0; s < stepCount; s++) {
              const sh = plinthH / stepCount;
              const stepW = Math.min(5.5, room.w * 0.45);
              const stepMesh = new THREE.Mesh(
                new THREE.BoxGeometry(stepW, sh * (stepCount - s), 0.95),
                new THREE.MeshStandardMaterial({ color: '#b8ae9e', roughness: 0.9 })
              );
              stepMesh.position.set(rx, (sh * (stepCount - s)) / 2, rz + room.d / 2 + (s + 0.5) * 0.95);
              stepMesh.receiveShadow = true;
              stepMesh.castShadow = true;
              group.add(stepMesh);
            }
          }
        }

        if (room.type === 'sump_rwh') {
          const cover = new THREE.Mesh(
            new THREE.BoxGeometry(room.w, 0.35, room.d),
            new THREE.MeshStandardMaterial({ color: '#9ca8a6', roughness: 0.85 })
          );
          cover.position.set(rx, 0.24, rz);
          group.add(cover);
          const manhole = new THREE.Mesh(
            new THREE.BoxGeometry(Math.min(2, room.w * 0.4), 0.45, Math.min(2, room.d * 0.4)),
            new THREE.MeshStandardMaterial({ color: '#5893ab', roughness: 0.3 })
          );
          manhole.position.set(rx, 0.29, rz);
          group.add(manhole);
          continue;
        }

        // Upper-floor slab occupies top 48% of inter-floor thickness so GF ceiling (bottom 42%) never overlaps it
        const floorSlabH = f === 0 ? slabH : slabH * 0.48;
        const floorMat = getFloorMat(room.finish || 'vitrified_ivory', room.w, room.d);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(room.w, floorSlabH, room.d), floorMat);
        slab.position.set(rx, baseY - floorSlabH / 2, rz);
        slab.receiveShadow = true;
        group.add(slab);

        if (room.semiOpen) {
          const pillarPositions = [
            [-room.w / 2 + 0.45, -room.d / 2 + 0.45],
            [room.w / 2 - 0.45, -room.d / 2 + 0.45],
            [-room.w / 2 + 0.45, room.d / 2 - 0.45],
            [room.w / 2 - 0.45, room.d / 2 - 0.45],
          ];
          for (const [px, pz] of pillarPositions) {
            const pillar = new THREE.Mesh(
              new THREE.CylinderGeometry(0.28, 0.34, currentWallH, 10),
              room.type === 'thinnai' ? timberMat : parapetMat
            );
            pillar.position.set(rx + px, baseY + currentWallH / 2, rz + pz);
            pillar.castShadow = true;
            group.add(pillar);
          }
          if (room.type === 'balcony' || room.type === 'thinnai') {
            const railH = Math.min(currentWallH, room.type === 'balcony' ? 3 : 1.5);
            const rail = new THREE.Mesh(new THREE.BoxGeometry(room.w, railH, 0.4), parapetMat);
            rail.position.set(rx, baseY + railH / 2, rz + room.d / 2 - 0.2);
            rail.castShadow = true;
            group.add(rail);
          }
          if (showRoof || f < maxVisibleFloor) {
            const canopy = new THREE.Mesh(new THREE.BoxGeometry(room.w + 0.4, 0.42, room.d + 0.4), coolRoofMat);
            canopy.position.set(rx, baseY + wallH + 0.21, rz);
            canopy.castShadow = true;
            canopy.receiveShadow = true;
            group.add(canopy);
          }
        } else if (room.openToSky) {
          const planter = new THREE.Mesh(
            new THREE.BoxGeometry(2.6, 0.7, 2.6),
            new THREE.MeshStandardMaterial({ color: '#a86442', roughness: 0.9 })
          );
          planter.position.set(rx, baseY + 0.35, rz);
          planter.castShadow = true;
          group.add(planter);
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 3.6, 8), timberMat);
          trunk.position.set(rx, baseY + 2.2, rz);
          group.add(trunk);
          const crown = new THREE.Mesh(
            new THREE.DodecahedronGeometry(1.75, 1),
            new THREE.MeshStandardMaterial({ color: '#3b754f', roughness: 0.9 })
          );
          crown.position.set(rx, baseY + 4.3, rz);
          crown.castShadow = true;
          group.add(crown);
          if (showRoof && roofStyle === 'pergola') {
            const count = Math.max(3, Math.floor(room.w / 1.5));
            for (let i = 0; i <= count; i++) {
              const bx = rx - room.w / 2 + (i * room.w) / count;
              const beam = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.55, room.d + 0.6), timberMat);
              beam.position.set(bx, baseY + wallH + 0.3, rz);
              beam.castShadow = true;
              group.add(beam);
            }
          }
        } else {
          const openings = room.openings || [];
          const edges = [
            { key: 'N', opp: 'S', len: room.w, px: rx, pz: rz - room.d / 2, rotY: Math.PI },
            { key: 'S', opp: 'N', len: room.w, px: rx, pz: rz + room.d / 2, rotY: 0 },
            { key: 'W', opp: 'E', len: room.d, px: rx - room.w / 2, pz: rz, rotY: -Math.PI / 2 },
            { key: 'E', opp: 'W', len: room.d, px: rx + room.w / 2, pz: rz, rotY: Math.PI / 2 },
          ];
          for (const ed of edges) {
            const ops = [...openings.filter((o) => o.wall === ed.key)];
            let isSharedWall = false;
            for (const other of floorRooms) {
              if (other.id === room.id || other.openToSky || other.semiOpen) continue;
              const isHoriz = ed.key === 'N' || ed.key === 'S';
              const touches =
                (ed.key === 'N' && Math.abs(other.y + other.d - room.y) < 0.75) ||
                (ed.key === 'S' && Math.abs(other.y - (room.y + room.d)) < 0.75) ||
                (ed.key === 'W' && Math.abs(other.x + other.w - room.x) < 0.75) ||
                (ed.key === 'E' && Math.abs(other.x - (room.x + room.w)) < 0.75);
              if (!touches) continue;
              // Check overlapping span along the wall edge
              const myStart = isHoriz ? room.x : room.y;
              const myEnd = myStart + ed.len;
              const othStart = isHoriz ? other.x : other.y;
              const othEnd = othStart + (isHoriz ? other.w : other.d);
              if (Math.min(myEnd, othEnd) - Math.max(myStart, othStart) > 0.5) {
                isSharedWall = true;
              }
              for (const op of other.openings || []) {
                if (op.wall !== ed.opp || op.kind === 'window') continue;
                const worldCenter = isHoriz
                  ? other.x + other.w * clamp(op.offset ?? 0.5, 0.1, 0.9)
                  : other.y + other.d * clamp(op.offset ?? 0.5, 0.1, 0.9);
                if (worldCenter > myStart + 0.4 && worldCenter < myStart + ed.len - 0.4) {
                  const mappedOffset = (worldCenter - myStart) / ed.len;
                  const dup = ops.some((eo) => Math.abs((eo.offset ?? 0.5) - mappedOffset) * ed.len < 1.8);
                  if (!dup) ops.push({ ...op, id: `shared_${op.id}`, offset: mappedOffset, wall: ed.key });
                }
              }
            }

            const edgeWallT = isSharedWall ? 0.24 : wallT;
            const inset = isSharedWall ? 0.14 : 0;
            const wallPx = ed.px + (ed.key === 'W' ? inset : ed.key === 'E' ? -inset : 0);
            const wallPz = ed.pz + (ed.key === 'N' ? inset : ed.key === 'S' ? -inset : 0);

            const wallObj = buildWallWithOpenings({
              length: ed.len,
              wallH: currentWallH,
              thickness: edgeWallT,
              openings: ops,
              wallMat,
              glassMat,
              doorMat,
              frameMat,
            });
            wallObj.position.set(wallPx, baseY, wallPz);
            wallObj.rotation.y = ed.rotY;
            group.add(wallObj);
          }

          if (showRoof || f < maxVisibleFloor) {
            const isIntermediate = f < maxVisibleFloor;
            const ceilSlabH = isIntermediate ? slabH * 0.42 : slabH;
            const roofSlab = new THREE.Mesh(
              new THREE.BoxGeometry(
                isIntermediate ? room.w : room.w + 0.25,
                ceilSlabH,
                isIntermediate ? room.d : room.d + 0.25
              ),
              coolRoofMat
            );
            roofSlab.position.set(rx, baseY + wallH + ceilSlabH / 2, rz);
            roofSlab.castShadow = true;
            roofSlab.receiveShadow = true;
            group.add(roofSlab);

            if (showRoof && f === maxVisibleFloor && roofStyle !== 'sloped_tile') {
              const pH = 2.6;
              const addPara = (w, d, cx, cz) => {
                const p = new THREE.Mesh(new THREE.BoxGeometry(w, pH, d), parapetMat);
                p.position.set(cx, baseY + wallH + slabH + pH / 2, cz);
                p.castShadow = true;
                group.add(p);
              };
              addPara(room.w, 0.4, rx, rz - room.d / 2 + 0.2);
              addPara(room.w, 0.4, rx, rz + room.d / 2 - 0.2);
              addPara(0.4, room.d, rx - room.w / 2 + 0.2, rz);
              addPara(0.4, room.d, rx + room.w / 2 - 0.2, rz);
            }
          }
        }

        // Staircase treads clipped cleanly to currentWallH in Dollhouse mode!
        if (room.type === 'staircase') {
          const steps = 10;
          for (let s = 0; s < steps; s++) {
            const stepH = Math.min(currentWallH, (wallH / steps) * (s + 1));
            const tread = new THREE.Mesh(
              new THREE.BoxGeometry(room.w - 0.8, stepH, room.d / steps),
              new THREE.MeshStandardMaterial({ color: '#707472', roughness: 0.6 })
            );
            tread.position.set(rx, baseY + stepH / 2, rz + room.d / 2 - (s + 0.5) * (room.d / steps));
            tread.castShadow = true;
            group.add(tread);
          }

          if (showRoof && f === maxVisibleFloor && roofStyle !== 'sloped_tile') {
            const mumtyH = 7.6;
            const mumtyY = baseY + wallH + slabH;
            const mumty = new THREE.Mesh(
              new THREE.BoxGeometry(Math.max(5.5, room.w * 0.85), mumtyH, Math.max(6.0, room.d * 0.85)),
              wallMat
            );
            mumty.position.set(rx, mumtyY + mumtyH / 2, rz);
            mumty.castShadow = true;
            mumty.receiveShadow = true;
            group.add(mumty);
            const mumtyCap = new THREE.Mesh(
              new THREE.BoxGeometry(Math.max(6.2, room.w * 0.85 + 0.7), 0.45, Math.max(6.7, room.d * 0.85 + 0.7)),
              coolRoofMat
            );
            mumtyCap.position.set(rx, mumtyY + mumtyH + 0.22, rz);
            mumtyCap.castShadow = true;
            group.add(mumtyCap);
            const oht = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 3.4, 18), tankMat);
            oht.position.set(rx, mumtyY + mumtyH + 2.1, rz);
            oht.castShadow = true;
            group.add(oht);
          }
        }

        // Detailed multi-part furniture (beds w/ pillows, sofas, dining chairs, kitchen sink/hob, wardrobe, SUV)
        for (const fu of room.furniture || []) {
          const fmeta = FURNITURE_MAP[fu.preset] || { h: 2.2, color: '#7c847d' };
          const fx = rx - room.w / 2 + fu.x + fu.w / 2;
          const fz = rz - room.d / 2 + fu.y + fu.d / 2;
          const furnGroup = buildDetailedFurnitureMesh(fu, fmeta, currentWallH);
          furnGroup.position.set(fx, baseY, fz);
          group.add(furnGroup);
        }
      }
    }

    // Sloped Mangalore Clay-Tile Roof — frames open-to-sky Mutram courtyard if present!
    if (showRoof && roofStyle === 'sloped_tile' && isFinite(minBX)) {
      const roofBaseY = plinthH + (maxVisibleFloor + 1) * (wallH + slabH);
      const pad = 1.6;
      const rx1 = minBX - pad;
      const rx2 = maxBX + pad;
      const rz1 = minBZ - pad;
      const rz2 = maxBZ + pad;

      if (openMutram) {
        // 4 sloped roof wings surrounding the OPEN courtyard cutout!
        const pitchH = 4.6;
        group.add(createSlopedWing(rx1, rx2, rz1, openMutram.z1, roofBaseY, pitchH, clayTileMat, 'N'));
        group.add(createSlopedWing(rx1, rx2, openMutram.z2, rz2, roofBaseY, pitchH, clayTileMat, 'S'));
        group.add(createSlopedWing(rx1, openMutram.x1, openMutram.z1, openMutram.z2, roofBaseY, pitchH, clayTileMat, 'W'));
        group.add(createSlopedWing(openMutram.x2, rx2, openMutram.z1, openMutram.z2, roofBaseY, pitchH, clayTileMat, 'E'));
      } else {
        const spanW = rx2 - rx1;
        const spanD = rz2 - rz1;
        const cx = (rx1 + rx2) / 2;
        const cz = (rz1 + rz2) / 2;
        const ridgeH = Math.min(8.5, Math.max(4.5, spanW * 0.22));
        const pyramid = new THREE.Mesh(
          new THREE.ConeGeometry(Math.max(spanW, spanD) * 0.72, ridgeH, 4),
          clayTileMat
        );
        pyramid.rotation.y = Math.PI / 4;
        pyramid.scale.set(spanW / Math.max(spanW, spanD), 1, spanD / Math.max(spanW, spanD));
        pyramid.position.set(cx, roofBaseY + ridgeH / 2 - 0.1, cz);
        pyramid.castShadow = true;
        pyramid.receiveShadow = true;
        group.add(pyramid);
      }
    }
  }, [plan, cutawayMode, roofStyle]);

  // Lightweight selection highlight overlay (never rebuilds house geometry or textures on room click!)
  useEffect(() => {
    const hGroup = highlightGroupRef.current;
    if (!hGroup) return;

    while (hGroup.children.length > 0) {
      const child = hGroup.children[0];
      hGroup.remove(child);
      disposeObjectTree(child);
    }

    if (!selectedRoomId) return;
    const maxVisibleFloor = cutawayMode === 'gf_only' ? 0 : (plan.plot.floors || 1) - 1;
    const room = plan.rooms.find((r) => r.id === selectedRoomId);
    if (!room || room.floor > maxVisibleFloor || room.type === 'sump_rwh') return;

    const { width: plotW, depth: plotD, ceilingHeightFt, slabThicknessIn } = plan.plot;
    const wallH = ceilingHeightFt || 10;
    const slabH = (slabThicknessIn || 5) / 12 + 0.13;
    const plinthH = clamp(Number(plan.plot.plinthHeightFt) || 2.5, 1.0, 5.0);
    const baseY = plinthH + room.floor * (wallH + slabH);
    const rx = room.x + room.w / 2 - plotW / 2;
    const rz = room.y + room.d / 2 - plotD / 2;

    const tintMat = new THREE.MeshBasicMaterial({
      color: '#d9522e',
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });
    const floorTint = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(0.5, room.w - 0.15), Math.max(0.5, room.d - 0.15)),
      tintMat
    );
    floorTint.rotation.x = -Math.PI / 2;
    floorTint.position.set(rx, baseY + 0.04, rz);
    hGroup.add(floorTint);

    const highlightMat = new THREE.MeshStandardMaterial({
      color: '#d9522e',
      emissive: new THREE.Color('#b85032'),
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    const addEdge = (bw, bd, px, pz) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.3, bd), highlightMat);
      bar.position.set(px, baseY + 0.16, pz);
      hGroup.add(bar);
    };
    addEdge(room.w + 0.3, 0.3, rx, rz - room.d / 2);
    addEdge(room.w + 0.3, 0.3, rx, rz + room.d / 2);
    addEdge(0.3, room.d + 0.3, rx - room.w / 2, rz);
    addEdge(0.3, room.d + 0.3, rx + room.w / 2, rz);
  }, [selectedRoomId, plan, cutawayMode]);

  const setCameraPreset = (preset) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const maxDim = Math.max(plan.plot.width, plan.plot.depth);
    if (preset === 'iso') {
      const dist = maxDim * 1.48;
      cam.position.set(dist * 0.78, dist * 0.68, dist * 0.96);
      ctrl.target.set(0, plan.plot.floors > 1 ? 8 : 4, 2);
    } else if (preset === 'front') {
      cam.position.set(0, maxDim * 0.4, maxDim * 1.75);
      ctrl.target.set(0, 8, 0);
    } else if (preset === 'top') {
      cam.position.set(0, maxDim * 2.05, 3);
      ctrl.target.set(0, 0, 0);
    } else if (preset === 'back') {
      cam.position.set(-maxDim * 1.15, maxDim * 0.85, -maxDim * 1.3);
      ctrl.target.set(0, 6, 0);
    }
    ctrl.update();
  };

  const handleCapture = () => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const dataUrl = renderer.domElement.toDataURL('image/png');
    onCaptureSnapshot?.(dataUrl);
    setSnapToast(true);
    setTimeout(() => setSnapToast(false), 2200);
  };

  return (
    <section className="pane" aria-label="Live 3D Preview">
      <div className="pane-header">
        <div className="pane-header-left">
          <span className="pane-badge pane-badge-palm">Live 3D</span>
          <span className="pane-title" style={{ whiteSpace: 'nowrap' }}>Massing &amp; Sun</span>
        </div>
        <div className="pane-header-right">
          <select
            id="roof-style-select"
            className="template-select"
            style={{ padding: '3px 7px', fontSize: 11, maxWidth: 145 }}
            value={roofStyle}
            onChange={(e) => onUpdatePlot({ roofStyle: e.target.value })}
            aria-label="Roof style"
          >
            {ROOF_STYLES.map((rs) => (
              <option key={rs.id} value={rs.id}>
                {rs.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Docked top control strip (keeps WebGL model unobstructed!) */}
      <div className="dock-bar-3d">
        <div className="dock-group">
          {[
            { id: 'full', label: 'Full' },
            { id: 'no_roof', label: 'Dollhouse' },
            { id: 'gf_only', label: 'Ground' },
          ].map((m) => (
            <button
              key={m.id}
              id={`cutaway-${m.id}`}
              type="button"
              className={`hud-btn ${cutawayMode === m.id ? 'active' : ''}`}
              onClick={() => {
                onCutawayModeChange(m.id);
                if (m.id === 'full') setCameraPreset('iso');
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="dock-group">
          {[
            { id: 'iso', label: 'Iso' },
            { id: 'front', label: 'Front' },
            { id: 'top', label: 'Top' },
            { id: 'back', label: 'Rear' },
          ].map((c) => (
            <button key={c.id} type="button" className="hud-btn" onClick={() => setCameraPreset(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="canvas-3d-wrap" ref={containerRef}>
        {webglError && (
          <div className="webgl-fallback">
            <strong>3D Preview Unavailable</strong>
            <span>{webglError}</span>
          </div>
        )}
        {snapToast && <div className="snapshot-toast">3D Snapshot saved to Brief</div>}
      </div>

      {/* Docked bottom sun & capture bar (never overlaps car porch!) */}
      <div className="dock-bar-3d dock-bar-bottom">
        <div className="sun-inline">
          <Sun size={14} color="#b88635" />
          <input
            id="sun-hour-slider"
            type="range"
            min="6"
            max="18.5"
            step="0.25"
            value={sunHour}
            onChange={(e) => setSunHour(Number(e.target.value))}
            aria-label="Tamil Nadu sunlight time of day"
          />
          <span className="sun-time">{formatHourLabel(sunHour)}</span>
        </div>

        <button id="capture-snapshot-btn" type="button" className="btn btn-palm btn-sm" onClick={handleCapture}>
          <Camera size={13} />
          Snapshot
        </button>
      </div>
    </section>
  );
}
