# Nav + Hero Redesign — MindShield Frontend

**Date:** 2026-05-08  
**Status:** Approved  
**Scope:** `src/App.jsx`, `src/styles.css`

---

## Problem

- All 5 nav items (Dashboard, Cadastros, Check-ins, Analytics, NR-1) rendered as flat tab pills below the hero — not scalable, not menu-like.
- Cadastros tab shows raw `<JsonView>` JSON dumps below forms instead of data grids.
- Hero area has no user context — after registration forms, the space below the hero is wasted.

---

## Solution Overview

Three layered changes to `App.jsx` + `styles.css`:

1. **Top navbar** replaces the `<Tabs>` pill row — fixed bar at top of page with logo + all 5 nav items + status indicator + user avatar.
2. **Hero redesign** — metrics (risco médio, check-ins, alto risco, setores) move into 2×2 grid inside the hero, replacing the `stats-grid` section below.
3. **User context strip** — below the hero, a two-column row: welcome card (fake user: "Paulo Manu Chagas, Gestor de RH, Tecnologia") + quick-actions card (Registrar check-in → `checkins`, Ver analytics → `analytics`, Painel NR-1 → `nr1`).

---

## Architecture

All changes are confined to two files. No new files created. No new dependencies.

### `src/App.jsx`

**New components (inline, same file):**

- `TopNav({ active, onChange, theme, setTheme, loading, onRefresh })` — replaces `<Tabs>`. Renders navbar with logo, nav items, status dot, theme toggle (☀️/🌙 buttons), "Atualizar dados" button, and avatar. Active item highlighted with white background. Theme toggle and refresh button move HERE from hero-right (hero-right is deleted).
- `HeroMetrics({ globalAvgRisk, allCheckins, highRiskCount, sectors })` — 2×2 grid of metric tiles rendered inside the hero section. Replaces `<section className="stats-grid">`.
- `WelcomeStrip({ onChange })` — two-column row below hero. Left: welcome card with hardcoded user (initials "PM", name, role, sector, last access). Right: three quick-action buttons that call `onChange(tab)` to navigate.
- `SectorsGrid({ sectors, collaborators })` — replaces `<JsonView data={sectors}/>` in Cadastros. Table with columns: #, Nome, Colaboradores (count).
- `CollaboratorsGrid({ collaborators })` — replaces `<JsonView data={collaborators}/>`. Table with columns: #, Nome, Cargo, Setor (badge).

**State changes:**

- `activeCadastroTab` (`'setores' | 'colaboradores'`, default `'setores'`) — sub-navigation within Cadastros tab.
- Remove `<section className="stats-grid">` (metrics move to hero).
- Remove `<Tabs>` render (replaced by `<TopNav>`).

**Cadastros tab structure:**

```
Cadastros
├── sub-tabs: [Setores] [Colaboradores]
├── if setores:
│   ├── Card "Cadastrar setor" (form, unchanged)
│   └── Card "Setores cadastrados" → <SectorsGrid>
└── if colaboradores:
    ├── Card "Cadastrar colaborador" (form, unchanged)
    └── Card "Colaboradores cadastrados" → <CollaboratorsGrid>
```

**Removal:**

- `function JsonView` — delete entirely (no longer used).

### `src/styles.css`

New classes to add:

- `.topnav` — **sticky** (not fixed) top bar, dark bg, flex row. `.page` gains `padding-top: 0` (topnav is inside the page flow via sticky, no offset needed). `z-index: 100`.
- `.topnav-logo` — brand text, blue tint.
- `.topnav-items` — flex row of nav buttons.
- `.topnav-item` — transparent bg nav button.
- `.topnav-item.active` — white bg, dark text.
- `.topnav-avatar` — circular avatar with gradient.
- `.hero-metrics` — 2×2 grid inside hero-right replacing standalone stats-grid.
- `.hero-metric-tile` — individual metric tile (glassmorphism on dark bg).
- `.hero-metric-tile.danger` — red variant for alto-risco.
- `.welcome-strip` — two-column row below hero.
- `.welcome-card` — user profile card.
- `.welcome-avatar` — gradient circle avatar.
- `.quick-actions` — card with 3 action buttons.
- `.quick-action-btn` — colored action button (blue / green / orange variants).
- `.data-grid-wrap` — scrollable table container.
- `.data-grid` — table: striped rows, hover, rounded wrapper.
- `.sub-tabs` — pill row for Cadastros sub-navigation.
- `.sub-tab` — individual sub-tab button.
- `.sub-tab.active` — active state.
- `.sector-badge` — colored pill for sector name in collaborators grid.

**Responsive breakpoints:**

- `@media (max-width: 768px)`: `.topnav-items` — hide text labels, show emoji icons only. `.welcome-strip` stacks to single column. `.hero-pro` stacks (already handled).
- `@media (max-width: 1100px)`: `.hero-metrics` stays 2×2 but tiles shrink. `grid-2` collapses to 1 col (already handled).
- `.hero-pro margin-bottom` reduced to `0` — `WelcomeStrip` provides the visual separation below hero.

**Dark mode:**

- `.theme-dark .topnav` — already dark, no change needed.
- `.theme-dark .welcome-card`, `.theme-dark .quick-actions` — dark card styles.
- `.theme-dark .data-grid` — dark table rows.
- `.theme-dark .sub-tab` — dark tab styles.

---

## Data Flow

- `WelcomeStrip` user data is **hardcoded** (fake). No API call, no new state.
- `HeroMetrics` receives already-computed values from `App` (same props as current `<Metric>` calls) — no new state.
- `SectorsGrid` and `CollaboratorsGrid` receive `sectors` / `collaborators` arrays already in App state — no new API calls.
- Quick-action buttons call the existing `setActiveTab` setter passed as `onChange`.

---

## Out of Scope

- No backend changes.
- No modal for Cadastros (Cards+Modal option was not selected).
- No real auth / user profile API — welcome card is static fake data.
- No pagination for grids (28 collaborators fits without it).
- No search/filter on grids.

---

## Acceptance Criteria

1. Top navbar visible with all 5 items; active item highlighted; clicking navigates correctly.
2. Hero shows 4 metric tiles (risco médio %, check-ins count, alto risco count, setores count) using live data.
3. `<section className="stats-grid">` no longer rendered.
4. Welcome strip visible below hero on all tabs: avatar "PM", name, role, sector badge, last access, collaborator/sector counts, 3 quick-action buttons that navigate.
5. Cadastros tab shows sub-tabs Setores / Colaboradores; each shows form + data grid (no JSON).
6. `JsonView` component deleted.
7. Dark mode works for all new elements.
8. Responsive: no horizontal overflow on 375px viewport.
