# Technical Architecture

## Recommended stack
- Vite
- React + TypeScript
- Three.js through @react-three/fiber
- @react-three/drei for controls, loaders, labels, environment helpers
- Zustand (or React context) for small global UI/world state
- CSS modules or Tailwind for interface styling
- Optional: i18next for RU/KZ/EN translations
- Vitest for utility tests

Use stable, mutually compatible package versions. Do not add large dependencies without a clear need.

## Suggested project structure
```text
src/
  app/
    App.tsx
    routes.ts
  components/
    ui/
      LoadingScreen.tsx
      MainMenu.tsx
      LocationPanel.tsx
      TourControls.tsx
      LanguageSwitcher.tsx
      SettingsPanel.tsx
    world/
      WorldCanvas.tsx
      CameraRig.tsx
      Lighting.tsx
      Ground.tsx
      PathNetwork.tsx
      Hotspot.tsx
      SelectionOutline.tsx
  models/
    bathhouse/
      Bathhouse.tsx
      BathhouseDetails.tsx
    blacksmith/
      BlacksmithWorkshop.tsx
    jewelry/
      JewelryWorkshop.tsx
    pottery/
      PotteryWorkshop.tsx
    residence/
      ResidentialHouse.tsx
    courtyard/
      EnclosedCourtyard.tsx
    river/
      ZhaiyqRiver.tsx
    shared/
      AdobeWall.tsx
      BrickWall.tsx
      TimberBeam.tsx
      ThatchRoof.tsx
      ClayPot.tsx
      WoodenDoor.tsx
  data/
    locations.ts
    translations.ts
    tourStops.ts
  store/
    worldStore.ts
  styles/
    globals.css
  utils/
    performance.ts
    geometry.ts
public/
  textures/
  models/
  icons/
```

## Scene architecture
- One `Canvas` for the world.
- Use a scene root with terrain, paths, water, vegetation, buildings, props, lighting, and interactive hotspots.
- Store each building's transform and metadata in a data file rather than hardcoding it in UI.
- Use pointer events on building meshes and invisible hit areas; avoid tiny click targets.
- On selection, update shared state and show a UI panel outside the Canvas.
- Use camera focus transitions when a location is selected.
- Add a “Reset camera” action.
- Provide orbit controls by default. First-person navigation is a stretch goal; do not delay the MVP for it.

## Performance targets
- Aim for stable interaction on a typical modern laptop.
- Initial target: 30–60 FPS on a mid-range laptop at sensible resolution.
- Use instanced meshes for repeated bricks, roof poles, stones, pottery, vegetation, and other repeated objects.
- Avoid millions of unique triangles. Start with low-to-medium poly procedural meshes and reuse materials.
- Use texture atlases or shared tileable materials rather than many unique large textures.
- Add quality settings: Low / Medium / High.
- Lazy-load optional close-up assets.
- Respect reduced-motion preference and avoid continuous expensive animation when idle.
- Keep the world functional without external paid APIs or services.

## Asset strategy
MVP should use procedural Three.js geometry and supplied reference images as visual guides. Do not rely on paid model-generation services or assets requiring a subscription.
If a GLB model is later added, load it with `useGLTF`, include its license/source in `ASSET_CREDITS.md`, and provide a procedural fallback.
