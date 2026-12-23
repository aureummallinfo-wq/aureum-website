# Module 06 — Building Explorer

Owns building elevation/floor interaction, category highlighting, contextual panels and links to approved units and plans.

## Implementation

- `data.ts` contains the shared building-layer contract and contextual links.
- `residence-sizes.ts` lists every apartment size with its unit numbers and room sizes; `home-plans.ts` holds the floor plan of each size.
- `components/BuildingExplorerExperience.tsx` provides the interactive layer view, mobile tap behavior and contextual panel.
- `/building-explorer` exposes the dedicated route.
- The accessible list fallback presents the same layer information without relying on the visual elevation.
- Floor numbers, unit mix and availability remain pending until the approved building register is supplied.

Acceptance: mobile tap behavior and an accessible HTML/list fallback provide the same information as the visual explorer.
