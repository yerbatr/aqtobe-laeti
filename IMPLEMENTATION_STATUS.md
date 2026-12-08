# Implementation Status

_Last updated: 2026-12-07 (MVP v0.2.0)_

## Completed

- [x] Scaffolded the project: Vite 6 + React 18 + TypeScript (strict) + @react-three/fiber + drei + zustand, with a Vitest test runner
- [x] World scene and camera: full-screen canvas, orbit/zoom/pan, damped smooth focus transitions, reset view, portrait-aware framing
- [x] Terrain and paths: diorama plinth, gently rolling steppe, flat town ground, a street network following the desire lines, a river channel cut into the terrain
- [x] Shared procedural library: material registry, tileable textures (brick, mudbrick, adobe, timber, thatch, stone, clay, textile, ground), walls, enclosures, arches, doors, lattice windows, roofs, posts, awnings, pots, benches, shelves, baskets, firewood, ladders, rugs, chests, tandyr, well
- [x] Bathhouse (hero): two domes with steam vents, brick chimney, arched portal (pishtaq), brick enclosure wall, cutaway bathing room with a hot basin, open pool, benches, storage jars and furnace firewood
- [x] Blacksmith workshop: open front, forge with animated embers and fire, hood and stack, anvil, tool rack, iron stock
- [x] Jewelry workshop: stall window, counter, trays of finished pieces, shelf of metal vessels, textile awning
- [x] Pottery workshop: kiln with fire, wheel, drying shelves, clay heap, khum jars
- [x] Residential house: flat earthen roof, porch with awning, household props
- [x] Enclosed courtyard: wall, timber gate (one leaf ajar), dwelling, shade canopy, tandyr, tree
- [x] Zhaiyq river: animated water, reeds, timber landing, boat, net rack
- [x] Layout traced from the reference diorama (`references/`): walled courtyard compounds in three rows (blacksmith, jewellery and bathhouse along the north; pottery, two household compounds and a market street in the middle; residence and enclosed courtyard in the south), the Zhaiyq along the east edge, and a low boundary wall in the north
- [x] Reference look: chunky hand-moulded clay-block compound walls with timber gates, pale plastered bath domes pierced by light holes, salmon fired brick, warm sandy ground with cracked crust, golden light, and a timber-framed display board
- [x] Settlement life: painted-miniature townspeople (smith, jewellers, potter, market traders, passers-by), a pack donkey, chickens, a market stall with a cloth awning, side houses, lean-tos and canopies, trees, shrubs and dense riverside reeds
- [x] Hotspots and panels: 7 numbered markers, clickable buildings with hover and selection rings, an exhibit panel for each place (KZ/RU names, description, features, materials, "view closer" detail callouts)
- [x] Translations: Kazakh, Russian and English. All text lives in dictionaries, and `<html lang>` follows the selected language
- [x] Guided tour: 7 stops, autoplay with pause, previous/next, a progress bar and dots, keyboard arrows
- [x] Navigator with a live minimap showing the camera position, a labels toggle, a quality selector (low/medium/high), and an About panel with the reconstruction disclaimer
- [x] Resilience: loading screen with progress, WebGL detection and context-loss recovery, error boundary, reduced-motion support, GPU resource disposal
- [x] Responsive layout: on phones the navigator becomes a drawer and the panel a collapsible bottom sheet (under 50% of the height), and the camera lifts the focused building above the sheet
- [x] Accessibility & navigation: keyboard-operable menus, minimap pins and dialogs, `1`–`7` / `0` / `L` / `Esc` shortcuts, `inert` modal isolation, focus outlines, ARIA labels, and `#location` / `#location/detail` URL deep links
- [x] Verification: `npm run typecheck`, `npm run test`, and `npm run build` pass

## Known limitations

- **Not archaeological documentation.** The layout, dimensions, building types and objects are illustrative assumptions guided by concept art. The descriptions are deliberately cautious and contain no citations. A specialist should review them before public release.
- Visual references are generated concept art, not survey drawings.
- Figures are simple static miniatures (no animation), as on a physical museum model.
- Interiors are open-front cutaways. Visitors cannot walk inside, and there is no first-person mode.
- Water and smoke are stylised: there are no reflections or refraction, and the smoke is sprite-based.
- Software-rendered or very old GPUs may need the "low" quality setting. The first load generates the textures and geometry, which takes about 1–2 s on a mid-range laptop.
- The three.js bundle is about 180 kB gzipped, and code splitting beyond the vendor chunks is not done.
- English is included as a third language; the brief only required KZ/RU.

## Next steps

1. Content review with historians and archaeologists, then update `src/data/locationContent.ts` and the proportions in `src/models/*`.
2. Optional glTF export or import pipeline, so artists can replace or refine individual buildings in Blender.
3. Audio: ambient steppe, river and workshop sounds behind a mute toggle.
4. Time-of-day or seasonal lighting presets.
5. Offload procedural texture synthesis to a Web Worker to cut initial main-thread blocking.
6. Automated visual-regression screenshots in CI (Playwright), and a Lighthouse budget for mobile.
