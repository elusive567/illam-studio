import React, { useRef, useState, useEffect } from 'react';
import {
  Home,
  Columns2,
  Square,
  Box,
  Undo2,
  Redo2,
  Download,
  Upload,
  FileText,
  RotateCcw,
  ChevronDown,
  FolderOpen,
  Sparkles,
  GitCompare,
  HelpCircle,
} from 'lucide-react';
import { TEMPLATES } from '../data/templates';

export default function TopBar({
  section = 'studio',
  title,
  onTitleChange,
  unitSystem,
  onUnitSystemChange,
  viewMode,
  onViewModeChange,
  templateId,
  onSelectTemplate,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onExportJson,
  onExportDxf,
  onImportJson,
  onReset,
  onOpenBrief,
  onOpenWizard,
  onOpenCompare,
  onOpenGuide,
  savedCount = 0,
}) {
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const isStudio = section === 'studio';

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImportJson(reader.result);
    reader.readAsText(file);
    e.target.value = '';
    setMenuOpen(false);
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand-mark">
          <div className="brand-icon" aria-hidden="true">
            <Home size={17} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-title">Illam Studio</div>
            <span className="brand-sub">Tamil Nadu · Home Lab</span>
          </div>
        </div>

        <input
          id="project-title-input"
          className="project-title-input"
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          aria-label="Project title"
          placeholder="Name your home project"
          title={title}
        />

        {isStudio && (
          <select
            id="template-select"
            className="template-select"
            value={templateId}
            onChange={(e) => onSelectTemplate(e.target.value)}
            aria-label="Load starter template"
            title="Switch starter model house"
          >
            {TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {isStudio && (
        <div className="topbar-center">
          <div className="segmented" role="group" aria-label="Unit system">
            <button
              id="unit-indian-btn"
              type="button"
              className={`seg-btn ${unitSystem === 'indian' ? 'active' : ''}`}
              onClick={() => onUnitSystemChange('indian')}
              title="Indian Units: Feet, Inches, Sq.Ft, Cents, Grounds"
            >
              ft&apos; in&quot;
            </button>
            <button
              id="unit-metric-btn"
              type="button"
              className={`seg-btn ${unitSystem === 'metric' ? 'active' : ''}`}
              onClick={() => onUnitSystemChange('metric')}
              title="Metric Units: Meters & Sq.M (for CMDA/DTCP filings)"
            >
              m
            </button>
          </div>

          <div className="segmented" role="group" aria-label="Viewport layout">
            <button
              id="view-split-btn"
              type="button"
              className={`seg-btn ${viewMode === 'split' ? 'active' : ''}`}
              onClick={() => onViewModeChange('split')}
            >
              <Columns2 size={13} />
              Split
            </button>
            <button
              id="view-2d-btn"
              type="button"
              className={`seg-btn ${viewMode === '2d' ? 'active' : ''}`}
              onClick={() => onViewModeChange('2d')}
            >
              <Square size={12} />
              2D
            </button>
            <button
              id="view-3d-btn"
              type="button"
              className={`seg-btn ${viewMode === '3d' ? 'active' : ''}`}
              onClick={() => onViewModeChange('3d')}
            >
              <Box size={13} />
              3D
            </button>
          </div>
        </div>
      )}

      <div className="topbar-right">
        {isStudio && (
          <>
            <button
              id="undo-btn"
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
            >
              <Undo2 size={14} />
            </button>
            <button
              id="redo-btn"
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
            >
              <Redo2 size={14} />
            </button>
          </>
        )}

        <button
          id="open-guide-btn"
          type="button"
          className="btn btn-sm"
          onClick={onOpenGuide}
          title="Quick-Start Guide: How to use Illam Studio"
          aria-label="Quick-Start Guide"
        >
          <HelpCircle size={13} color="#2f664f" />
          <span className="hide-at-1360">Guide</span>
        </button>

        <button id="open-wizard-btn" type="button" className="btn btn-sm" onClick={onOpenWizard} title="60-second Start My Home Wizard">
          <Sparkles size={13} color="#b85032" />
          Wizard
        </button>

        <button id="open-compare-btn" type="button" className="btn btn-sm" onClick={onOpenCompare} title="Save & compare Option A vs Option B">
          <GitCompare size={13} color="#2f664f" />
          Compare{savedCount > 0 ? ` (${savedCount})` : ''}
        </button>

        <div className="dropdown-wrap" ref={menuRef}>
          <button
            id="file-menu-btn"
            type="button"
            className="btn btn-sm"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
          >
            <FolderOpen size={13} />
            File
            <ChevronDown size={11} />
          </button>
          {menuOpen && (
            <div className="dropdown-menu" role="menu">
              <button
                id="export-dxf-btn"
                type="button"
                className="dropdown-item"
                onClick={() => {
                  onExportDxf?.();
                  setMenuOpen(false);
                }}
              >
                <Download size={13} /> Export AutoCAD DXF (.dxf)
              </button>
              <button
                id="export-json-btn"
                type="button"
                className="dropdown-item"
                onClick={() => {
                  onExportJson();
                  setMenuOpen(false);
                }}
              >
                <Download size={13} /> Export Backup JSON
              </button>
              <button
                id="import-json-btn"
                type="button"
                className="dropdown-item"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={13} /> Import Backup JSON
              </button>
              <div className="dropdown-divider" />
              <button
                id="reset-plan-btn"
                type="button"
                className="dropdown-item danger"
                onClick={() => {
                  onReset();
                  setMenuOpen(false);
                }}
              >
                <RotateCcw size={13} /> Reset Current Template
              </button>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        <button id="open-brief-btn" type="button" className="btn btn-primary btn-sm" onClick={onOpenBrief}>
          <FileText size={13} />
          Brief
        </button>
      </div>
    </header>
  );
}
