# Nav + Hero Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace flat tab pills with a top navbar, redesign hero with integrated metrics, add welcome strip below hero, and refactor Cadastros tab with grids replacing JSON dumps.

**Architecture:** All changes confined to `src/App.jsx` (new components + state) and `src/styles.css` (new utility classes). No new files, no new dependencies. New components are inline functions in App.jsx following existing pattern.

**Tech Stack:** React 18, Vite, CSS (no UI library)

---

## Files

- Modify: `src/App.jsx` — add TopNav, HeroMetrics, WelcomeStrip, SectorsGrid, CollaboratorsGrid; delete JsonView, Tabs; add activeCadastroTab state; restructure render
- Modify: `src/styles.css` — add topnav, hero-metrics, welcome-strip, sub-tabs, data-grid classes + dark mode + responsive

---

## Task 1: CSS — Add all new styles

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Append topnav styles to end of styles.css**

```css
/* ── TopNav ─────────────────────────── */
.topnav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #0f172a;
  padding: 10px 20px;
  border-radius: 20px;
  margin-bottom: 0;
  position: sticky;
  top: 0;
  z-index: 100;
  gap: 16px;
}
.topnav-left {
  display: flex;
  align-items: center;
  gap: 20px;
  min-width: 0;
}
.topnav-logo {
  color: #93c5fd;
  font-weight: 800;
  font-size: 0.95rem;
  white-space: nowrap;
  letter-spacing: -0.01em;
}
.topnav-items {
  display: flex;
  gap: 2px;
}
.topnav-item {
  background: transparent;
  border: none;
  color: #94a3b8;
  border-radius: 10px;
  padding: 8px 14px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: background 0.15s, color 0.15s;
  white-space: nowrap;
}
.topnav-item:hover { background: rgba(255,255,255,0.08); color: #e2e8f0; }
.topnav-item.active { background: #fff; color: #0f172a; }
.topnav-icon { font-size: 0.9rem; }
.topnav-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.topnav-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  color: #86efac;
  white-space: nowrap;
}
.topnav-refresh {
  min-width: 140px;
  padding: 8px 14px !important;
  font-size: 0.82rem !important;
}
.topnav-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
  font-size: 0.75rem;
  cursor: pointer;
  flex-shrink: 0;
}
```

- [ ] **Step 2: Append hero-metrics styles**

```css
/* ── Hero Metrics ─────────────────────────── */
.hero-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  min-width: 220px;
}
.hero-metric-tile {
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 14px;
  padding: 14px;
  text-align: center;
  display: grid;
  gap: 3px;
}
.hero-metric-tile strong {
  font-size: 1.75rem;
  font-weight: 800;
  color: #fff;
  line-height: 1;
}
.hero-metric-tile span { font-size: 0.7rem; color: #93c5fd; }
.hero-metric-tile small { font-size: 0.62rem; color: rgba(147,197,253,0.7); }
.hero-metric-tile.danger {
  background: rgba(220,38,38,0.25);
  border-color: rgba(220,38,38,0.4);
}
.hero-metric-tile.danger strong,
.hero-metric-tile.danger span { color: #fca5a5; }
.hero-pro { margin-bottom: 16px; }
```

- [ ] **Step 3: Append welcome-strip styles**

```css
/* ── Welcome Strip ─────────────────────────── */
.welcome-strip {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}
.welcome-card {
  background: rgba(255,255,255,0.92);
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 20px rgba(15,23,42,0.06);
  border-radius: 24px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}
.welcome-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
  font-size: 1rem;
  flex-shrink: 0;
  box-shadow: 0 4px 14px rgba(37,99,235,0.3);
}
.welcome-info { flex: 1; display: grid; gap: 3px; }
.welcome-greeting { font-size: 0.75rem; color: #64748b; }
.welcome-name { font-size: 1rem; font-weight: 700; color: #0f172a; }
.welcome-meta { display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: #64748b; }
.welcome-last { font-size: 0.68rem; color: #94a3b8; }
.welcome-counts { display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
.welcome-count { text-align: center; }
.welcome-count strong { display: block; font-size: 1.1rem; font-weight: 700; color: #0f172a; }
.welcome-count span { font-size: 0.62rem; color: #64748b; }
.quick-actions {
  background: rgba(255,255,255,0.92);
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 20px rgba(15,23,42,0.06);
  border-radius: 24px;
  padding: 20px;
  display: grid;
  gap: 10px;
}
.quick-actions-label {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #64748b;
}
.quick-action-btn {
  border-radius: 12px;
  padding: 10px 16px;
  font-weight: 600;
  font-size: 0.82rem;
  cursor: pointer;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: opacity 0.15s;
  font: inherit;
}
.quick-action-btn:hover { opacity: 0.82; }
.quick-action-btn.blue { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; }
.quick-action-btn.green { background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; }
.quick-action-btn.orange { background: #fff7ed; border: 1px solid #fed7aa; color: #9a3412; }
```

