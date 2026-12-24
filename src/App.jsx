import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Compass, HardHat, Palette, Calculator } from 'lucide-react';
import TopBar from './components/TopBar';
import LeftPalette from './components/LeftPalette';
import FloorPlan2D from './components/FloorPlan2D';
import HousePreview3D from './components/HousePreview3D';
import RightInspector from './components/RightInspector';
import BuildGuide from './components/BuildGuide';
import InteriorsCatalog from './components/InteriorsCatalog';
import BoqEstimator from './components/BoqEstimator';
import StartWizardModal from './components/StartWizardModal';
import SavedPlansModal from './components/SavedPlansModal';
import QuickStartModal from './components/QuickStartModal';
import ArchitectBriefModal from './components/ArchitectBriefModal';
import { getTemplatePlan } from './data/templates';
import { ROOM_TYPE_MAP } from './data/catalog';
import { HOUSE_LAYERS, FIVE_YEAR_ROADMAP } from './data/curriculum';
import { calculateMaterialBoq, calculateWholeHomeInteriors } from './data/boq';
import { downloadPlanDxf } from './utils/dxfExport';
import { attachBathToBedroom } from './utils/attachBath';
import { calculatePlanMetrics, clamp, formatINR, normalizePlan, snapTo, uid } from './utils/units';

const STORAGE_KEY = 'illam_studio_plan_v2';
const CHECKLIST_STORAGE_KEY = 'illam_studio_checklist_v1';
const SAVED_PLANS_KEY = 'illam_studio_saved_plans_v1';
const WELCOME_STORAGE_KEY = 'illam_studio_welcomed_v1';
const MAX_HISTORY = 30;

function loadInitialPlan() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.plot && Array.isArray(parsed?.rooms)) return normalizePlan(parsed);
    }
  } catch {
    // Ignore storage parse failures
  }
  return getTemplatePlan('tn_30x40_duplex');
}

function loadInitialChecklist() {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // Ignore storage parse failures
  }
  return {};
}

