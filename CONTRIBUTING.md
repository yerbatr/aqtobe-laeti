# Contributing

Thanks for checking out this student side project! Feedback, bug reports, historical notes, and translation fixes (Kazakh, Russian, or English) are all welcome.

## Development Workflow

```bash
npm install
npm run dev        # local server at http://localhost:5173
npm run typecheck  # strict TypeScript check
npm run test       # run Vitest suites
npm run build      # verify production bundle
```

## Guidelines

- **Content & accuracy:** All exhibit texts live in `src/data/locationContent.ts` and UI strings in `src/data/translations.ts`. Every key and list length must stay synchronized across `kk`, `ru`, and `en` (checked by `src/__tests__/content.test.ts`). Keep historical wording cautious unless backed by verified archaeological sources.
- **3D style & performance:** Reuse shared materials (`src/models/shared/materials.ts`) and `Builder` helpers (`src/utils/builder.ts`) rather than creating unique per-mesh materials or external textures. Dispose any custom Three.js geometries or materials on unmount.
- **Pull requests:** Please run `npm run typecheck`, `npm run test`, and `npm run build` before opening a PR.