- [ ] **Step 4: Append sub-tabs + data-grid styles**

```css
/* ── Sub-tabs ─────────────────────────── */
.sub-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.sub-tab {
  background: rgba(255,255,255,0.7);
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 18px;
  cursor: pointer;
  color: #475569;
  font-weight: 600;
  font-size: 0.9rem;
  transition: background 0.15s;
  font: inherit;
}
.sub-tab:hover { background: rgba(255,255,255,0.95); }
.sub-tab.active { background: #0f172a; color: #fff; border-color: #0f172a; }

/* ── Data Grid ─────────────────────────── */
.data-grid-wrap {
  overflow-x: auto;
  border-radius: 18px;
  border: 1px solid #e2e8f0;
  margin-top: 12px;
}
.data-grid { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
.data-grid th {
  text-align: left;
  padding: 12px 16px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}
.data-grid td { padding: 12px 16px; border-bottom: 1px solid #f1f5f9; color: #334155; }
.data-grid tbody tr:last-child td { border-bottom: none; }
.data-grid tbody tr:nth-child(even) { background: #f8fafc; }
.data-grid tbody tr:hover { background: #eff6ff; }
.sector-badge {
  display: inline-flex;
  background: #dbeafe;
  color: #1d4ed8;
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}
```

- [ ] **Step 5: Append dark mode extensions**

```css
/* ── Dark mode: new components ─────────────────────────── */
.theme-dark .welcome-card,
.theme-dark .quick-actions {
  background: rgba(15,23,42,0.88);
  border-color: rgba(51,65,85,0.9);
  color: #e2e8f0;
}
.theme-dark .welcome-name,
.theme-dark .welcome-count strong { color: #e2e8f0; }
.theme-dark .welcome-greeting,
.theme-dark .welcome-meta,
.theme-dark .welcome-last,
.theme-dark .welcome-count span,
.theme-dark .quick-actions-label { color: #94a3b8; }
.theme-dark .quick-action-btn.blue { background: rgba(30,58,138,0.2); border-color: #3b82f6; color: #bfdbfe; }
.theme-dark .quick-action-btn.green { background: rgba(22,101,52,0.2); border-color: #22c55e; color: #dcfce7; }
.theme-dark .quick-action-btn.orange { background: rgba(154,52,18,0.2); border-color: #f97316; color: #ffedd5; }
.theme-dark .sub-tab { background: rgba(15,23,42,0.6); border-color: rgba(51,65,85,0.9); color: #e2e8f0; }
.theme-dark .sub-tab.active { background: #e2e8f0; color: #0f172a; border-color: #e2e8f0; }
.theme-dark .data-grid-wrap { border-color: rgba(51,65,85,0.9); }
.theme-dark .data-grid th { background: rgba(15,23,42,0.88); color: #94a3b8; border-color: rgba(51,65,85,0.9); }
.theme-dark .data-grid td { border-color: rgba(51,65,85,0.5); color: #e2e8f0; }
.theme-dark .data-grid tbody tr:nth-child(even) { background: rgba(15,23,42,0.5); }
.theme-dark .data-grid tbody tr:hover { background: rgba(37,99,235,0.12); }
.theme-dark .sector-badge { background: rgba(30,58,138,0.2); border: 1px solid #3b82f6; color: #93c5fd; }
```

- [ ] **Step 6: Append responsive overrides**

```css
/* ── Responsive: new components ─────────────────────────── */
@media (max-width: 768px) {
  .topnav-label { display: none; }
  .topnav-status span:not(.status-dot) { display: none; }
  .topnav-refresh { min-width: unset; }
  .welcome-strip { grid-template-columns: 1fr; }
  .topnav { border-radius: 12px; padding: 8px 12px; }
}
```

- [ ] **Step 7: Start dev server and verify no CSS errors**

