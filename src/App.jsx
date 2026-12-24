import React, { useState, useEffect, useCallback, useRef } from 'react';
import TopBar from './components/TopBar';
import LeftPalette from './components/LeftPalette';
import FloorPlan2D from './components/FloorPlan2D';
import HousePreview3D from './components/HousePreview3D';
import RightInspector from './components/RightInspector';
import ArchitectBriefModal from './components/ArchitectBriefModal';
import { getTemplatePlan } from './data/templates';
import { ROOM_TYPE_MAP } from './data/catalog';
import { clamp, snapTo, uid } from './utils/units';

const STORAGE_KEY = 'illam_studio_plan_v1';
const MAX_HISTORY = 30;

function loadInitialPlan() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.plot && Array.isArray(parsed?.rooms)) return parsed;
    }
  } catch {
    // Ignore storage parse failures
  }
  return getTemplatePlan('tn_30x40_duplex');
}

export default function App() {
  const [plan, setPlan] = useState(loadInitialPlan);
  const [templateId, setTemplateId] = useState('tn_30x40_duplex');
  const [activeFloor, setActiveFloor] = useState(0);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [unitSystem, setUnitSystem] = useState('indian'); // 'indian' | 'metric'
  const [viewMode, setViewMode] = useState('split'); // 'split' | '2d' | '3d'
  const [costTier, setCostTier] = useState('standard');
  const [gridSnap, setGridSnap] = useState(0.5);
  const [overlays, setOverlays] = useState({
    vastu: false,
    sunPath: false,
    setbacks: true,
    dimensions: true,
    furniture: true,
  });
  const [briefOpen, setBriefOpen] = useState(false);
  const [snapshotUrl, setSnapshotUrl] = useState(null);
  const [toast, setToast] = useState(null);

  // Undo / Redo stacks
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const planRef = useRef(plan);
  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    } catch {
      // Ignore quota errors
    }
  }, [plan]);

  const commitHistory = useCallback(() => {
    const snap = JSON.parse(JSON.stringify(planRef.current));
    setPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), snap]);
    setFuture([]);
  }, []);

  const updatePlan = useCallback(
    (updater, { skipHistory = false } = {}) => {
      if (!skipHistory) commitHistory();
      setPlan((curr) => (typeof updater === 'function' ? updater(curr) : updater));
    },
    [commitHistory]
  );

  const handleUndo = useCallback(() => {
    setPast((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setFuture((f) => [JSON.parse(JSON.stringify(planRef.current)), ...f.slice(0, MAX_HISTORY - 1)]);
      setPlan(previous);
      return prev.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[0];
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), JSON.parse(JSON.stringify(planRef.current))]);
      setPlan(next);
      return prev.slice(1);
    });
  }, []);

  // Keyboard shortcuts for Undo / Redo / Delete
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Escape') {
        setSelectedRoomId(null);
        setBriefOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const handleSelectTemplate = (id) => {
    commitHistory();
    const nextPlan = getTemplatePlan(id);
    setTemplateId(id);
    setPlan(nextPlan);
    setActiveFloor(0);
    setSelectedRoomId(null);
    setSnapshotUrl(null);
    showToast('Loaded template');
  };

  const handleUpdatePlot = (patch) => {
    updatePlan((curr) => {
      const nextFloors = patch.floors ?? curr.plot.floors;
      if (activeFloor >= nextFloors) setActiveFloor(Math.max(0, nextFloors - 1));
      return {
        ...curr,
        plot: { ...curr.plot, ...patch },
      };
    });
  };

  const handleAddRoom = (typeId) => {
    const meta = ROOM_TYPE_MAP[typeId];
    if (!meta) return;
    const { width, depth, setbacks } = plan.plot;
    const w = Math.min(meta.defaultW, Math.max(4, width - setbacks.left - setbacks.right));
    const d = Math.min(meta.defaultD, Math.max(4, depth - setbacks.rear - setbacks.front));
    const countOnFloor = plan.rooms.filter((r) => r.floor === activeFloor).length;
    const offset = (countOnFloor % 4) * 1.5;
    const x = clamp(snapTo(setbacks.left + offset, 0.5), 0, Math.max(0, width - w));
    const y = clamp(snapTo(setbacks.rear + offset, 0.5), 0, Math.max(0, depth - d));

    const newRoom = {
      id: uid('room'),
      floor: activeFloor,
      type: meta.id,
      label: meta.label,
      x,
      y,
      w,
      d,
      finish: meta.defaultFinish,
      openToSky: Boolean(meta.openToSky),
      semiOpen: Boolean(meta.semiOpen),
      notes: '',
      openings: [],
      furniture: [],
    };
    updatePlan((curr) => ({ ...curr, rooms: [...curr.rooms, newRoom] }));
    setSelectedRoomId(newRoom.id);
    showToast(`Added ${meta.label}`);
  };

  const handleUpdateRoom = useCallback(
    (roomId, patch, opts = {}) => {
      updatePlan(
        (curr) => ({
          ...curr,
          rooms: curr.rooms.map((r) => (r.id === roomId ? { ...r, ...patch } : r)),
        }),
        opts
      );
    },
    [updatePlan]
  );

  const handleDeleteRoom = (roomId) => {
    updatePlan((curr) => ({
      ...curr,
      rooms: curr.rooms.filter((r) => r.id !== roomId),
    }));
    setSelectedRoomId(null);
    showToast('Room removed');
  };

  const handleDuplicateRoom = (roomId) => {
    const src = plan.rooms.find((r) => r.id === roomId);
    if (!src) return;
    const copy = {
      ...JSON.parse(JSON.stringify(src)),
      id: uid('room'),
      label: `${src.label} Copy`,
      x: clamp(src.x + 2, 0, Math.max(0, plan.plot.width - src.w)),
      y: clamp(src.y + 2, 0, Math.max(0, plan.plot.depth - src.d)),
    };
    updatePlan((curr) => ({ ...curr, rooms: [...curr.rooms, copy] }));
    setSelectedRoomId(copy.id);
  };

  const handleAddOpening = (preset, wall) => {
    if (!selectedRoomId) return;
    const op = {
      id: uid('op'),
      kind: preset.kind,
      wall,
      offset: 0.5,
      width: preset.width,
      height: preset.height,
      sill: preset.sill,
    };
    updatePlan((curr) => ({
      ...curr,
      rooms: curr.rooms.map((r) =>
        r.id === selectedRoomId ? { ...r, openings: [...(r.openings || []), op] } : r
      ),
    }));
    showToast(`Added ${preset.label}`);
  };

  const handleRemoveOpening = (roomId, opId) => {
    updatePlan((curr) => ({
      ...curr,
      rooms: curr.rooms.map((r) =>
        r.id === roomId ? { ...r, openings: (r.openings || []).filter((o) => o.id !== opId) } : r
      ),
    }));
  };

  const handleAddFurniture = (preset) => {
    if (!selectedRoomId) return;
    const room = plan.rooms.find((r) => r.id === selectedRoomId);
    if (!room) return;
    const w = Math.min(preset.w, Math.max(2, room.w - 1));
    const d = Math.min(preset.d, Math.max(2, room.d - 1));
    const item = {
      id: uid('furn'),
      preset: preset.id,
      x: Math.max(0.5, (room.w - w) / 2),
      y: Math.max(0.5, (room.d - d) / 2),
      w,
      d,
    };
    updatePlan((curr) => ({
      ...curr,
      rooms: curr.rooms.map((r) =>
        r.id === selectedRoomId ? { ...r, furniture: [...(r.furniture || []), item] } : r
      ),
    }));
    showToast(`Placed ${preset.label}`);
  };

  const handleRemoveFurniture = (roomId, fuId) => {
    updatePlan((curr) => ({
      ...curr,
      rooms: curr.rooms.map((r) =>
        r.id === roomId ? { ...r, furniture: (r.furniture || []).filter((f) => f.id !== fuId) } : r
      ),
    }));
  };

  const handleToggleOverlay = (key) => {
    setOverlays((curr) => ({ ...curr, [key]: !curr[key] }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(plan.title || 'illam-plan').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported');
  };

  const handleImportJson = (rawText) => {
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed?.plot || !Array.isArray(parsed?.rooms)) {
        throw new Error('Invalid plan schema');
      }
      commitHistory();
      setPlan(parsed);
      setActiveFloor(0);
      setSelectedRoomId(null);
      showToast('Backup JSON loaded');
    } catch {
      showToast('Could not read JSON file');
    }
  };

  const handleReset = () => {
    commitHistory();
    setPlan(getTemplatePlan(templateId));
    setActiveFloor(0);
    setSelectedRoomId(null);
    setSnapshotUrl(null);
    showToast('Reset to starter template');
  };

  const selectedRoom = plan.rooms.find((r) => r.id === selectedRoomId) || null;

  return (
    <div className="studio-shell">
      <TopBar
        title={plan.title}
        onTitleChange={(title) => updatePlan((c) => ({ ...c, title }), { skipHistory: true })}
        unitSystem={unitSystem}
        onUnitSystemChange={setUnitSystem}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        templateId={templateId}
        onSelectTemplate={handleSelectTemplate}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onReset={handleReset}
        onOpenBrief={() => setBriefOpen(true)}
      />

      <main className="studio-body">
        <LeftPalette
          plan={plan}
          activeFloor={activeFloor}
          onActiveFloorChange={(f) => {
            setActiveFloor(f);
            setSelectedRoomId(null);
          }}
          onUpdatePlot={handleUpdatePlot}
          onAddRoom={handleAddRoom}
          selectedRoom={selectedRoom}
          onAddOpening={handleAddOpening}
          onAddFurniture={handleAddFurniture}
          overlays={overlays}
          onToggleOverlay={handleToggleOverlay}
          gridSnap={gridSnap}
          onGridSnapChange={setGridSnap}
          unitSystem={unitSystem}
        />

        <div className={`viewport-area mode-${viewMode}`}>
          {viewMode !== '3d' && (
            <FloorPlan2D
              plan={plan}
              activeFloor={activeFloor}
              onActiveFloorChange={(f) => {
                setActiveFloor(f);
                setSelectedRoomId(null);
              }}
              selectedRoomId={selectedRoomId}
              onSelectRoom={setSelectedRoomId}
              onUpdateRoom={handleUpdateRoom}
              onCommitHistory={commitHistory}
              overlays={overlays}
              gridSnap={gridSnap}
              unitSystem={unitSystem}
            />
          )}
          {viewMode !== '2d' && (
            <HousePreview3D
              plan={plan}
              onUpdatePlot={handleUpdatePlot}
              onCaptureSnapshot={(url) => {
                setSnapshotUrl(url);
                showToast('3D snapshot attached to brief');
              }}
              selectedRoomId={selectedRoomId}
            />
          )}
        </div>

        <RightInspector
          plan={plan}
          selectedRoom={selectedRoom}
          onClearSelection={() => setSelectedRoomId(null)}
          onUpdateRoom={handleUpdateRoom}
          onDeleteRoom={handleDeleteRoom}
          onDuplicateRoom={handleDuplicateRoom}
          onRemoveOpening={handleRemoveOpening}
          onRemoveFurniture={handleRemoveFurniture}
          unitSystem={unitSystem}
          costTier={costTier}
          onCostTierChange={setCostTier}
        />
      </main>

      {briefOpen && (
        <ArchitectBriefModal
          plan={plan}
          snapshotUrl={snapshotUrl}
          unitSystem={unitSystem}
          costTier={costTier}
          onClose={() => setBriefOpen(false)}
          onExportJson={handleExportJson}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
