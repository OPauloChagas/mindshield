# Context

NR-1 tab (App.jsx:832-891) renders 3 cards with raw `<JsonView>` — unusable for real users. Goal: replace with structured UI components that show risk data, inventário, and action plan in human-readable form. Extract to `src/components/nr1/` per user preference.

---

# Files to Create

- `src/components/nr1/NR1Dashboard.jsx`
- `src/components/nr1/NR1Inventory.jsx`
- `src/components/nr1/NR1ActionPlan.jsx`

# Files to Modify

- `src/App.jsx` — add 3 imports, swap 3 `<JsonView>` calls
- `src/styles.css` — append new CSS classes at end of file

---

# Step 1 — Append CSS to `styles.css`

Add after line 375 (end of file):

```css
/* ── NR-1 additions ─────────────────────────── */
.pill-baixo   { background: #dcfce7; color: #166534; border-radius: 999px; padding: 4px 10px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.pill-medio   { background: #fef9c3; color: #854d0e; border-radius: 999px; padding: 4px 10px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.pill-alto    { background: #ffedd5; color: #9a3412; border-radius: 999px; padding: 4px 10px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.pill-critico { background: #fee2e2; color: #991b1b; border-radius: 999px; padding: 4px 10px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.pill-pendente  { background: #fef9c3; color: #854d0e; border-radius: 999px; padding: 4px 10px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.pill-andamento { background: #dbeafe; color: #1e40af; border-radius: 999px; padding: 4px 10px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.pill-concluido { background: #dcfce7; color: #166534; border-radius: 999px; padding: 4px 10px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.trend-indicator { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 0.95rem; }
.trend-queda   { color: #059669; }
.trend-alta    { color: #dc2626; }
.trend-estavel { color: #64748b; }
.risk-bar-wrap { background: #e2e8f0; border-radius: 999px; height: 8px; overflow: hidden; flex: 1; }
.risk-bar-fill { height: 100%; border-radius: 999px; transition: width 0.4s ease; }
.risk-row { display: flex; align-items: center; gap: 10px; }
.risk-row-label { font-size: 0.88rem; color: #334155; min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.risk-row-pct { font-size: 0.82rem; font-weight: 700; color: #475569; white-space: nowrap; }
.nr1-risk-list { display: grid; gap: 12px; margin-top: 8px; }
.nr1-section-label { font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 6px; }
.hazard-item { border: 1px solid #e2e8f0; border-radius: 18px; padding: 14px 16px; background: #fff; display: grid; gap: 6px; }
.hazard-item small { color: #64748b; font-size: 0.83rem; }
.activity-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
.activity-tag { background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; border-radius: 999px; padding: 4px 12px; font-size: 0.82rem; }
.action-item { border: 1px solid #e2e8f0; border-radius: 18px; padding: 14px 16px; background: #fff; display: grid; gap: 8px; }
.action-meta { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.action-meta-label { font-size: 0.82rem; color: #64748b; }
.action-meta-value { font-size: 0.82rem; font-weight: 600; color: #334155; }
.recommended-list { display: grid; gap: 8px; margin-top: 6px; }
.recommended-item { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 10px 14px; font-size: 0.88rem; color: #1e3a8a; }
.theme-dark .hazard-item,
.theme-dark .action-item { background: rgba(15,23,42,0.75); border-color: #334155; color: #e2e8f0; }
.theme-dark .hazard-item small,
.theme-dark .action-meta-label,
.theme-dark .action-meta-value,
.theme-dark .risk-row-label,
.theme-dark .risk-row-pct { color: #94a3b8; }
.theme-dark .recommended-item { background: rgba(30,58,138,0.2); border-color: #3b82f6; color: #bfdbfe; }
.theme-dark .activity-tag { background: rgba(30,58,138,0.2); border-color: #3b82f6; color: #93c5fd; }
.theme-dark .risk-bar-wrap { background: #1e293b; }
```

---

# Step 2 — Create `NR1Dashboard.jsx`

Props: `{ dashboard }` — full response from `GET /api/nr1/sectors/{id}/dashboard`

Key behaviors:
- null guard → `<div className="empty-state">`
- `RISK_FACTOR_LABELS` map (duplicated locally from App.jsx:10-19) to normalize raw codes like `esgotamento_emocional`
- Trend: queda=↓green, alta=↑red, else →gray
- Risk bar fill color by level: baixo=#059669, medio=#f59e0b, alto=#ea580c, critico=#dc2626
- `avgRisk * 100` → bar width + percentage label
- Recommended actions as `.recommended-item` list

