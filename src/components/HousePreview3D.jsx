import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Camera, Sun } from 'lucide-react';
import { FLOOR_FINISH_MAP, WALL_FINISH_MAP, FURNITURE_MAP, ROOF_STYLES } from '../data/catalog';
import { clamp } from '../utils/units';

/**
 * Create procedural canvas textures for Indian floor finishes.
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
    // Classic diamond/floral Chettinad motif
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

/**
 * Build a single horizontal wall segment with real door/window openings cut cleanly.
 * Wall lies along local X from [-length/2, +length/2], height [0, wallH], thickness t.
 */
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

  // Sort openings along the wall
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
        h: Math.min(op.height || 7, wallH - 0.5),
        sill: op.kind === 'window' ? clamp(op.sill ?? 3, 0.5, wallH - 1.5) : 0,
      };
    })
    .sort((a, b) => a.start - b.start);

  // Merge non-overlapping cursor
  let cursor = -length / 2;
  for (const iv of intervals) {
    if (iv.start < cursor) continue;
    // Solid wall before opening
    const solidW = iv.start - cursor;
    if (solidW > 0.1) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(solidW, wallH, thickness), wallMat);
      m.position.set(cursor + solidW / 2, wallH / 2, 0);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    }

    const cx = iv.start + iv.w / 2;
    // Sill wall below window
    if (iv.sill > 0.1) {
      const sillMesh = new THREE.Mesh(new THREE.BoxGeometry(iv.w, iv.sill, thickness), wallMat);
      sillMesh.position.set(cx, iv.sill / 2, 0);
      sillMesh.castShadow = true;
      sillMesh.receiveShadow = true;
      group.add(sillMesh);
    }

    // Lintel above opening
    const topY = iv.sill + iv.h;
    const lintelH = wallH - topY;
    if (lintelH > 0.1) {
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(iv.w, lintelH, thickness), wallMat);
      lintel.position.set(cx, topY + lintelH / 2, 0);
      lintel.castShadow = true;
      lintel.receiveShadow = true;
      group.add(lintel);
    }

    // Fill pane / door panel / chajja sunshade
    if (iv.kind === 'window') {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(iv.w - 0.1, iv.h - 0.1, thickness * 0.25), glassMat);
      pane.position.set(cx, iv.sill + iv.h / 2, 0);
      group.add(pane);
      // South Indian sunshade chajja above exterior window
      const chajja = new THREE.Mesh(new THREE.BoxGeometry(iv.w + 0.8, 0.18, 1.3), frameMat);
      chajja.position.set(cx, topY + 0.09, 0.65);
      chajja.castShadow = true;
      group.add(chajja);
    } else if (iv.kind === 'door') {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(iv.w - 0.15, iv.h - 0.1, thickness * 0.42), doorMat);
      panel.position.set(cx, iv.h / 2, 0);
      panel.castShadow = true;
      group.add(panel);
    }

    cursor = iv.end;
  }

  // Remaining solid wall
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
}) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const houseGroupRef = useRef(null);
  const sunLightRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const rendererRef = useRef(null);

  const [cutawayMode, setCutawayMode] = useState('full'); // 'full' | 'no_roof' | 'gf_only'
  const [sunHour, setSunHour] = useState(9.5); // 6.0 .. 18.5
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
    scene.background = new THREE.Color('#eae4d7');
    scene.fog = new THREE.Fog('#eae4d7', 95, 220);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.5,
      400
    );
    camera.position.set(54, 42, 64);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 14;
    controls.maxDistance = 160;
    controls.target.set(0, 6, 0);
    controls.update();
    controlsRef.current = controls;

    // Hemisphere sky + warm ground bounce
    const hemi = new THREE.HemisphereLight('#fffaf0', '#9f947c', 0.85);
    scene.add(hemi);

    // Sun directional light
    const sun = new THREE.DirectionalLight('#fff2d6', 1.65);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 160;
    const sc = 48;
    sun.shadow.camera.left = -sc;
    sun.shadow.camera.right = sc;
    sun.shadow.camera.top = sc;
    sun.shadow.camera.bottom = -sc;
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    sunLightRef.current = sun;

    // Soft opposite fill light
    const fill = new THREE.DirectionalLight('#c9dce8', 0.45);
    fill.position.set(-40, 28, -30);
    scene.add(fill);

    const houseGroup = new THREE.Group();
    scene.add(houseGroup);
    houseGroupRef.current = houseGroup;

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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglError]);

  // Update sun position & sky tint along Tamil Nadu solar arc (~13°N latitude)
  useEffect(() => {
    const sun = sunLightRef.current;
    const scene = sceneRef.current;
    if (!sun || !scene) return;

    const progress = clamp((sunHour - 6) / 12.5, 0, 1); // 0=6AM, 0.5=noon, 1=6:30PM
    const angle = progress * Math.PI; // 0 .. PI
    const radius = 62;
    const x = Math.cos(angle) * radius;
    const y = Math.max(8, Math.sin(angle) * radius * 0.92);
    const z = 14 + Math.sin(angle) * 10;

    sun.position.set(x, y, z);

    // Warm morning/evening light vs bright midday
    const midday = Math.sin(angle);
    sun.intensity = 1.0 + midday * 0.85;
    sun.color.setHSL(0.08 + midday * 0.04, 0.65 - midday * 0.35, 0.86 + midday * 0.1);

    const skyHex = new THREE.Color().setHSL(0.11, 0.25 - midday * 0.08, 0.86 + midday * 0.05);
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

    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.88, metalness: 0.02 });
    const parapetMat = new THREE.MeshStandardMaterial({ color: '#e9e2d4', roughness: 0.9 });
    const coolRoofMat = new THREE.MeshStandardMaterial({ color: '#f6f3eb', roughness: 0.92 });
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
    const highlightMat = new THREE.MeshStandardMaterial({ color: '#b85032', roughness: 0.6 });

    // Large surrounding ground plane
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshStandardMaterial({ color: '#d7d3c5', roughness: 0.98 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    group.add(ground);

    // Plot lawn / courtyard base
    const plotBase = new THREE.Mesh(
      new THREE.BoxGeometry(plotW, 0.25, plotD),
      new THREE.MeshStandardMaterial({ color: '#b7c7ae', roughness: 0.95 })
    );
    plotBase.position.set(0, 0.08, 0);
    plotBase.receiveShadow = true;
    group.add(plotBase);

    // Asphalt Road along +Z (bottom of 2D plan), width reflects roadWidthFt capped visually
    const visRoadD = Math.min(22, Math.max(9, roadWidthFt * 0.4));
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(plotW + 28, 0.16, visRoadD),
      new THREE.MeshStandardMaterial({ color: '#3b403d', roughness: 0.92 })
    );
    road.position.set(0, 0.03, plotD / 2 + visRoadD / 2 + 1.0);
    road.receiveShadow = true;
    group.add(road);

    // 3D North Arrow Cone Marker on corner beside plot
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

    // Low TN Compound Wall around Left/Right/Rear + split Front gate
    const compH = 4.2;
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
    // Front wall segments with gate opening
    addCompWall(plotW * 0.42, 0.5, -plotW * 0.29, plotD / 2 - 0.25);
    addCompWall(plotW * 0.18, 0.5, plotW * 0.41, plotD / 2 - 0.25);

    // Determine visible floors based on cutawayMode
    const maxVisibleFloor = cutawayMode === 'gf_only' ? 0 : floors - 1;
    const showRoof = cutawayMode === 'full';
    const wallCutFactor = cutawayMode === 'no_roof' ? 0.55 : 1;

    // Cache procedural textures per finish inside this rebuild
    const floorMatCache = {};
    const getFloorMat = (finishId, isSelected) => {
      const key = `${finishId}_${isSelected}`;
      if (!floorMatCache[key]) {
        const tex = createFloorTexture(finishId);
        tex.repeat.set(3, 3);
        floorMatCache[key] = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: finishId === 'granite_black' ? 0.45 : 0.78,
          emissive: isSelected ? new THREE.Color('#b85032') : new THREE.Color('#000000'),
          emissiveIntensity: isSelected ? 0.16 : 0,
        });
      }
      return floorMatCache[key];
    };

    // Track bounding box of enclosed structure for pitched roof
    let minBX = Infinity;
    let maxBX = -Infinity;
    let minBZ = Infinity;
    let maxBZ = -Infinity;

    for (let f = 0; f <= maxVisibleFloor; f++) {
      const floorRooms = plan.rooms.filter((r) => r.floor === f);
      const baseY = plinthH + f * (wallH + slabH);
      const currentWallH = f === maxVisibleFloor ? wallH * wallCutFactor : wallH;

      for (const room of floorRooms) {
        const rx = room.x + room.w / 2 - plotW / 2;
        const rz = room.y + room.d / 2 - plotD / 2;
        const isSelected = selectedRoomId === room.id;

        if (!room.openToSky && room.type !== 'sump_rwh' && room.type !== 'porch' && room.type !== 'thinnai') {
          minBX = Math.min(minBX, rx - room.w / 2);
          maxBX = Math.max(maxBX, rx + room.w / 2);
          minBZ = Math.min(minBZ, rz - room.d / 2);
          maxBZ = Math.max(maxBZ, rz + room.d / 2);
        }

        // Plinth foundation under GF + front entry steps for Thinnai
        if (f === 0 && room.type !== 'sump_rwh') {
          const plinth = new THREE.Mesh(
            new THREE.BoxGeometry(room.w, plinthH, room.d),
            new THREE.MeshStandardMaterial({ color: '#c8bfb0', roughness: 0.92 })
          );
          plinth.position.set(rx, plinthH / 2, rz);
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
              stepMesh.position.set(
                rx,
                (sh * (stepCount - s)) / 2,
                rz + room.d / 2 + (s + 0.5) * 0.95
              );
              stepMesh.receiveShadow = true;
              stepMesh.castShadow = true;
              group.add(stepMesh);
            }
          }
        }

        // Sump / RWH pit shown recessed with water sheen
        if (room.type === 'sump_rwh') {
          const water = new THREE.Mesh(
            new THREE.BoxGeometry(room.w - 0.5, 0.25, room.d - 0.5),
            new THREE.MeshStandardMaterial({ color: '#5893ab', roughness: 0.2, metalness: 0.25 })
          );
          water.position.set(rx, 0.3, rz);
          group.add(water);
          const rim = new THREE.Mesh(
            new THREE.BoxGeometry(room.w, 0.45, room.d),
            new THREE.MeshStandardMaterial({ color: '#9fa39b', roughness: 0.9, wireframe: true })
          );
          rim.position.set(rx, 0.35, rz);
          group.add(rim);
          continue;
        }

        // Floor slab for room
        const floorMat = getFloorMat(room.finish || 'vitrified_ivory', isSelected);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(room.w, slabH, room.d), floorMat);
        slab.position.set(rx, baseY - slabH / 2, rz);
        slab.receiveShadow = true;
        group.add(slab);

        // Selection perimeter ring on floor
        if (isSelected) {
          const ring = new THREE.Mesh(new THREE.BoxGeometry(room.w + 0.2, 0.12, room.d + 0.2), highlightMat);
          ring.position.set(rx, baseY + 0.05, rz);
          group.add(ring);
        }

        // Semi-open spaces (Thinnai, Car Porch, Balcony) get pillars & low parapet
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
            const rail = new THREE.Mesh(new THREE.BoxGeometry(room.w, room.type === 'balcony' ? 3 : 1.5, 0.4), parapetMat);
            rail.position.set(rx, baseY + (room.type === 'balcony' ? 1.5 : 0.75), rz + room.d / 2 - 0.2);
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
          // Mutram Courtyard — ornamental planter tree + open sky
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
          // Optional pergola beams above Mutram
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
          // Enclosed room walls with real doors & windows + shared-wall cutouts from touching neighbors
          const openings = room.openings || [];
          const edges = [
            { key: 'N', opp: 'S', len: room.w, px: rx, pz: rz - room.d / 2, rotY: Math.PI },
            { key: 'S', opp: 'N', len: room.w, px: rx, pz: rz + room.d / 2, rotY: 0 },
            { key: 'W', opp: 'E', len: room.d, px: rx - room.w / 2, pz: rz, rotY: -Math.PI / 2 },
            { key: 'E', opp: 'W', len: room.d, px: rx + room.w / 2, pz: rz, rotY: Math.PI / 2 },
          ];
          for (const ed of edges) {
            const ops = [...openings.filter((o) => o.wall === ed.key)];
            // Project door/arch openings from adjacent rooms touching this wall edge
            for (const other of floorRooms) {
              if (other.id === room.id || other.openToSky || other.semiOpen) continue;
              const isHoriz = ed.key === 'N' || ed.key === 'S';
              const touches =
                (ed.key === 'N' && Math.abs(other.y + other.d - room.y) < 0.75) ||
                (ed.key === 'S' && Math.abs(other.y - (room.y + room.d)) < 0.75) ||
                (ed.key === 'W' && Math.abs(other.x + other.w - room.x) < 0.75) ||
                (ed.key === 'E' && Math.abs(other.x - (room.x + room.w)) < 0.75);
              if (!touches) continue;
              for (const op of other.openings || []) {
                if (op.wall !== ed.opp || op.kind === 'window') continue;
                const worldCenter = isHoriz
                  ? other.x + other.w * clamp(op.offset ?? 0.5, 0.1, 0.9)
                  : other.y + other.d * clamp(op.offset ?? 0.5, 0.1, 0.9);
                const myStart = isHoriz ? room.x : room.y;
                if (worldCenter > myStart + 0.4 && worldCenter < myStart + ed.len - 0.4) {
                  const mappedOffset = (worldCenter - myStart) / ed.len;
                  // Skip if we already have an opening right there
                  const dup = ops.some((eo) => Math.abs((eo.offset ?? 0.5) - mappedOffset) * ed.len < 1.8);
                  if (!dup) {
                    ops.push({ ...op, id: `shared_${op.id}`, offset: mappedOffset, wall: ed.key });
                  }
                }
              }
            }

            const wallObj = buildWallWithOpenings({
              length: ed.len,
              wallH: currentWallH,
              thickness: wallT,
              openings: ops,
              wallMat,
              glassMat,
              doorMat,
              frameMat,
            });
            wallObj.position.set(ed.px, baseY, ed.pz);
            wallObj.rotation.y = ed.rotY;
            group.add(wallObj);
          }

          // Flat slab / cool-roof terrace cap
          if (showRoof || f < maxVisibleFloor) {
            const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(room.w + 0.3, slabH, room.d + 0.3), coolRoofMat);
            roofSlab.position.set(rx, baseY + wallH + slabH / 2, rz);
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

        // Staircase steps in 3D + Terrace Headroom (Mumty) & Overhead Water Tank (OHT)
        if (room.type === 'staircase') {
          const steps = 11;
          for (let s = 0; s < steps; s++) {
            const tread = new THREE.Mesh(
              new THREE.BoxGeometry(room.w - 0.8, (wallH / steps) * (s + 1), room.d / steps),
              new THREE.MeshStandardMaterial({ color: '#707472', roughness: 0.6 })
            );
            tread.position.set(
              rx,
              baseY + ((wallH / steps) * (s + 1)) / 2,
              rz + room.d / 2 - (s + 0.5) * (room.d / steps)
            );
            tread.castShadow = true;
            group.add(tread);
          }

          if (showRoof && f === maxVisibleFloor && roofStyle !== 'sloped_tile') {
            const mumtyH = 8.0;
            const mumtyY = baseY + wallH + slabH;
            const mumty = new THREE.Mesh(
              new THREE.BoxGeometry(Math.max(5.5, room.w), mumtyH, Math.max(7.5, room.d * 0.72)),
              wallMat
            );
            mumty.position.set(rx, mumtyY + mumtyH / 2, rz);
            mumty.castShadow = true;
            mumty.receiveShadow = true;
            group.add(mumty);

            const mumtyCap = new THREE.Mesh(
              new THREE.BoxGeometry(Math.max(6.1, room.w + 0.8), 0.45, Math.max(8.1, room.d * 0.72 + 0.8)),
              coolRoofMat
            );
            mumtyCap.position.set(rx, mumtyY + mumtyH + 0.22, rz);
            mumtyCap.castShadow = true;
            group.add(mumtyCap);

            // Overhead water tank (OHT) cylinder on headroom roof
            const oht = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 3.6, 18), tankMat);
            oht.position.set(rx, mumtyY + mumtyH + 2.2, rz);
            oht.castShadow = true;
            group.add(oht);
          }
        }

        // Scale furniture blocks
        for (const fu of room.furniture || []) {
          const fmeta = FURNITURE_MAP[fu.preset] || { h: 2.2, color: '#7c847d' };
          const fx = rx - room.w / 2 + fu.x + fu.w / 2;
          const fz = rz - room.d / 2 + fu.y + fu.d / 2;
          const block = new THREE.Mesh(
            new THREE.BoxGeometry(fu.w, fmeta.h, fu.d),
            new THREE.MeshStandardMaterial({ color: fmeta.color, roughness: 0.72 })
          );
          block.position.set(fx, baseY + fmeta.h / 2, fz);
          block.castShadow = true;
          block.receiveShadow = true;
          group.add(block);
        }
      }
    }

    // Sloped Mangalore Clay-Tile Roof (Chettinad Pitch)
    if (showRoof && roofStyle === 'sloped_tile' && isFinite(minBX)) {
      const spanW = maxBX - minBX + 3.2;
      const spanD = maxBZ - minBZ + 3.2;
      const cx = (minBX + maxBX) / 2;
      const cz = (minBZ + maxBZ) / 2;
      const roofBaseY = plinthH + (maxVisibleFloor + 1) * (wallH + slabH);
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
  }, [plan, cutawayMode, selectedRoomId, roofStyle]);

  const setCameraPreset = (preset) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const maxDim = Math.max(plan.plot.width, plan.plot.depth);
    if (preset === 'iso') {
      cam.position.set(maxDim * 0.95, maxDim * 0.78, maxDim * 1.1);
      ctrl.target.set(0, 6, 0);
    } else if (preset === 'front') {
      cam.position.set(0, maxDim * 0.34, maxDim * 1.35);
      ctrl.target.set(0, 8, 0);
    } else if (preset === 'top') {
      cam.position.set(0, maxDim * 1.5, 4);
      ctrl.target.set(0, 0, 0);
    } else if (preset === 'back') {
      cam.position.set(-maxDim * 0.9, maxDim * 0.65, -maxDim * 1.0);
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

      <div className="canvas-3d-wrap" ref={containerRef}>
        {webglError && (
          <div className="webgl-fallback">
            <strong>3D Preview Unavailable</strong>
            <span>{webglError}</span>
          </div>
        )}

        {snapToast && <div className="snapshot-toast">3D Snapshot saved to Architect Brief</div>}

        <div className="hud-3d-top">
          <div className="hud-3d-group">
            {[
              { id: 'full', label: 'Full + Roof' },
              { id: 'no_roof', label: 'Dollhouse' },
              { id: 'gf_only', label: 'Ground Only' },
            ].map((m) => (
              <button
                key={m.id}
                id={`cutaway-${m.id}`}
                type="button"
                className={`hud-btn ${cutawayMode === m.id ? 'active' : ''}`}
                onClick={() => setCutawayMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="hud-3d-group">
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

        <div className="hud-3d-bottom">
          <div className="sun-control">
            <Sun size={15} color="#b88635" />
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

          <button
            id="capture-snapshot-btn"
            type="button"
            className="btn btn-palm"
            style={{ pointerEvents: 'auto' }}
            onClick={handleCapture}
          >
            <Camera size={14} />
            Capture 3D Snapshot
          </button>
        </div>
      </div>
    </section>
  );
}