function loadSavedPlans() {
  try {
    const raw = localStorage.getItem(SAVED_PLANS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage parse failures
  }
  return [];
}

export default function App() {
  const [section, setSection] = useState('studio'); // 'studio' | 'guide' | 'interiors' | 'boq'
  const [plan, setPlan] = useState(loadInitialPlan);
  const [checkedItems, setCheckedItems] = useState(loadInitialChecklist);
  const [savedPlans, setSavedPlans] = useState(loadSavedPlans);
  const [boqOverrides, setBoqOverrides] = useState({});
  const [templateId, setTemplateId] = useState('tn_30x40_duplex');
  const [activeFloor, setActiveFloor] = useState(0);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [unitSystem, setUnitSystem] = useState('indian'); // 'indian' | 'metric'
  const [viewMode, setViewMode] = useState('split'); // 'split' | '2d' | '3d'
  const [cutawayMode, setCutawayMode] = useState('full'); // 'full' | 'no_roof' | 'gf_only'
  const [autoFocus3D, setAutoFocus3D] = useState(true);
  const [focusSignal, setFocusSignal] = useState(null);
  const [costTier, setCostTier] = useState('standard');
  const [gridSnap, setGridSnap] = useState(0.5);
  const [overlays, setOverlays] = useState({
    gfGhost: true,
    columns: false,
    mep: false,
    vastu: false,
    sunPath: false,
    setbacks: true,
    dimensions: true,
    furniture: true,
  });
  const [briefOpen, setBriefOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [welcomeDismissed, setWelcomeDismissed] = useState(() => {
    try {
      return localStorage.getItem(WELCOME_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [mobilePane, setMobilePane] = useState('2d'); // '2d' | '3d' | 'controls' | 'inspector'
  const [snapshotUrl, setSnapshotUrl] = useState(null);
  const [manualSnapshot, setManualSnapshot] = useState(false);
  const [toast, setToast] = useState(null);

  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const planRef = useRef(plan);
  const capture3DRef = useRef(null);

  const handleDismissWelcome = () => {
    setWelcomeDismissed(true);
    try {
      localStorage.setItem(WELCOME_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleExportDxf = () => {
    downloadPlanDxf(planRef.current);
    showToast('AutoCAD DXF downloaded');
  };

  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    } catch {
      // Ignore quota errors
    }
  }, [plan]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore quota errors
    }
  }, [checkedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(savedPlans));
    } catch {
      // Ignore quota errors
    }
  }, [savedPlans]);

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

  const focusRoomIn3D = useCallback((roomId) => {
    const r = planRef.current.rooms.find((rm) => rm.id === roomId);
    if (!r) return;
    if (r.floor === 0 && planRef.current.plot.floors > 1) {
      setCutawayMode('gf_only');
    } else {
      setCutawayMode('no_roof');
    }
    setFocusSignal({ roomId, ts: Date.now() });
  }, []);

  const handleSelectRoom = useCallback(
    (roomId) => {
      setSelectedRoomId(roomId);
      if (roomId && autoFocus3D) {
        focusRoomIn3D(roomId);
      }
    },
    [autoFocus3D, focusRoomIn3D]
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

  const handleDeleteRoom = useCallback(
    (roomId) => {
      updatePlan((curr) => ({
        ...curr,
        rooms: curr.rooms.filter((r) => r.id !== roomId),
      }));
      setSelectedRoomId((prev) => (prev === roomId ? null : prev));
      showToast('Room removed');
    },
    [updatePlan, showToast]
  );

  const handleAttachBath = useCallback(
    (bedroomId) => {
      const res = attachBathToBedroom(planRef.current, bedroomId);
      if (!res.ok) {
        showToast(res.reason || 'Could not attach bathroom here');
        return;
      }
      updatePlan(() => res.plan);
      setSelectedRoomId(res.bathId);
      showToast(
        res.mode === 'carved'
          ? 'Attached bath carved inside bedroom (0 overlaps)'
          : 'Attached bath added beside bedroom'
      );
    },
    [updatePlan, showToast]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      const el = document.activeElement;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        section === 'studio' &&
        selectedRoomId &&
        !briefOpen &&
        !wizardOpen &&
        !compareOpen &&
        !guideOpen
      ) {
        e.preventDefault();
        handleDeleteRoom(selectedRoomId);
      } else if (e.key === 'Escape') {
        setSelectedRoomId(null);
        setBriefOpen(false);
        setWizardOpen(false);
        setCompareOpen(false);
        setGuideOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleUndo,
    handleRedo,
    handleDeleteRoom,
    section,
    selectedRoomId,
    briefOpen,
    wizardOpen,
    compareOpen,
    guideOpen,
  ]);

  const handleSelectTemplate = (id) => {
    commitHistory();
    const nextPlan = getTemplatePlan(id);
    setTemplateId(id);
    setPlan(nextPlan);
    setActiveFloor(0);
    setSelectedRoomId(null);
    setSnapshotUrl(null);
    setManualSnapshot(false);
    setCutawayMode('full');
    setSection('studio');
    showToast('Loaded template');
  };

  const handleLaunchWizard = ({ plan: newPlan, templateId: tplId, costTier: tier }) => {
    commitHistory();
    setPlan(normalizePlan(newPlan));
    setTemplateId(tplId);
    setCostTier(tier);
    setActiveFloor(0);
    setSelectedRoomId(null);
    setSnapshotUrl(null);
    setManualSnapshot(false);
    setCutawayMode('full');
    setWizardOpen(false);
    setSection('studio');
    showToast('Built your custom plan!');
  };

  const handleSaveCurrentPlan = (name) => {
    const entry = {
      id: uid('saved'),
      name,
      savedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      costTier,
      plan: JSON.parse(JSON.stringify(plan)),
    };
    setSavedPlans((prev) => [entry, ...prev]);
    showToast(`Saved "${name}"`);
  };

  const handleLoadSavedPlan = (entry) => {
    commitHistory();
    setPlan(normalizePlan(JSON.parse(JSON.stringify(entry.plan))));
    setCostTier(entry.costTier || 'standard');
    setActiveFloor(0);
    setSelectedRoomId(null);
    setSnapshotUrl(null);
    setManualSnapshot(false);
    setCutawayMode('full');
    setCompareOpen(false);
    setSection('studio');
    showToast(`Loaded "${entry.name}"`);
  };

  const handleDeleteSavedPlan = (id) => {
    setSavedPlans((prev) => prev.filter((p) => p.id !== id));
    showToast('Deleted saved layout');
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

  const handleRotateFurniture = (roomId, fuId) => {
    updatePlan((curr) => ({
      ...curr,
      rooms: curr.rooms.map((r) => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          furniture: (r.furniture || []).map((f) => {
            if (f.id !== fuId) return f;
            const nw = Math.min(f.d, Math.max(1.5, r.w - 0.3));
            const nd = Math.min(f.w, Math.max(1.5, r.d - 0.3));
            return {
              ...f,
              w: nw,
              d: nd,
              x: clamp(f.x, 0.1, Math.max(0.1, r.w - nw - 0.1)),
              y: clamp(f.y, 0.1, Math.max(0.1, r.d - nd - 0.1)),
            };
          }),
        };
      }),
    }));
    showToast('Rotated furniture 90°');
  };

  const handleToggleOverlay = (key) => {
    setOverlays((curr) => ({ ...curr, [key]: !curr[key] }));
  };

  const handleToggleChecklist = (id) => {
    setCheckedItems((curr) => ({ ...curr, [id]: !curr[id] }));
  };

  const handleToggleSpec = (specId) => {
    updatePlan((curr) => {
      const list = curr.specShortlist || [];
      const exists = list.includes(specId);
      const next = exists ? list.filter((id) => id !== specId) : [...list, specId];
      showToast(exists ? 'Removed from Brief' : 'Pinned to Architect Brief');
      return { ...curr, specShortlist: next };
    });
  };

  const handleApplyFloorFinish = (roomId, finishId) => {
    const target = plan.rooms.find((r) => r.id === roomId);
    if (!target) return;
    handleUpdateRoom(roomId, { finish: finishId });
    setActiveFloor(target.floor);
    setSelectedRoomId(roomId);
    setSection('studio');
    setTimeout(() => focusRoomIn3D(roomId), 120);
    showToast(`Applied flooring to ${target.label}`);
  };

  const handleOpenBrief = () => {
    if (!manualSnapshot && capture3DRef.current) {
      const autoUrl = capture3DRef.current();
      if (autoUrl) setSnapshotUrl(autoUrl);
    }
    setBriefOpen(true);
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
      setPlan(normalizePlan(parsed));
      setActiveFloor(0);
      setSelectedRoomId(null);
      setCutawayMode('full');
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
    setManualSnapshot(false);
    setCutawayMode('full');
    showToast('Reset to starter template');
  };

  const selectedRoom = plan.rooms.find((r) => r.id === selectedRoomId) || null;
  const totalChecks =
    HOUSE_LAYERS.reduce((sum, l) => sum + l.checklist.length, 0) +
    FIVE_YEAR_ROADMAP.reduce((sum, y) => sum + y.milestones.length, 0);
  const doneChecks = Object.entries(checkedItems).filter(
    ([k, v]) => Boolean(v) && !k.startsWith('int_')
  ).length;
  const pinnedCount = (plan.specShortlist || []).length;
  const navMetrics = calculatePlanMetrics(plan, costTier);
  const navBoq = calculateMaterialBoq(plan, navMetrics, boqOverrides);
  const navInteriors = calculateWholeHomeInteriors(plan, navMetrics.cityMeta?.multiplier || 1, {
    excludeFlooring: true,
  });
  const navCombinedTotal = navBoq.grandTotal + navInteriors.total;

  return (
    <div className="studio-shell">
      <TopBar
        section={section}
        title={plan.title}
        onTitleChange={(title) => updatePlan((c) => ({ ...c, title }), { skipHistory: true })}
        unitSystem={unitSystem}
        onUnitSystemChange={setUnitSystem}
        viewMode={viewMode}
        onViewModeChange={(m) => {
          setViewMode(m);
          setSection('studio');
        }}
        templateId={templateId}
        onSelectTemplate={handleSelectTemplate}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onExportJson={handleExportJson}
        onExportDxf={handleExportDxf}
        onImportJson={handleImportJson}
        onReset={handleReset}
        onOpenBrief={handleOpenBrief}
        onOpenWizard={() => setWizardOpen(true)}
        onOpenCompare={() => setCompareOpen(true)}
        onOpenGuide={() => setGuideOpen(true)}
        savedCount={savedPlans.length}
      />

      <nav className="subnav" aria-label="Studio phases">
        <button
          id="nav-studio"
          type="button"
          className={`subnav-tab ${section === 'studio' ? 'active' : ''}`}
          onClick={() => setSection('studio')}
        >
          <Compass size={14} />
          <span>1. 2D / 3D Studio</span>
        </button>
        <button
          id="nav-guide"
          type="button"
          className={`subnav-tab ${section === 'guide' ? 'active' : ''}`}
          onClick={() => setSection('guide')}
        >
          <HardHat size={14} />
          <span>2. Build From Scratch</span>
          <span className="subnav-badge">
            {doneChecks}/{totalChecks}
          </span>
        </button>
        <button
          id="nav-interiors"
          type="button"
          className={`subnav-tab ${section === 'interiors' ? 'active' : ''}`}
          onClick={() => setSection('interiors')}
        >
          <Palette size={14} />
          <span>3. Indian Interiors</span>
          <span className="subnav-badge">{pinnedCount} pinned</span>
        </button>
        <button
          id="nav-boq"
          type="button"
          className={`subnav-tab ${section === 'boq' ? 'active' : ''}`}
          onClick={() => setSection('boq')}
        >
          <Calculator size={14} />
          <span>4. BOQ &amp; Brand Specs</span>
          <span className="subnav-badge" id="nav-boq-badge">{formatINR(navCombinedTotal)}</span>
        </button>
      </nav>

      {!welcomeDismissed && (
        <div className="welcome-banner" id="welcome-banner" role="region" aria-label="Welcome">
          <span>
            <strong>New to Illam Studio?</strong> Start in 60 seconds with the Wizard or open the 5-step Guide.
          </span>
          <div className="welcome-banner-actions">
            <button
              id="welcome-wizard-btn"
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setWizardOpen(true)}
            >
              60s Wizard
            </button>
            <button
              id="welcome-guide-btn"
              type="button"
              className="btn btn-sm"
              onClick={() => setGuideOpen(true)}
            >
              Quick Guide
            </button>
            <button
              id="welcome-dismiss-btn"
              type="button"
              className="btn btn-ghost btn-icon"
              style={{ height: 22, minWidth: 22, padding: 2 }}
              onClick={handleDismissWelcome}
              aria-label="Dismiss welcome banner"
              title="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {section === 'studio' && (
        <>
          <div className="mobile-pane-bar" role="tablist" aria-label="Mobile studio view">
            {[
              { id: '2d', label: '2D Plan' },
              { id: '3d', label: '3D View' },
              { id: 'controls', label: 'Controls' },
              { id: 'inspector', label: 'Inspector' },
            ].map((mp) => (
              <button
                key={mp.id}
                id={`mobile-pane-${mp.id}`}
                type="button"
                role="tab"
                aria-selected={mobilePane === mp.id}
                className={`mobile-pane-btn ${mobilePane === mp.id ? 'active' : ''}`}
                onClick={() => {
                  if (mp.id === '2d' || mp.id === '3d') setViewMode('split');
                  setMobilePane(mp.id);
                }}
              >
                {mp.label}
              </button>
            ))}
          </div>
          <main className={`studio-body mobile-pane-${mobilePane}`}>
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
                onSelectRoom={handleSelectRoom}
                onUpdateRoom={handleUpdateRoom}
                onDeleteRoom={handleDeleteRoom}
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
                  setManualSnapshot(true);
                  showToast('3D snapshot attached to brief');
                }}
                selectedRoomId={selectedRoomId}
                cutawayMode={cutawayMode}
                onCutawayModeChange={setCutawayMode}
                focusSignal={focusSignal}
                captureRef={capture3DRef}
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
            onAttachBath={handleAttachBath}
            onRemoveOpening={handleRemoveOpening}
            onRemoveFurniture={handleRemoveFurniture}
            onRotateFurniture={handleRotateFurniture}
            unitSystem={unitSystem}
            costTier={costTier}
            onCostTierChange={setCostTier}
            autoFocus3D={autoFocus3D}
            onToggleAutoFocus3D={setAutoFocus3D}
            onFocusRoom3D={focusRoomIn3D}
          />
        </main>
        </>
      )}

      {section === 'guide' && (
        <main className="page-scroll">
          <BuildGuide
            checkedItems={checkedItems}
            onToggleCheck={handleToggleChecklist}
            plan={plan}
            costTier={costTier}
          />
        </main>
      )}

      {section === 'interiors' && (
        <main className="page-scroll">
          <InteriorsCatalog
            plan={plan}
            specShortlist={plan.specShortlist || []}
            onToggleSpec={handleToggleSpec}
            onApplyFloorFinish={handleApplyFloorFinish}
            checkedItems={checkedItems}
            onToggleCheck={handleToggleChecklist}
            costTier={costTier}
          />
        </main>
      )}

      {section === 'boq' && (
        <main className="page-scroll">
          <BoqEstimator
            plan={plan}
            costTier={costTier}
            onCostTierChange={setCostTier}
            onUpdatePlot={handleUpdatePlot}
            boqOverrides={boqOverrides}
            onBoqOverrideChange={(id, grade) => setBoqOverrides((prev) => ({ ...prev, [id]: grade }))}
            onResetBoqOverrides={() => setBoqOverrides({})}
            unitSystem={unitSystem}
          />
        </main>
      )}

      {wizardOpen && (
        <StartWizardModal
          onClose={() => setWizardOpen(false)}
          onLaunch={handleLaunchWizard}
        />
      )}

      {guideOpen && (
        <QuickStartModal
          onClose={() => setGuideOpen(false)}
          onJumpSection={(sec) => setSection(sec)}
          onOpenWizard={() => setWizardOpen(true)}
        />
      )}

      {compareOpen && (
        <SavedPlansModal
          currentPlan={plan}
          currentCostTier={costTier}
          savedPlans={savedPlans}
          onSaveCurrent={handleSaveCurrentPlan}
          onLoadSaved={handleLoadSavedPlan}
          onDeleteSaved={handleDeleteSavedPlan}
          unitSystem={unitSystem}
          onClose={() => setCompareOpen(false)}
        />
      )}

      {briefOpen && (
        <ArchitectBriefModal
          plan={plan}
          snapshotUrl={snapshotUrl}
          unitSystem={unitSystem}
          costTier={costTier}
          onClose={() => setBriefOpen(false)}
          onExportJson={handleExportJson}
          onExportDxf={handleExportDxf}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
