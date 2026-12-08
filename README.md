<div align="center">

<img src="docs/banner.svg" alt="Aktobe-Laeti — Interactive 3D Medieval Settlement Diorama" width="100%" />

<br />

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Cloudflare%20Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://aqtobe-laeti.erbatyrnursultan.workers.dev/)
[![CI](https://github.com/yerbatr/aqtobe-laeti/actions/workflows/ci.yml/badge.svg)](https://github.com/yerbatr/aqtobe-laeti/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-149ECA?style=flat-square&logo=react&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.172-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-a44a2f?style=flat-square)](LICENSE)

**An interactive 3D browser diorama of the medieval Aktobe-Laeti settlement (Ақтөбе-Лаэти / Актобе-Лаэти) on the Zhaiyq (Ural) river — built completely procedurally in code with zero external assets.**

**[Explore Live Demo ↗](https://aqtobe-laeti.erbatyrnursultan.workers.dev/)** · [About](#about-the-project) · [Locations](#the-seven-locations) · [How It Works](#how-it-works) · [Run Locally](#getting-started) · [Controls](#controls--shortcuts) · [Historical Note](#historical-note)

</div>

---

## About the Project

This is an independent student side project built outside coursework to explore two things together: **procedural 3D graphics in the browser** and **digital cultural heritage**.

Visitors can orbit a museum-style miniature diorama of medieval **Aktobe-Laeti** (13th–15th centuries), inspect seven distinct locations with cutaway roofs and detail callouts, follow a narrated guided tour, track their camera on a live top-down town plan, and switch seamlessly between **Kazakh (`ҚАЗ`)**, **Russian (`РУС`)**, and **English (`ENG`)**.

Everything in the 3D scene—bricks, mudbrick courses, hand-moulded compound walls, timber grain, thatch bundles, pottery lathes, miniature figures, vegetation, water ripples, and studio lightformers—is synthesized procedurally at load time. There are no downloaded `.glb` models, external textures, HDR files, backend servers, or paid APIs.

> [!NOTE]
> **Illustrative reconstruction.** Building proportions, layouts, and interior objects are artistic interpretations guided by concept art (`references/`) and regional building traditions, not measured excavation plans. See the [Historical Note](#historical-note) below.

---

## Key Highlights

- **Procedural Geometry & Draw-Call Batching** — A custom `Builder` (`src/utils/builder.ts`) projects metre-scale UVs and merges primitives by material key, keeping an entire workshop around 10–15 draw calls.
- **On-the-Fly Canvas Textures** — Periodic fBm and integer-hash painters (`src/utils/textures.ts`) generate seamless colour and bump maps for fired brick, clay plaster, timber, thatch, woven textiles, cracked steppe earth, and river ripples.
- **Cutaways & Detail Inspection** — Workshop roofs smoothly lift away when selected to reveal interior forges, wheels, kilns, and display shelves, with clickable callouts that frame specific features.
- **Performance Profiles (`Low` / `Medium` / `High`)** — Scales DPR, shadow maps, instanced vegetation density (`InstancedMesh`), point lights, smoke/steam sprites, and tilt-shift blur; `Low` switches the canvas to `frameloop="demand"`.
- **Zero-Re-Render Camera & Minimap** — Orbit transitions and live SVG minimap telemetry run through refs in `useFrame` so smooth camera flights never trigger React re-renders.
- **Accessible & Mobile-Ready** — Keyboard navigation (`1`–`7`, `0`/`Home`, `L`, `←`/`→`, `Esc`), `inert` modal isolation, `#location/detail` URL deep links, and a collapsible bottom sheet on mobile screens that lifts the 3D focus point above the UI.

---

## The Seven Locations

| # | Kazakh | Russian | English | Key Highlights | Deep Link |
| :---: | --- | --- | --- | --- | --- |
| **1** | Монша | Баня | **Bathhouse** *(Hero)* | Twin pierced domes with steam vents, tall chimney, pishtaq portal, cutaway bathing hall, open pool | `#bathhouse` |
| **2** | Темір ұстаханасы | Кузнечная мастерская | **Blacksmith Workshop** | Stone-and-clay forge with animated embers, leather bellows, anvil on stump, tool rack | `#blacksmith` |
| **3** | Зергер шеберханасы | Ювелирная мастерская | **Jewellery Workshop** | Open stall window, shaded cloth awning with pendants, display trays of rings and vessels | `#jewelry` |
| **4** | Қыш шеберханасы | Гончарная мастерская | **Pottery Workshop** | Beehive clay kiln, potter's wheel, drying shelves, rows of jars and *khum* vessels | `#pottery` |
| **5** | Тұрғын үй | Жилой дом | **Dwelling House** | Thick mud-brick walls, flat roof with parapet and beam ends, shaded porch, roof ladder | `#residence` |
| **6** | Қоршалған аула | Огороженный двор | **Enclosed Courtyard** | Hand-moulded clay-block perimeter wall, double timber gate, canopy, *tandyr* oven, tree | `#courtyard` |
| **7** | Жайық өзені | Река Жайык (Урал) | **Zhaiyq River** | Animated normal-mapped water channel, reed beds, timber landing, moored dugout boat | `#river` |

---

## How It Works

```mermaid
flowchart LR
  Data["Data & i18n (locations, layout, kk/ru/en)"] --> Store["Zustand World Store + Hash Deep Links"]
  Textures["Procedural Canvas Textures (fBm & Bump)"] --> Materials["Shared Material Registry"]
  Parts["Shared Parts, Props & Figures"] --> Builder["Builder (Metre UVs + Merge by Material)"]
  Materials --> Scene["R3F WorldCanvas, Lighting & Instanced Scatter"]
  Builder --> Scene
  Store --> Scene
  Store --> UI["Museum Exhibit UI (Panel, Minimap, Guided Tour)"]
```

<details>
<summary><strong>Project Structure</strong> (click to expand)</summary>

```text
src/
  app/            App shell, keyboard shortcuts, i18n hooks
  components/
    ui/           Loading screen, top bar, navigator + minimap, location panel,
                  tour controls, settings, about dialog, error boundary
    world/        Canvas + context-loss guard, lighting, camera rig, terrain,
                  paths, instanced vegetation, smoke/steam, hotspots, selection
  data/           Locations + camera views, exhibit texts (kk/ru/en),
                  UI dictionary, guided tour stops, compound & street layout
  models/
    shared/       Material registry, reusable parts (walls, arches, doors, roofs),
                  props (pots, benches, shelves, tandyr, well), figures, cutaways
    bathhouse/ blacksmith/ jewelry/ pottery/ residence/ courtyard/ river/ filler/
  store/          Zustand world state + localStorage preferences + URL hash sync
  utils/          Geometry Builder, procedural textures, terrain heightfield,
                  deterministic scatter, ray picking, quality profiles
  __tests__/      Vitest suites (content parity, layout bounds, picking, store)
docs/             Banner, brief, architecture, model specs, status notes
references/       Concept-art boards used for visual direction (not textures)
tools/            Reference-likeness colour & layout homography scripts
```

</details>

---

## Getting Started

**Requirements:** Node.js `>= 20` (tested on Node 22) and a browser with WebGL 2.

```bash
# 1. Clone the repository
git clone https://github.com/yerbatr/aqtobe-laeti.git
cd aqtobe-laeti

# 2. Install dependencies
npm install

# 3. Start the local development server (http://localhost:5173)
npm run dev
```

### Useful Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with hot reload |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc -b`) |
| `npm run test` | Run Vitest unit tests (`src/__tests__/`) |
| `npm run build` | Type-check and build production bundle into `dist/` |
| `npm run preview` | Preview the production `dist/` bundle locally |

Because [vite.config.ts](vite.config.ts) uses `base: './'`, the built `dist/` folder can be hosted directly on any static host or subpath (such as the [Cloudflare Workers deployment](https://aqtobe-laeti.erbatyrnursultan.workers.dev/), Cloudflare Pages, GitHub Pages, or Netlify) without server-side configuration.

---

## Controls & Shortcuts

| Action | Desktop | Touch |
| --- | --- | --- |
| Orbit / Zoom / Pan | Left-drag · Scroll · Right-drag | One-finger · Pinch · Two-finger |
| Jump to location 1–7 | Click building / marker / minimap, or keys `1`–`7` | Tap marker or location drawer |
| Inspect a detail | Click detail chip or callout pin | Tap detail chip or callout pin |
| Toggle marker labels | `L` or Settings / Dock button | Dock button |
| Step guided tour | `←` / `→` arrows | Tour controls |
| Return to overview | `Esc`, `0`, `Home`, or **Overview** button | Tap **Back** / **Overview** |

---

## Historical Note

This diorama is an educational visual reconstruction prototype, not an academic archaeological survey. Specific dimensions, building arrangements, and everyday objects are interpretive assumptions informed by regional medieval architecture and the concept boards in `references/`. Exhibit descriptions avoid invented citations or unverified measurements and are meant to be reviewed with historians or museum specialists before any public museum deployment.

---

## Documentation & Contributing

- [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md) · [Model Specifications](docs/MODEL_SPECIFICATIONS.md) · [Implementation Status](IMPLEMENTATION_STATUS.md)
- Reference likeness measurement tools: [tools/reference-likeness/](tools/reference-likeness/README.md)
- Feedback, bug reports, and historical or translation suggestions are warmly welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Released under the [MIT License](LICENSE).
