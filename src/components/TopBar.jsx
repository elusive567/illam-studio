import React, { useRef } from 'react';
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
} from 'lucide-react';
import { TEMPLATES } from '../data/templates';

export default function TopBar({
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
  onImportJson,
  onReset,
  onOpenBrief,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onImportJson(reader.result);
    };
    reader.readAsText(file);
    e.target.value = '';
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
            <span className="brand-sub">Tamil Nadu · 2D/3D</span>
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
        />

        <select
          id="template-select"
          className="template-select"
          value={templateId}
          onChange={(e) => onSelectTemplate(e.target.value)}
          aria-label="Load starter template"
        >
          {TEMPLATES.map((tpl) => (
            <option key={tpl.id} value={tpl.id}>
              {tpl.name}
            </option>
          ))}
        </select>
      </div>

      <div className="topbar-center">
        <div className="segmented" role="group" aria-label="Unit system">
          <button
            id="unit-indian-btn"
            type="button"
            className={`seg-btn ${unitSystem === 'indian' ? 'active' : ''}`}
            onClick={() => onUnitSystemChange('indian')}
            title="Indian Units: Feet, Inches, Sq.Ft, Cents, Grounds"
          >
            ft&apos; in&quot; · Cents
          </button>
          <button
            id="unit-metric-btn"
            type="button"
            className={`seg-btn ${unitSystem === 'metric' ? 'active' : ''}`}
            onClick={() => onUnitSystemChange('metric')}
            title="Metric Units: Meters & Sq.M (for CMDA/DTCP filings)"
          >
            m · sq.m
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
            2D Plan
          </button>
          <button
            id="view-3d-btn"
            type="button"
            className={`seg-btn ${viewMode === '3d' ? 'active' : ''}`}
            onClick={() => onViewModeChange('3d')}
          >
            <Box size={13} />
            3D View
          </button>
        </div>
      </div>

      <div className="topbar-right">
        <button
          id="undo-btn"
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
        >
          <Undo2 size={15} />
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
          <Redo2 size={15} />
        </button>

        <button
          id="export-json-btn"
          type="button"
          className="btn btn-icon"
          onClick={onExportJson}
          title="Export backup JSON"
          aria-label="Export JSON"
        >
          <Download size={14} />
        </button>
        <button
          id="import-json-btn"
          type="button"
          className="btn btn-icon"
          onClick={() => fileInputRef.current?.click()}
          title="Import backup JSON"
          aria-label="Import JSON"
        >
          <Upload size={14} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <button
          id="reset-plan-btn"
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={onReset}
          title="Reset current template"
          aria-label="Reset plan"
        >
          <RotateCcw size={14} />
        </button>

        <button id="open-brief-btn" type="button" className="btn btn-primary" onClick={onOpenBrief}>
          <FileText size={14} />
          Architect Brief
        </button>
      </div>
    </header>
  );
}
