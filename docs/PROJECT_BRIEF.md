# Aktobe-Laeti Virtual World — Project Brief

## Product goal
Build an interactive browser-based virtual reconstruction of the medieval Aktobe-Laeti settlement. Visitors should be able to explore a compact 3D world, approach buildings, select hotspots, inspect historical-style interiors and objects, and follow a guided route.

This is a visual/educational reconstruction prototype, not an academically verified archaeological reconstruction. Treat the supplied generated reference boards as art-direction references only. Do not claim that every architectural detail is historically proven. Where exact dimensions or archaeological evidence are unavailable, use clearly documented, adjustable design assumptions.

## Core experience
1. A full-screen 3D settlement scene opens with a short loading state and a clear “Explore” action.
2. The user can orbit, zoom, pan, and optionally switch to first-person walking mode.
3. Seven discoverable locations are represented:
   - Public bathhouse (Монша)
   - Blacksmith workshop (Темір ұстаханасы)
   - Jewelry workshop (Зергер шеберханасы)
   - Pottery workshop (Қыш шеберханасы)
   - Residential house (Тұрғын үй)
   - Enclosed courtyard (Қоршалған аула)
   - Zhaiyq River landscape section (Жайық өзені)
4. Selecting a location opens an information panel with title, short description, key architectural features, materials, and close-up view.
5. A guided tour highlights each location in sequence.
6. UI supports Russian and Kazakh at minimum; English can be added as a third language if time allows.

## Visual direction
- Realistic stylized miniature / museum diorama, not cartoon.
- Warm earth palette: terracotta brick, sand-colored adobe, dark aged timber, straw thatch, muted stone, blue-green water.
- Soft sunlight, ambient occlusion, contact shadows, subtle atmospheric depth.
- Buildings should feel like one coherent settlement and share scale/material rules.
- The bathhouse is the visual anchor and should closely follow the uploaded/generated bathhouse reference: two adjacent domes with roof vents, rectangular brick chimney, arched entrance, enclosed brick perimeter, bathing pool, and partially open/cutaway bathing area.
- Workshops should use open-front or cutaway presentation so the interior props are visible.
- Keep the scene readable and performant. Prefer modular geometry, instancing, baked/reused textures, and LOD.

## Important historical caution
The supplied images are generated concept references, not primary archaeological documentation. Preserve the overall visual language and visible features, but label uncertain reconstructions as illustrative. Do not invent citations, excavation findings, dates, or measurements.
