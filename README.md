# Illam Studio — Tamil Nadu Home Architecture & 2D/3D Floor Plan Studio

**Illam Studio** is an offline-capable, browser-saved architectural planning studio built specifically for homeowners planning a house in **Tamil Nadu, India** over a 5-year horizon.

Phase 1 delivers an interactive **2D Floor Plan Studio + Live Synced 3D Preview** with Indian-first metrics (`ft' in"`, `sq.ft`, **Cents**, **Grounds**, and **₹ Lakhs / Crores**), CMDA/DTCP-style setback overlays, Vastu 3×3 directional guidance, South India sun-path & monsoon breeze indicators, and a print-ready **Architect Vision Brief**.

## Features (Phase 1)

- **Indian Metrics First**: Primary units in feet & inches (`12' 6"`), `sq.ft`, **Cents** (`1 cent = 435.6 sq.ft`), **Grounds** (`1 ground = 2,400 sq.ft`), and budgets in **₹ Lakhs / Crores**, with a one-click toggle to metric (`m` / `sq.m`) for statutory CMDA/DTCP drawings.
- **Tamil Nadu Starter Templates**:
  - `30' × 40'` Modern Tropical Duplex (`G+1`)
  - `40' × 60'` *Mutram* Courtyard Home (`G+1`)
  - `35' × 50'` Chettinad-Inspired Single Floor (`G`)
  - Blank Plot (`30' × 40'`) to build from scratch
- **Interactive 2D Floor Plan Studio**: Drag, resize, and snap rooms (`0.5'` / `1'`), add Indian essentials (*Pooja, Wet/Dry Kitchen, Utility, Mutram Courtyard, Thinnai Verandah, Car Porch, Sump/RWH*), doors with swing arcs, windows, and scale furniture.
- **Smart Design Overlays**: CMDA/DTCP setback guide, Vastu 3×3 grid (*Ishanya, Agni, Nairutya, Vayu, Brahmasthan*), and South India solar/monsoon ventilation overlay.
- **Live Synced 3D Preview (Three.js)**: Instant updates from 2D edits, procedural Indian floor material textures (*Athangudi, Vitrified, Granite, Kota, Terracotta, Teak*), real wall openings for doors/windows, dollhouse floor cutaways, roof style switcher (*Flat Cool-Roof Terrace, Sloped Clay-Tile Chettinad, Courtyard Pergola*), **Sun & Shade slider** (`6:00 AM – 6:30 PM` along Tamil Nadu's solar arc), and 3D snapshot capture.
- **Architect Vision Brief**: Print/PDF-ready dossier combining your plot conversions, FSI & cost estimate, 2D floor plans per floor, captured 3D snapshot, room schedule, material selections, and Vastu/climate notes.
- **Zero-Cost Local Persistence**: Automatically saves to your browser (`localStorage`), with Undo/Redo (`Ctrl+Z` / `Ctrl+Y`) and JSON export/import for 5-year version backups.

## Local Development

```bash
npm install
npm run dev
```

To build the production static bundle:

```bash
npm run build
npm run preview
```

## Deploy Free on GitLab Pages

1. Create a new empty repository on [GitLab](https://gitlab.com/projects/new) (e.g., `illam-studio`).
2. Push this local repository to GitLab:

```bash
git remote add origin https://gitlab.com/<your-username>/illam-studio.git
git branch -M main
git push -u origin main
```

3. GitLab CI automatically runs the `pages` job defined in `.gitlab-ci.yml`.
4. Once the pipeline finishes, go to **Deploy → Pages** in your GitLab project to view your live URL (`https://<your-username>.gitlab.io/illam-studio/`).
   *(Note: If your project uses a different default branch name, update `$CI_COMMIT_BRANCH == "main"` in `.gitlab-ci.yml`.)*

## Roadmap

- **Phase 2**: "Build From Scratch" Tamil Nadu Construction Curriculum (Patta/EC/DTCP/CMDA, soil & foundations, OPC/PPC, M-Sand, Fe500D/550D steel, AAC vs. red brick, RWH & sump sizing).
- **Phase 3**: Indian Market Interiors & Material Selector (BWP/BWR plywood, HDHMR, WPC, laminates, hardware, granite vs. quartz, Athangudi tiles).
- **Phase 4**: Personal 5-Year Build Roadmap Tracker & room-level specification builder.
