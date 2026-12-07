# Aktobe-Laeti — virtual world (Ақтөбе-Лаэти / Актобе-Лаэти)

An interactive 3D model of the medieval Aktobe-Laeti settlement that runs in the browser. Visitors explore a small diorama of the town: a domed bathhouse, three craft workshops, a house, an enclosed courtyard and the bank of the Zhaiyq (Ural) river. Each place has an exhibit panel in Kazakh, Russian or English.

> **Illustrative reconstruction.** The buildings, their sizes and the objects inside them are interpretive. They are based on generated concept art in `references/` and general regional building traditions, not on excavation plans. The site says this in its About panel. Check the content with a museum or academic advisor before treating any detail as fact.

Everything is procedural: the geometry, textures and environment lighting are generated in code at load time. No image, model or HDR file is downloaded, and no backend, API key or paid service is needed.

## Requirements

- Node.js 20 or newer (tested with Node 22) and npm
- A browser with WebGL 2 (current Chrome, Edge, Firefox or Safari, on desktop or mobile)

## Commands

Run these in the project folder.

Install dependencies:

```bash
npm install
```

Start the development server (prints a local URL, usually http://localhost:5173):

```bash
npm run dev
```

Type-check and build the production bundle into `dist/`:

```bash
npm run build
```

Serve the built bundle locally (http://localhost:4173):

```bash
npm run preview
```

Run the unit tests:

```bash
npm run test
```

The build uses relative asset paths (`base: './'`), so `dist/` can be hosted from any static host or subfolder, such as GitHub Pages, Netlify or a museum intranet server.

## Deployment

The site is static: `npm run build` writes everything to `dist/`, with relative asset paths (`base: './'`). Any static host works without a server or API keys.

### GitHub Pages (set up in this repository)

`.github/workflows/deploy.yml` builds, tests and publishes `dist/` to GitHub Pages. It runs only when started by hand from the Actions tab (**Deploy to GitHub Pages → Run workflow**), so nothing is published until you choose to.

One-time setup:

1. On GitHub, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.

Then run the workflow. The site is published at `https://<owner>.github.io/<repository>/`. For this repository that is https://yerbatr.github.io/aqtobe-laeti/.

`.github/workflows/ci.yml` runs the unit tests and the production build on every pull request.

### Other static hosts

Build:

```bash
npm ci
```

```bash
npm run build
```

Then upload the contents of `dist/`. For Netlify, Vercel or Cloudflare Pages, set the build command to `npm run build` and the output directory to `dist`.

### Before a public release

- Have a specialist review the exhibit texts in `src/data/locationContent.ts` (see `IMPLEMENTATION_STATUS.md`).
- Check the site on the devices visitors will use. On weak GPUs, the **Low** quality setting turns off shadows and animation.

## Using the world

| Action | Mouse / keyboard | Touch |
| --- | --- | --- |
| Orbit | Left-drag | One-finger drag |
| Zoom | Mouse wheel | Pinch |
| Pan | Right-drag (or Shift + drag) | Two-finger drag |
| Select a place | Click a building, its numbered marker, or a navigator entry | Tap |
| Focus a detail | "Take a closer look" button or a detail chip in the panel | Tap |
| Back to overview | ✕ / "Back to the settlement" / "Overview" / `Esc` | Tap |
| Guided tour | "Start guided tour"; `←` / `→` move between stops | Tour buttons |

Other controls:

- The top bar has the language switch (ҚАЗ / РУС / ENG), Settings (quality: low / medium / high; marker labels) and About.
- On desktop the navigator with the town plan is on the left. On phones it opens from the list button.
- Preferences (language, quality, labels) are saved in `localStorage`.

## Project structure

```
src/
  app/            App shell, keyboard handling, i18n hooks
  components/
    ui/           Loading screen, top bar, navigator + minimap, location panel,
                  tour controls, settings, about dialog, error boundary
    world/        Canvas, lighting, camera rig, terrain, paths, vegetation,
                  smoke, markers/callouts, selection wrapper, scene assembly
  data/           Locations + camera views, exhibit texts (kk/ru/en),
                  UI dictionary, tour stops, town layout (paths, fillers)
  models/
    shared/       Material registry, reusable parts (walls, arches, doors,
                  roofs, posts), props (pots, benches, shelves…), fire, cutaways
    bathhouse/ blacksmith/ jewelry/ pottery/ residence/ courtyard/ river/ filler/
  store/          Zustand world state (selection, tour, camera requests, prefs)
  utils/          Geometry builder (merge-by-material), procedural textures,
                  terrain function, deterministic scatter, quality profiles
  __tests__/      Vitest unit tests (content completeness, layout, terrain, scatter)
docs/             Project brief, architecture, model specifications
references/       Concept-art reference boards (not used as textures)
```

### How it is built

- **Geometry.** Each building is built from shared parts with a small `Builder` that merges all primitives of one material into one mesh. A whole workshop takes about 10–15 draw calls. Bricks, adobe courses, timber grain and thatch come from tileable procedural canvas textures (colour plus bump), projected in metres so the scale is the same everywhere.
- **Layout.** Compound rectangles, gates, streets and the market stall live in `src/data/layout.ts`; the shared block-wall builder is `src/models/shared/compound.ts` and the miniature figures are in `src/models/shared/figures.ts`. Each module is authored around its own origin and placed inside its compound with an offset (`inner` in `src/data/locations.ts`).
- **Instancing.** Shrubs, grass tufts, reeds, rocks, trees and garden crops use `InstancedMesh`. Placement is deterministic and avoids buildings, paths and the river.
- **Camera.** Drei `OrbitControls` with damping. Focus moves are interpolated in `useFrame` through refs, so animation causes no React re-renders. Dragging cancels a transition.
- **Cutaways.** Workshop roofs hide while a workshop is selected so the interior is visible. The bathhouse bathing room is permanently open at the front.
- **Quality profiles.** Each profile sets pixel ratio, shadows, vegetation density, animation and fire lights. On "low" the scene renders on demand.

### Adding or editing content

- Exhibit texts are in `src/data/locationContent.ts`, interface strings in `src/data/translations.ts`. Every language must have the same keys and list lengths, and the tests check this.
- Compound positions, marker heights and camera views are in `src/data/locations.ts` and `src/data/layout.ts`. The tour order is in `src/data/tourStops.ts`.

See `IMPLEMENTATION_STATUS.md` for what is done, known limitations and next steps.