```jsx
const RISK_LABELS = {
  sobrecarga_trabalho: 'Sobrecarga de trabalho',
  pressao_prazo: 'Pressão por prazo',
  conflito_lideranca: 'Conflito com a liderança',
  baixa_autonomia: 'Baixa autonomia',
  comunicacao_falha: 'Falhas de comunicação',
  assedio_indicio: 'Indícios de assédio',
  esgotamento_emocional: 'Esgotamento emocional',
  nao_classificado: 'Não classificado',
}
const PILL_LABELS = { baixo: 'Baixo', medio: 'Médio', alto: 'Alto', critico: 'Crítico' }
const BAR_COLOR = { baixo: '#059669', medio: '#f59e0b', alto: '#ea580c', critico: '#dc2626' }

function RiskLevelPill({ level }) {
  return <span className={`pill-${level}`}>{PILL_LABELS[level] ?? level}</span>
}

function TrendIndicator({ trend }) {
  if (trend === 'queda') return <span className="trend-indicator trend-queda">↓ Queda</span>
  if (trend === 'alta')  return <span className="trend-indicator trend-alta">↑ Alta</span>
  return <span className="trend-indicator trend-estavel">→ Estável</span>
}

export default function NR1Dashboard({ dashboard }) {
  if (!dashboard) return <div className="empty-state">Nenhum dashboard carregado.</div>
  return (
    <div className="stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong style={{ fontSize: '1.05rem' }}>{dashboard.sectorName}</strong>
          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
            {dashboard.totalCheckIns} check-ins · risco médio {Math.round(dashboard.avgRiskScore * 100)}%
          </div>
        </div>
        <TrendIndicator trend={dashboard.trend} />
      </div>

      <div>
        <div className="nr1-section-label">Principais fatores de risco</div>
        <div className="nr1-risk-list">
          {dashboard.topRisks.map((risk) => (
            <div key={risk.rawCode}>
              <div className="risk-row">
                <span className="risk-row-label">{RISK_LABELS[risk.rawCode] ?? risk.riskFactor}</span>
                <RiskLevelPill level={risk.level} />
              </div>
              <div className="risk-row" style={{ marginTop: 6 }}>
                <div className="risk-bar-wrap">
                  <div className="risk-bar-fill" style={{
                    width: `${Math.round(risk.avgRisk * 100)}%`,
                    background: BAR_COLOR[risk.level] ?? '#94a3b8'
                  }} />
                </div>
                <span className="risk-row-pct">{Math.round(risk.avgRisk * 100)}%</span>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{risk.evidenceCount} ev.</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {dashboard.recommendedActions?.length > 0 && (
        <div>
          <div className="nr1-section-label">Ações recomendadas</div>
          <div className="recommended-list">
            {dashboard.recommendedActions.map((action, i) => (
              <div key={i} className="recommended-item">{action}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

---

# Step 3 — Create `NR1Inventory.jsx`

Props: `{ inventory }` — full response from `GET /api/nr1/sectors/{id}/inventory`

Key behaviors:
- null guard → empty-state
- `processEnvironment` as description paragraph
- `activities[]` as `.activity-tag` chips
- `hazards[]` as `.hazard-item` cards with `riskLevel` badge, sourceCircumstances, evidenceCount

```jsx
const PILL_LABELS = { baixo: 'Baixo', medio: 'Médio', alto: 'Alto', critico: 'Crítico' }

function RiskLevelPill({ level }) {
  return <span className={`pill-${level}`}>{PILL_LABELS[level] ?? level}</span>
}