```bash
cd /Users/opaulochagas/Documents/Projects/StartupOne/01-backend/02-frontend && npm run dev
```
Expected: server starts with no errors on http://localhost:5173 (or similar port).

---

## Task 2: App.jsx — Add TopNav + replace Tabs

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: Add TopNav component** — insert after the `Tabs` function (around line 152), before `riskToNumber`:

```jsx
function TopNav({ active, onChange, theme, setTheme, loading, onRefresh }) {
    const items = [
        ['dashboard', '📊', 'Dashboard'],
        ['cadastros', '🗂️', 'Cadastros'],
        ['checkins', '💬', 'Check-ins'],
        ['analytics', '📈', 'Analytics'],
        ['nr1', '⚖️', 'NR-1']
    ]
    return (
        <nav className="topnav">
            <div className="topnav-left">
                <span className="topnav-logo">🛡️ MindShield</span>
                <div className="topnav-items">
                    {items.map(([key, icon, label]) => (
                        <button
                            key={key}
                            className={active === key ? 'topnav-item active' : 'topnav-item'}
                            onClick={() => onChange(key)}
                        >
                            <span className="topnav-icon">{icon}</span>
                            <span className="topnav-label">{label}</span>
                        </button>
                    ))}
                </div>
            </div>
            <div className="topnav-right">
                <div className="topnav-status">
                    <span className="status-dot"></span>
                    <span>Sistema ativo</span>
                </div>
                <div className="theme-toggle">
                    <button
                        type="button"
                        className={theme === 'light' ? 'theme-btn active' : 'theme-btn'}
                        onClick={() => setTheme('light')}
                    >Claro</button>
                    <button
                        type="button"
                        className={theme === 'dark' ? 'theme-btn active' : 'theme-btn'}
                        onClick={() => setTheme('dark')}
                    >Escuro</button>
                </div>
                <button
                    className="primary topnav-refresh"
                    onClick={onRefresh}
                    disabled={loading}
                >
                    {loading ? 'Atualizando...' : 'Atualizar dados'}
                </button>
                <div className="topnav-avatar">PM</div>
            </div>
        </nav>
    )
}
```

- [ ] **Step 2: Delete the `Tabs` function** (lines ~130–152) — the entire function:

```jsx
function Tabs({active, onChange}) {
    const items = [
        ['dashboard', 'Dashboard'],
        ...
    ]
    return (
        <div className="tabs">
            ...
        </div>
    )
}
```

- [ ] **Step 3: In the App return JSX, replace `<Tabs active={activeTab} onChange={setActiveTab}/>` with:**

```jsx
<TopNav
    active={activeTab}
    onChange={setActiveTab}
    theme={theme}
    setTheme={setTheme}
    loading={loading}
    onRefresh={() => loadBase(true)}
/>
```

- [ ] **Step 4: Verify in browser** — nav bar appears at top with all 5 items. Active tab highlighted white. Theme toggle and "Atualizar dados" button visible on the right.

---

## Task 3: App.jsx — Hero redesign + WelcomeStrip

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: Add HeroMetrics component** — insert after TopNav function:

```jsx
function HeroMetrics({ globalAvgRisk, allCheckinsLength, highRiskCount, sectorsLength }) {
    return (
        <div className="hero-metrics">
            <div className="hero-metric-tile">
                <strong>{(globalAvgRisk * 100).toFixed(0)}%</strong>
                <span>Risco médio</span>
                <small>nível {getRiskLabel(globalAvgRisk)}</small>
            </div>
            <div className="hero-metric-tile">
                <strong>{allCheckinsLength}</strong>
                <span>Check-ins</span>
                <small>dados históricos</small>
            </div>
            <div className="hero-metric-tile danger">
                <strong>{highRiskCount}</strong>
                <span>Alto risco</span>
                <small>para priorização</small>
            </div>
            <div className="hero-metric-tile">
                <strong>{sectorsLength}</strong>
                <span>Setores</span>
                <small>monitorados</small>
            </div>
        </div>
    )
}
```

- [ ] **Step 2: Add WelcomeStrip component** — insert after HeroMetrics:

