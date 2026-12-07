# MASTER PROMPT FOR CLAUDE CODE

You are the lead frontend/3D engineer. Build a polished, interactive browser-based virtual world of the medieval Aktobe-Laeti settlement using this repository as the project specification.

## First actions
1. Inspect the existing folder and read `README.md`, `docs/PROJECT_BRIEF.md`, `docs/TECHNICAL_ARCHITECTURE.md`, `docs/MODEL_SPECIFICATIONS.md`, and `references/README.md`.
2. If the folder is empty, scaffold a Vite + React + TypeScript project.
3. Inspect every supplied reference image. Use them as visual guidance, not as textures to stretch over primitive boxes.
4. Before coding, write a concise implementation plan and list any assumptions. Then implement the MVP in working increments.
5. Do not stop after producing a plan. Continue until the site runs and the main interactions work.

## Product requirements
Build a complete responsive website whose main experience is a real-time 3D settlement, not a static landing page or a gallery of screenshots.

### World view
- Full-screen Three.js world rendered with @react-three/fiber.
- Attractive opening/loading screen with project title and “Explore the settlement” button.
- The settlement is visible immediately after entering.
- User can orbit, zoom, and pan using mouse/touch controls.
- Add camera reset and a guided-tour start/stop control.
- Include a minimap or compact location navigator if feasible.
- Show clear selectable markers for all seven points of interest.
- Clicking a building or marker smoothly focuses the camera and opens a polished information panel.
- Add a close/back action to return to the whole-settlement view.
- Add optional labels toggle and quality selector.

### Buildings and terrain
Implement all seven modules described in `docs/MODEL_SPECIFICATIONS.md`.
- Bathhouse must be the visual hero and must include two vented domes, brick chimney, arched entrance, enclosed brick wall, cutaway bathing space, and pool.
- Workshop interiors should be visible using open-front/cutaway geometry.
- Use shared reusable procedural components for walls, bricks, timber, thatch, doors, pottery, stones, and props.
- Avoid a scene made only of plain cubes. Use bevels, irregular silhouettes, layered geometry, roof beams, masonry courses, door frames, and material variation.
- Arrange buildings along believable paths and courtyards. The settlement should feel like one place rather than seven disconnected product cards.
- Add a compact ground plane with terrain variation, pathways, scattered rocks, plants, and the river at the edge.
- Keep all models at a consistent scale.

### Interface and content
- Modern museum-exhibit UI, visually restrained and readable.
- Warm parchment/earth palette that complements the 3D world.
- Russian and Kazakh language switcher. Keep all UI text in translation dictionaries, not scattered through components.
- Each location panel includes:
  - Name in Kazakh and Russian
  - One-paragraph visitor-friendly description
  - 3–5 key features
  - Materials
  - “View details” or camera focus action
- Add a guided tour with 5–7 stops and a progress indicator.
- Provide a short project/about panel that explains this is an illustrative digital reconstruction and that some details are interpretive.

### Engineering quality
- Use TypeScript types for locations and world state.
- Keep components modular and files reasonably small.
- Reuse materials and geometry; instance repeated objects.
- Avoid expensive per-frame React state updates.
- Provide graceful loading and error states.
- Make the layout usable on desktop and mobile; on mobile, UI panels must not obscure all of the 3D view.
- Add keyboard accessibility for menus and controls where practical.
- Add a README with exact install/run/build commands.
- No paid API, no subscription-dependent asset pipeline, no backend requirement for MVP.
- Do not use remote images as the only 3D content.
- Do not claim archaeological certainty or invent historical citations.

## Implementation sequence
Phase 1: scaffold app, full-screen Canvas, lighting, camera controls, responsive shell.
Phase 2: terrain, paths, river, shared materials and reusable geometry.
Phase 3: build bathhouse to a high visual standard and verify selection/camera focus.
Phase 4: build the six remaining modules and arrange the complete settlement.
Phase 5: add hotspots, location panels, translations, guided tour, labels, quality settings.
Phase 6: optimize, test, document, and verify production build.

## Definition of done
- `npm install` completes.
- `npm run dev` starts without runtime errors.
- `npm run build` completes successfully.
- The scene displays all seven modules.
- All seven locations can be selected and focused.
- Location panels open and close correctly.
- Camera reset works.
- Guided tour advances through its stops.
- Russian/Kazakh switch works.
- The site is usable at desktop and mobile widths.
- No paid external service is required to view the world.

## Working style
Make concrete changes in the repository. Run commands and tests. If something fails, diagnose and fix it. Do not merely tell the user what code they should write. Keep a short `IMPLEMENTATION_STATUS.md` updated with completed items, known limitations, and next steps.
