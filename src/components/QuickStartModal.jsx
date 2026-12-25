import React from 'react';
import {
  X,
  Sparkles,
  Compass,
  HardHat,
  Palette,
  Calculator,
  ArrowRight,
  BookmarkCheck,
} from 'lucide-react';

const STEPS = [
  {
    num: 1,
    icon: Sparkles,
    title: 'Start in 60 Seconds with the Wizard',
    desc: 'Pick your Tamil Nadu city (Chennai, Coimbatore, Madurai, Trichy, Salem, Erode, Tirunelveli, Kanyakumari), plot size & road facing, one of 6 starter templates (20×30 Compact, 30×40 Duplex, 30×50 Row/Split, 35×50 Chettinad Courtyard, 40×60 Villa, or 30×40 G+2), and budget package. Your 2D plan, 3D model, and Indian units (ft\' in", sq.ft, Cents, Grounds, ₹) load instantly.',
    actionId: 'guide-open-wizard',
    actionLabel: 'Launch Wizard',
    actionType: 'wizard',
  },
  {
    num: 2,
    icon: Compass,
    title: 'Customize Rooms & Preview in 1. 2D / 3D Studio',
    desc: 'Drag or resize rooms in 2D, add doors/windows/furniture, and inspect live 3D Full, Dollhouse, or Ground cutaways with the Tamil Nadu sun slider. Click any room to switch between Modern, Chettinad, Minimal (and Photo on Living), adjust live interior estimates, and check Vastu & TNCDBR 2019 feedback.',
    actionId: 'guide-go-studio',
    actionLabel: 'Open Studio',
    section: 'studio',
  },
  {
    num: 3,
    icon: HardHat,
    title: 'Learn Soil → Terrace in 2. Build From Scratch',
    desc: 'Click any layer of the 7-stage house cross-section to learn what gets built, Indian IS codes, masonry comparisons, and site checks before paying contractors. Track progress in the 47-point Build & 5-Year Roadmap checklist.',
    actionId: 'guide-go-guide',
    actionLabel: 'Open Build Guide',
    section: 'guide',
  },
  {
    num: 4,
    icon: Palette,
    title: 'Pick Materials & Buyer Checklist in 3. Indian Interiors',
    desc: 'View your live Whole-Home Interior Estimate summed across every room. Filter or search 58 TN building & interior materials, Pin favorites to your Architect Brief, Apply flooring directly in 3D, and work through the 50-point Home Buyer\'s Checklist.',
    actionId: 'guide-go-interiors',
    actionLabel: 'Open Interiors',
    section: 'interiors',
  },
  {
    num: 5,
    icon: Calculator,
    title: 'Check BOQ, Coatings, Compare & Export Brief',
    desc: 'In Tab 4, review itemized Cement, Steel, Bricks, Sand, Paint, Terrace Waterproofing, and Labour scaled to your TN city. Plan annual wash & recoat cycles, check 5-stage contractor cashflow, Home Loan EMI, and the 10-category Brand Matrix. Use Compare for Option A vs B and Brief to print/save your PDF dossier.',
    actionId: 'guide-go-boq',
    actionLabel: 'Open BOQ',
    section: 'boq',
  },
];

export default function QuickStartModal({ onClose, onJumpSection, onOpenWizard }) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick-Start Guide"
      id="quick-start-modal"
    >
      <div className="guide-modal">
        <div className="brief-toolbar">
          <div>
            <h2 style={{ margin: 0 }}>Quick-Start Guide — How to Use Illam Studio</h2>
            <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              5 simple steps to plan your Tamil Nadu home from scratch to handover
            </span>
          </div>
          <button
            id="close-guide-btn"
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close quick-start guide"
          >
            <X size={16} />
          </button>
        </div>

        <div className="guide-modal-body">
          <div className="guide-step-list">
            {STEPS.map((st) => {
              const Icon = st.icon;
              return (
                <div className="guide-step-card" key={st.num}>
                  <div className="guide-step-num" aria-hidden="true">
                    {st.num}
                  </div>
                  <div className="guide-step-content">
                    <div className="guide-step-title">
                      <Icon size={14} color="#b85032" />
                      <span>{st.title}</span>
                    </div>
                    <p>{st.desc}</p>
                  </div>
                  <button
                    id={st.actionId}
                    type="button"
                    className="btn btn-sm guide-step-btn"
                    onClick={() => {
                      onClose();
                      if (st.actionType === 'wizard') {
                        onOpenWizard?.();
                      } else if (st.section) {
                        onJumpSection?.(st.section);
                      }
                    }}
                  >
                    {st.actionLabel} <ArrowRight size={12} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="guide-modal-footer">
            <BookmarkCheck size={15} color="#2f664f" style={{ flexShrink: 0 }} />
            <span>
              <strong>Auto-saved locally:</strong> Your floor plan, checklists, pinned materials,
              and saved Option A/B layouts persist automatically in your browser. Use{' '}
              <strong>File ▾ → Export Backup JSON</strong> anytime to keep a backup copy.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