```jsx
function WelcomeStrip({ onChange }) {
    return (
        <section className="welcome-strip">
            <div className="welcome-card">
                <div className="welcome-avatar">PM</div>
                <div className="welcome-info">
                    <span className="welcome-greeting">Bem-vindo de volta 👋</span>
                    <strong className="welcome-name">Paulo Manu Chagas</strong>
                    <div className="welcome-meta">
                        <span>Gestor de RH</span>
                        <span className="sector-badge">Tecnologia</span>
                    </div>
                    <span className="welcome-last">Último acesso: hoje às 09:14</span>
                </div>
                <div className="welcome-counts">
                    <div className="welcome-count">
                        <strong>28</strong>
                        <span>Colaboradores</span>
                    </div>
                    <div className="welcome-count">
                        <strong>5</strong>
                        <span>Setores</span>
                    </div>
                </div>
            </div>
            <div className="quick-actions">
                <span className="quick-actions-label">Ações rápidas</span>
                <button className="quick-action-btn blue" onClick={() => onChange('checkins')}>
                    💬 Registrar check-in
                </button>
                <button className="quick-action-btn green" onClick={() => onChange('analytics')}>
                    📈 Ver analytics
                </button>
                <button className="quick-action-btn orange" onClick={() => onChange('nr1')}>
                    ⚖️ Painel NR-1
                </button>
            </div>
        </section>
    )
}
```

- [ ] **Step 3: Replace hero-right content in the App return JSX**

Find the existing `<header className="hero-pro">` block. Replace the entire `<div className="hero-right">` with:

```jsx
<HeroMetrics
    globalAvgRisk={Number(globalAvgRisk)}
    allCheckinsLength={allCheckins.length}
    highRiskCount={highRiskCount}
    sectorsLength={sectors.length}
/>
```

- [ ] **Step 4: Remove the standalone stats-grid section**

Delete this entire block from App return:
```jsx
<section className="stats-grid">
    <Metric label="Risco médio da empresa" ... />
    <Metric label="Check-ins registrados" ... />
    <Metric label="Casos alto risco" ... />
    <Metric label="Setores monitorados" ... />
</section>
```

- [ ] **Step 5: Add WelcomeStrip after the hero, before tab content**

After the `</header>` closing tag of hero-pro and after the banners, add:
```jsx
<WelcomeStrip onChange={setActiveTab} />
```

The order in JSX should be:
```
<TopNav ... />
<header className="hero-pro"> ... </header>
{error ? <div className="banner error">...</div> : null}
{success ? <div className="banner success">...</div> : null}
<WelcomeStrip onChange={setActiveTab} />
{activeTab === 'dashboard' && ...}
...
```

- [ ] **Step 6: Verify in browser** — hero now has 4 metric tiles on the right. No standalone stats-grid row. Welcome strip visible with avatar PM, name, role, sector badge, 3 action buttons. Buttons navigate to correct tabs.

---

## Task 4: App.jsx — Cadastros tab refactor

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: Add activeCadastroTab state** — in App function body, after existing state declarations:

```jsx
const [activeCadastroTab, setActiveCadastroTab] = useState('setores')
```

- [ ] **Step 2: Add SectorsGrid component** — insert before App function:

```jsx
function SectorsGrid({ sectors, collaborators }) {
    if (!sectors.length) return <div className="empty-state">Nenhum setor cadastrado.</div>
    return (
        <div className="data-grid-wrap">
            <table className="data-grid">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Nome</th>
                        <th>Colaboradores</th>
                    </tr>
                </thead>
                <tbody>
                    {sectors.map(sector => {
                        const count = collaborators.filter(
                            c => Number(c.sectorId) === Number(sector.id)
                        ).length
                        return (
                            <tr key={sector.id}>
                                <td><span className="pill">{sector.id}</span></td>
                                <td><strong>{sector.name}</strong></td>
                                <td>{count}</td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
```

- [ ] **Step 3: Add CollaboratorsGrid component** — insert after SectorsGrid:

```jsx
function CollaboratorsGrid({ collaborators }) {
    if (!collaborators.length) return <div className="empty-state">Nenhum colaborador cadastrado.</div>
    return (
        <div className="data-grid-wrap">
            <table className="data-grid">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Nome</th>
                        <th>Cargo</th>
                        <th>Setor</th>
                    </tr>
                </thead>
                <tbody>
                    {collaborators.map(c => (
                        <tr key={c.id}>
                            <td><span className="pill">{c.id}</span></td>
                            <td><strong>{c.name}</strong></td>
                            <td>{c.role}</td>
                            <td><span className="sector-badge">{c.sector}</span></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
```