export default function NR1Inventory({ inventory }) {
  if (!inventory) return <div className="empty-state">Nenhum inventário carregado.</div>
  return (
    <div className="stack">
      <div>
        <div className="nr1-section-label">Ambiente de processo</div>
        <p style={{ margin: '4px 0 0', color: '#334155', fontSize: '0.9rem' }}>{inventory.processEnvironment}</p>
      </div>

      {inventory.activities?.length > 0 && (
        <div>
          <div className="nr1-section-label">Atividades monitoradas</div>
          <div className="activity-tags">
            {inventory.activities.map((a, i) => <span key={i} className="activity-tag">{a}</span>)}
          </div>
        </div>
      )}

      {inventory.hazards?.length > 0 && (
        <div>
          <div className="nr1-section-label">Perigos identificados</div>
          <div className="nr1-risk-list">
            {inventory.hazards.map((h, i) => (
              <div key={i} className="hazard-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: '0.95rem' }}>{h.riskFactor}</strong>
                  <RiskLevelPill level={h.riskLevel} />
                </div>
                <small>{h.sourceCircumstances}</small>
                <small>{h.evidenceCount} evidências registradas</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

---

# Step 4 — Create `NR1ActionPlan.jsx`

Props: `{ actionPlan, evidences }` — `actionPlan` is the raw state value (full API response `{ actionPlan: {...}, evidences: null }`); `evidences` is the separate evidences state.

Key behaviors:
- Extract inner `actionPlan.actionPlan` (or use value directly if already flat)
- null action plan → empty-state with instruction text
- Dates formatted DD/MM/YYYY
- Status: `pendente`→pill-pendente, contains `andamento`→pill-andamento, contains `conclu`→pill-concluido
- null/empty evidences → empty-state

```jsx
function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`
}

function StatusPill({ status }) {
  const s = String(status || '').toLowerCase()
  let cls = 'pill'
  if (s === 'pendente') cls = 'pill-pendente'
  else if (s.includes('andamento')) cls = 'pill-andamento'
  else if (s.includes('conclu')) cls = 'pill-concluido'
  const label = s === 'pendente' ? 'Pendente' : s.includes('andamento') ? 'Em andamento' : s.includes('conclu') ? 'Concluído' : status
  return <span className={cls}>{label}</span>
}

export default function NR1ActionPlan({ actionPlan, evidences }) {
  // API returns { actionPlan: {...}, evidences: null } — extract inner key
  const plan = actionPlan?.actionPlan ?? actionPlan

  return (
    <div className="stack">
      <div>
        <div className="nr1-section-label">
          Plano de ação{plan?.sectorName ? ` — ${plan.sectorName}` : ''}
        </div>
        {!plan ? (
          <div className="empty-state" style={{ marginTop: 8 }}>
            Nenhum plano gerado. Clique em "Gerar plano de ação" para iniciar.
          </div>
        ) : (
          <div className="nr1-risk-list">
            {plan.actions?.map((action) => (
              <div key={action.id} className="action-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: '0.95rem', flex: 1 }}>{action.action}</span>
                  <StatusPill status={action.status} />
                </div>
                <div className="action-meta">
                  <span className="action-meta-label">Responsável:</span>
                  <span className="action-meta-value">{action.owner}</span>
                  <span className="action-meta-label">Prazo:</span>
                  <span className="action-meta-value">{formatDate(action.dueDate)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="nr1-section-label">Evidências</div>
        {!evidences || (Array.isArray(evidences) && evidences.length === 0) ? (
          <div className="empty-state" style={{ marginTop: 8 }}>
            Nenhuma evidência carregada. Use "Buscar evidências" com um fator de risco.
          </div>
        ) : (
          <div className="history-list" style={{ marginTop: 8 }}>
            {evidences.map((ev, i) => (
              <article key={i} className="history-item">
                <div className="history-top">
                  <strong>{ev.collaboratorName ?? 'Colaborador'}</strong>
                  <span className="pill">{formatDate(ev.createdAt)}</span>
                </div>
                <p>{ev.answer ?? ev.text ?? JSON.stringify(ev)}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
```

---

# Step 5 — Modify `App.jsx`

**Add imports** after existing imports (before `const COLORS`):
```jsx
import NR1Dashboard from './components/nr1/NR1Dashboard'
import NR1Inventory from './components/nr1/NR1Inventory'
import NR1ActionPlan from './components/nr1/NR1ActionPlan'
```

**Swap line 880** — Dashboard NR-1 card body:
```jsx
// BEFORE:
<JsonView data={dashboard}/>
// AFTER:
<NR1Dashboard dashboard={dashboard}/>
```

**Swap line 884** — Inventário card body:
```jsx
// BEFORE:
<JsonView data={inventory}/>
// AFTER:
<NR1Inventory inventory={inventory}/>
```

**Swap line 888** — Plano de ação card body:
```jsx
// BEFORE:
<JsonView data={{actionPlan, evidences}}/>
// AFTER:
<NR1ActionPlan actionPlan={actionPlan} evidences={evidences}/>
```

`JsonView` stays in App.jsx — still used by other tabs (Cadastros, Check-ins, Analytics).

---

# Verification

1. Dev server starts without errors (`npm run dev`)
2. NR-1 tab → no raw `<pre>` JSON blocks visible
3. Select sector → "Carregar dashboard":
   - Dashboard card shows sector name, check-in count, trend arrow (↓/↑/→), risk bars with colors, actions list
   - Inventário card shows environment text, activity tags, hazard cards
4. "Gerar plano de ação" → action items with owner, DD/MM/YYYY date, status badge
5. Risk badge colors: baixo=green, medio=amber, alto=orange, critico=red
6. Status badge colors: pendente=amber, concluído=green
7. Dark mode toggle → cards/pills render correctly
8. Before any button click → all 3 cards show empty-state messages (no crash)