- [ ] **Step 4: Replace the entire Cadastros tab JSX block**

Find `{activeTab === 'cadastros' && (` and replace the entire block with:

```jsx
{activeTab === 'cadastros' && (
    <>
        <div className="sub-tabs">
            <button
                className={activeCadastroTab === 'setores' ? 'sub-tab active' : 'sub-tab'}
                onClick={() => setActiveCadastroTab('setores')}
            >
                🏢 Setores
            </button>
            <button
                className={activeCadastroTab === 'colaboradores' ? 'sub-tab active' : 'sub-tab'}
                onClick={() => setActiveCadastroTab('colaboradores')}
            >
                👥 Colaboradores
            </button>
        </div>

        {activeCadastroTab === 'setores' && (
            <section className="grid-2">
                <Card title="Cadastrar setor" subtitle="Crie a estrutura organizacional da demonstração.">
                    <form className="stack" onSubmit={createSector}>
                        <label>
                            Nome do setor
                            <input
                                value={sectorForm.name}
                                onChange={(e) => setSectorForm({name: e.target.value})}
                                placeholder="Financeiro"
                            />
                        </label>
                        <button className="primary" disabled={!sectorForm.name || loading}>
                            Salvar setor
                        </button>
                    </form>
                </Card>
                <Card title="Setores cadastrados" subtitle={`${sectors.length} setores na base`}>
                    <SectorsGrid sectors={sectors} collaborators={collaborators}/>
                </Card>
            </section>
        )}

        {activeCadastroTab === 'colaboradores' && (
            <section className="grid-2">
                <Card title="Cadastrar colaborador" subtitle="Associe colaboradores aos setores da empresa.">
                    <form className="stack" onSubmit={createCollaborator}>
                        <label>
                            Nome
                            <input
                                value={collaboratorForm.name}
                                onChange={(e) => setCollaboratorForm((s) => ({...s, name: e.target.value}))}
                                placeholder="João Silva"
                            />
                        </label>
                        <label>
                            Cargo
                            <input
                                value={collaboratorForm.role}
                                onChange={(e) => setCollaboratorForm((s) => ({...s, role: e.target.value}))}
                                placeholder="Analista Financeiro"
                            />
                        </label>
                        <label>
                            Setor
                            <select
                                value={collaboratorForm.sectorId}
                                onChange={(e) => setCollaboratorForm((s) => ({...s, sectorId: e.target.value}))}
                            >
                                <option value="">Selecione</option>
                                {sectors.map((sector) => (
                                    <option key={sector.id} value={sector.id}>
                                        {sector.id} • {sector.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button
                            className="primary"
                            disabled={!collaboratorForm.name || !collaboratorForm.sectorId || loading}
                        >
                            Salvar colaborador
                        </button>
                    </form>
                </Card>
                <Card title="Colaboradores cadastrados" subtitle={`${collaborators.length} colaboradores na base`}>
                    <CollaboratorsGrid collaborators={collaborators}/>
                </Card>
            </section>
        )}
    </>
)}
```

- [ ] **Step 5: Delete JsonView function** — find and remove:

```jsx
function JsonView({data}) {
    if (!data) return <div className="empty-state">Nenhum dado carregado.</div>
    return <pre className="json-view">{JSON.stringify(data, null, 2)}</pre>
}
```

- [ ] **Step 6: Verify in browser**
  - Click Cadastros in navbar → sub-tabs "🏢 Setores" and "👥 Colaboradores" appear
  - Setores tab: form on left, table on right showing 5 sectors with collaborator counts
  - Colaboradores tab: form on left, table on right showing 28 collaborators with sector badges
  - No JSON anywhere on screen
  - Dark mode toggle works for all new elements

- [ ] **Step 7: Final commit**

```bash
git add src/App.jsx src/styles.css docs/superpowers/specs/2026-05-08-nav-hero-redesign.md docs/superpowers/plans/2026-05-08-nav-hero-redesign.md
git commit -m "feat: redesign nav, hero and cadastros UX

- Replace tab pills with sticky top navbar (all 5 sections)
- Move theme toggle and refresh button to navbar
- Hero: integrate 4 metric tiles replacing standalone stats-grid
- Add welcome strip below hero (user profile + quick actions)
- Cadastros: sub-tabs Setores/Colaboradores with data grids
- Delete JsonView component"
```
