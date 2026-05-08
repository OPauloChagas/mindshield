import {useEffect, useMemo, useState} from 'react'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts'
import {getJson, postJson} from './api'
import NR1Dashboard from './components/nr1/NR1Dashboard'
import NR1Inventory from './components/nr1/NR1Inventory'
import NR1ActionPlan from './components/nr1/NR1ActionPlan'
import LandingPage from './LandingPage'

const COLORS = ['#2563eb', '#7c3aed', '#dc2626', '#ea580c', '#059669', '#0f172a']

const RISK_FACTOR_LABELS = {
    sobrecarga_trabalho: 'Sobrecarga de trabalho',
    pressao_prazo: 'Pressão por prazo',
    conflito_lideranca: 'Conflito com a liderança',
    baixa_autonomia: 'Baixa autonomia',
    comunicacao_falha: 'Falhas de comunicação',
    assedio_indicio: 'Indícios de assédio',
    esgotamento_emocional: 'Esgotamento emocional',
    nao_classificado: 'Não classificado'
}

const initialSector = {name: ''}
const initialCollaborator = {name: '', role: '', sectorId: ''}
const initialCheckin = {collaboratorId: '', answer: ''}

const QUESTION_POOL = [
    {text: 'Você se sentiu sobrecarregado com suas tarefas recentemente?', dimension: 'sobrecarga_trabalho', pillar: 'exigencias_trabalho', framework: ['NR-1', 'COPSOQ']},
    {text: 'Você sente pressão constante por prazos ou metas?', dimension: 'pressao_prazo', pillar: 'exigencias_trabalho', framework: ['NR-1', 'COPSOQ']},
    {text: 'Você tem autonomia suficiente para realizar seu trabalho?', dimension: 'baixa_autonomia', pillar: 'autonomia_controle', framework: ['NR-1', 'COPSOQ']},
    {text: 'Como está sua relação com sua liderança nos últimos dias?', dimension: 'conflito_lideranca', pillar: 'lideranca_apoio', framework: ['NR-1', 'COPSOQ']},
    {text: 'A comunicação no seu time tem sido clara?', dimension: 'comunicacao_falha', pillar: 'comunicacao_previsibilidade', framework: ['NR-1', 'COPSOQ']},
    {text: 'Você se sentiu respeitado no ambiente de trabalho recentemente?', dimension: 'assedio_indicio', pillar: 'seguranca_psicossocial', framework: ['NR-1', 'COPSOQ']},
    {text: 'Como está sua energia nesta semana?', dimension: 'esgotamento_emocional', pillar: 'estado_emocional', framework: ['NR-1', 'COPSOQ']},
    {text: 'Algo no trabalho te causou estresse recentemente?', dimension: 'esgotamento_emocional', pillar: 'estado_emocional', framework: ['NR-1', 'COPSOQ']}
]

const MOOD_OPTIONS = [
    {emoji: '😄', label: 'Muito bem', text: 'muito bem'},
    {emoji: '🙂', label: 'Bem', text: 'bem'},
    {emoji: '😐', label: 'Neutro', text: 'neutro'},
    {emoji: '🙁', label: 'Cansado', text: 'cansado'},
    {emoji: '😣', label: 'Sobrecarregado', text: 'sobrecarregado'},
    {emoji: '😤', label: 'Muito insatisfeito', text: 'muito insatisfeito'}
]

function getRiskLabel(score) {
    if (score >= 0.8) return 'Crítico'
    if (score >= 0.55) return 'Alto'
    if (score >= 0.25) return 'Médio'
    return 'Baixo'
}

function getRandomQuestion() {
    return QUESTION_POOL[Math.floor(Math.random() * QUESTION_POOL.length)]
}

function getRecommendation(score) {
    const numeric = Number(score || 0)
    if (numeric >= 0.8) return 'Recomendação: faça uma pausa, reduza estímulos e considere buscar apoio com RH, liderança ou atendimento especializado.'
    if (numeric >= 0.55) return 'Recomendação: tente fazer pausas curtas ao longo do dia, reorganize prioridades e evite acúmulo excessivo de tarefas.'
    if (numeric >= 0.25) return 'Recomendação: mantenha o acompanhamento do seu bem-estar e preserve momentos de recuperação durante a rotina.'
    return 'Recomendação: ótimo sinal. Continue mantendo hábitos saudáveis e equilíbrio na rotina.'
}

function riskToNumber(level, score) {
    const value = String(level || '').toLowerCase()
    if (value.includes('crit')) return 4
    if (value.includes('alto')) return 3
    if (value.includes('méd') || value.includes('med')) return 2
    if (value.includes('baix')) return 1
    const numeric = Number(score || 0)
    if (numeric >= 0.8) return 4
    if (numeric >= 0.6) return 3
    if (numeric >= 0.3) return 2
    if (numeric > 0) return 1
    return 0
}

function Card({title, subtitle, children, className = ''}) {
    return (
        <section className={`card ${className}`}>
            <div className="card-header">
                <div>
                    <h3>{title}</h3>
                    {subtitle ? <p>{subtitle}</p> : null}
                </div>
            </div>
            {children}
        </section>
    )
}

function Metric({label, value, trend}) {
    return (
        <div className="metric">
            <span>{label}</span>
            <strong>{value ?? '—'}</strong>
            {trend ? <small>{trend}</small> : null}
        </div>
    )
}

function TopNav({active, onChange, theme, setTheme, loading, onRefresh}) {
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

function HeroMetrics({globalAvgRisk, allCheckinsLength, highRiskCount, sectorsLength}) {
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

function WelcomeStrip({onChange}) {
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

function SectorsGrid({sectors, collaborators}) {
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

function CollaboratorAnalyticsCard({analytics}) {
    if (!analytics) return null

    const score = Number(analytics.avgRiskScore || 0)
    const scorePct = (score * 100).toFixed(0)
    const level = getRiskLabel(score)

    const riskColor = score >= 0.8 ? '#dc2626' : score >= 0.55 ? '#ea580c' : score >= 0.25 ? '#d97706' : '#059669'
    const riskBg    = score >= 0.8 ? '#fee2e2' : score >= 0.55 ? '#ffedd5' : score >= 0.25 ? '#fef9c3' : '#dcfce7'
    const riskText  = score >= 0.8 ? '#991b1b' : score >= 0.55 ? '#9a3412' : score >= 0.25 ? '#854d0e' : '#166534'

    const signals  = Array.isArray(analytics.topSignals) ? analytics.topSignals : []
    const maxCount = signals.length ? Math.max(...signals.map(s => s.count)) : 1

    const lastDate = analytics.lastCheckInAt
        ? new Date(analytics.lastCheckInAt).toLocaleDateString('pt-BR', {day: '2-digit', month: 'short', year: 'numeric'})
        : null

    const initials = analytics.name
        ? analytics.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
        : '?'

    return (
        <div className="analytics-card">
            <div className="analytics-profile">
                <div className="analytics-avatar">{initials}</div>
                <div className="analytics-profile-info">
                    <strong>{analytics.name}</strong>
                    <span>{analytics.role}</span>
                    <div className="analytics-profile-meta">
                        <span className="sector-badge">{analytics.sector}</span>
                        {lastDate && <span className="analytics-last-checkin">Último check-in: {lastDate}</span>}
                    </div>
                </div>
            </div>

            <div className="analytics-metrics">
                <div className="analytics-metric-item">
                    <strong>{analytics.totalCheckIns ?? analytics.totalCheckins ?? 0}</strong>
                    <span>Check-ins</span>
                </div>
                <div className="analytics-metric-item">
                    <strong style={{color: riskColor}}>{scorePct}%</strong>
                    <span>Risco médio</span>
                    <small style={{background: riskBg, color: riskText, padding: '2px 8px', borderRadius: 999, fontSize: '0.72rem', fontWeight: 700, display: 'inline-block', marginTop: 4}}>{level}</small>
                </div>
                <div className="analytics-metric-item analytics-metric-bar">
                    <span className="analytics-bar-label">Índice de risco</span>
                    <div className="analytics-risk-bar-wrap">
                        <div className="analytics-risk-bar-fill" style={{width: `${scorePct}%`, background: riskColor}}></div>
                    </div>
                    <span className="analytics-bar-pct">{scorePct}%</span>
                </div>
            </div>

            {signals.length > 0 && (
                <div className="analytics-signals">
                    <span className="analytics-signals-label">Principais fatores de risco</span>
                    {signals.map((s, i) => (
                        <div key={i} className="analytics-signal-row">
                            <span className="analytics-signal-name">{RISK_FACTOR_LABELS[s.riskFactor] || s.riskFactor}</span>
                            <div className="analytics-signal-bar-wrap">
                                <div className="analytics-signal-bar-fill" style={{width: `${(s.count / maxCount) * 100}%`}}></div>
                            </div>
                            <span className="analytics-signal-count">{s.count}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

function CollaboratorsGrid({collaborators}) {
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

export default function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [activeTab, setActiveTab] = useState('dashboard')
    const [activeCadastroTab, setActiveCadastroTab] = useState('setores')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [sectors, setSectors] = useState([])
    const [collaborators, setCollaborators] = useState([])
    const [allCheckins, setAllCheckins] = useState([])

    const [sectorForm, setSectorForm] = useState(initialSector)
    const [collaboratorForm, setCollaboratorForm] = useState(initialCollaborator)
    const [checkinForm, setCheckinForm] = useState(initialCheckin)

    const [selectedSectorId, setSelectedSectorId] = useState('')
    const [selectedCollaboratorId, setSelectedCollaboratorId] = useState('')
    const [riskFactor, setRiskFactor] = useState('sobrecarga')

    const [lastCheckin, setLastCheckin] = useState(null)
    const [collaboratorAnalytics, setCollaboratorAnalytics] = useState(null)
    const [history, setHistory] = useState(null)
    const [sectorAnalytics, setSectorAnalytics] = useState(null)
    const [dashboard, setDashboard] = useState(null)
    const [inventory, setInventory] = useState(null)
    const [actionPlan, setActionPlan] = useState(null)
    const [evidences, setEvidences] = useState(null)
    const [lastRecommendation, setLastRecommendation] = useState('')
    const [currentQuestion] = useState(() => getRandomQuestion())
    const [selectedMood, setSelectedMood] = useState(null)
    const [theme, setTheme] = useState('light')

    const selectedSector = useMemo(
        () => sectors.find((item) => String(item.id) === String(selectedSectorId)),
        [sectors, selectedSectorId]
    )

    const selectedCollaborator = useMemo(
        () => collaborators.find((item) => String(item.id) === String(selectedCollaboratorId)),
        [collaborators, selectedCollaboratorId]
    )

    async function safeRun(fn, successMessage) {
        try {
            setLoading(true)
            setError('')
            setSuccess('')
            await fn()
            if (successMessage) setSuccess(successMessage)
        } catch (err) {
            setError(err.message || 'Erro inesperado')
        } finally {
            setLoading(false)
        }
    }

    async function loadBase(showMessage = false) {
        await safeRun(async () => {
            const [sectorData, collaboratorData] = await Promise.all([
                getJson('/api/sectors'),
                getJson('/api/collaborators')
            ])

            const sectorsArray = Array.isArray(sectorData) ? sectorData : []
            const collaboratorsArray = Array.isArray(collaboratorData) ? collaboratorData : []

            setSectors(sectorsArray)
            setCollaborators(collaboratorsArray)

            if (!selectedSectorId && sectorsArray[0]?.id) {
                setSelectedSectorId(String(sectorsArray[0].id))
            }

            if (!selectedCollaboratorId && collaboratorsArray[0]?.id) {
                setSelectedCollaboratorId(String(collaboratorsArray[0].id))
            }

            const histories = await Promise.all(
                collaboratorsArray.map(async (collaborator) => {
                    try {
                        const items = await getJson(`/api/checkins/collaborators/${collaborator.id}`)
                        return Array.isArray(items)
                            ? items.map((x) => ({...x, collaborator, collaboratorId: x.collaboratorId ?? collaborator.id}))
                            : []
                    } catch {
                        return []
                    }
                })
            )

            setAllCheckins(histories.flat())
        }, showMessage ? 'Dados atualizados.' : '')
    }

    useEffect(() => { loadBase() }, [])

    async function createSector(e) {
        e.preventDefault()
        await safeRun(async () => {
            await postJson('/api/sectors', sectorForm)
            setSectorForm(initialSector)
            await loadBase()
        }, 'Setor criado com sucesso.')
    }

    async function createCollaborator(e) {
        e.preventDefault()
        await safeRun(async () => {
            await postJson('/api/collaborators', {
                ...collaboratorForm,
                sectorId: Number(collaboratorForm.sectorId)
            })
            setCollaboratorForm(initialCollaborator)
            await loadBase()
        }, 'Colaborador criado com sucesso.')
    }

    async function createCheckin(e) {
        e.preventDefault()
        await safeRun(async () => {
            const textAnswer = checkinForm.answer?.trim()
            const emojiAnswer = selectedMood ? `Check-in por emoji: ${selectedMood.text}` : ''
            let finalAnswer = ''
            if (emojiAnswer && textAnswer) {
                finalAnswer = `${emojiAnswer}. Complemento: ${textAnswer}`
            } else if (emojiAnswer) {
                finalAnswer = emojiAnswer
            } else {
                finalAnswer = textAnswer
            }
            if (!finalAnswer) throw new Error('Selecione um emoji ou escreva uma resposta.')
            const result = await postJson('/api/checkins', {
                collaboratorId: Number(checkinForm.collaboratorId),
                question: currentQuestion?.text,
                answer: finalAnswer
            })
            setLastCheckin(result)
            setLastRecommendation(getRecommendation(result?.riskScore))
            setCheckinForm(initialCheckin)
            setSelectedMood(null)
            await loadBase()
        }, 'Check-in enviado com sucesso.')
    }

    async function loadCollaboratorData() {
        if (!selectedCollaboratorId) return
        await safeRun(async () => {
            const [analytics, checkins] = await Promise.all([
                getJson(`/api/analytics/collaborators/${selectedCollaboratorId}`),
                getJson(`/api/checkins/collaborators/${selectedCollaboratorId}`)
            ])
            setCollaboratorAnalytics(analytics)
            setHistory(checkins)
        }, 'Analytics do colaborador carregado.')
    }

    async function loadSectorData() {
        if (!selectedSectorId) return
        await safeRun(async () => {
            const [analytics, dashboardData, inventoryData] = await Promise.all([
                getJson(`/api/analytics/sectors/${selectedSectorId}`),
                getJson(`/api/nr1/sectors/${selectedSectorId}/dashboard`),
                getJson(`/api/nr1/sectors/${selectedSectorId}/inventory`)
            ])
            setSectorAnalytics(analytics)
            setDashboard(dashboardData)
            setInventory(inventoryData)
        }, 'Dados do setor carregados.')
    }

    async function generateActionPlan() {
        if (!selectedSectorId) return
        await safeRun(async () => {
            const result = await postJson(`/api/nr1/sectors/${selectedSectorId}/action-plan`)
            setActionPlan(result)
        }, 'Plano de ação gerado.')
    }

    async function loadEvidences() {
        if (!selectedSectorId) return
        await safeRun(async () => {
            const result = await getJson(
                `/api/nr1/sectors/${selectedSectorId}/evidences?riskFactor=${encodeURIComponent(riskFactor)}`
            )
            setEvidences(result)
        }, 'Evidências carregadas.')
    }

    const sectorChartData = useMemo(() => {
        return sectors.map((sector) => {
            const sectorCollaborators = collaborators.filter(
                (c) => Number(c.sectorId) === Number(sector.id)
            )
            const ids = new Set(sectorCollaborators.map((c) => Number(c.id)))
            const sectorCheckins = allCheckins.filter((item) => {
                const collaboratorId = item.collaboratorId ?? item.collaborator?.id ?? item.collaborator?.Id
                return ids.has(Number(collaboratorId))
            })
            const avgScore = sectorCheckins.length
                ? sectorCheckins.reduce((acc, item) => acc + Number(item.riskScore || 0), 0) / sectorCheckins.length
                : 0
            return {
                name: sector.name,
                colaboradores: sectorCollaborators.length,
                checkins: sectorCheckins.length,
                riscoMedioPct: Number((avgScore * 100).toFixed(1))
            }
        })
    }, [sectors, collaborators, allCheckins])

    const riskFactorData = useMemo(() => {
        const counts = {}
        allCheckins.forEach((item) => {
            const rawFactor = item.dominantRiskFactor || 'nao_classificado'
            const factor = RISK_FACTOR_LABELS[rawFactor] || rawFactor
            counts[factor] = (counts[factor] || 0) + 1
        })
        return Object.entries(counts).map(([name, value]) => ({name, value}))
    }, [allCheckins])

    const trendData = useMemo(() => {
        const counts = {}
        allCheckins.forEach((item) => {
            const date = item.createdAt ? new Date(item.createdAt) : new Date()
            const key = `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`
            counts[key] = (counts[key] || 0) + 1
        })
        return Object.entries(counts)
            .map(([date, total]) => ({date, total}))
            .sort((a, b) => {
                const [da, ma] = a.date.split('/').map(Number)
                const [db, mb] = b.date.split('/').map(Number)
                return ma === mb ? da - db : ma - mb
            })
            .slice(-12)
    }, [allCheckins])

    const highRiskCount = useMemo(
        () => allCheckins.filter((item) => riskToNumber(item.riskLevel, item.riskScore) >= 3).length,
        [allCheckins]
    )

    const globalAvgRisk = useMemo(() => {
        if (!allCheckins.length) return '0.00'
        return (
            allCheckins.reduce((acc, item) => acc + Number(item.riskScore || 0), 0) / allCheckins.length
        ).toFixed(2)
    }, [allCheckins])

    if (!isLoggedIn) {
        return <LandingPage onLogin={() => setIsLoggedIn(true)} />
    }

    return (
        <div className={`page theme-${theme}`}>
            <TopNav
                active={activeTab}
                onChange={setActiveTab}
                theme={theme}
                setTheme={setTheme}
                loading={loading}
                onRefresh={() => loadBase(true)}
            />

            <header className="hero-pro">
                <div className="hero-left">
                    <div className="hero-badge">
                        Startup One • MindShield • NR-1 Compliance
                    </div>
                    <h1>Gestão inteligente de risco psicossocial</h1>
                    <p className="hero-sub">
                        Transforme percepções subjetivas em indicadores mensuráveis,
                        antecipando riscos e garantindo conformidade com a NR-1.
                    </p>
                    <div className="hero-highlights">
                        <span>✔ IA explicável (XAI)</span>
                        <span>✔ Monitoramento contínuo</span>
                        <span>✔ Ação preventiva</span>
                    </div>
                </div>
                <HeroMetrics
                    globalAvgRisk={Number(globalAvgRisk)}
                    allCheckinsLength={allCheckins.length}
                    highRiskCount={highRiskCount}
                    sectorsLength={sectors.length}
                />
            </header>

            {error ? <div className="banner error">{error}</div> : null}
            {success ? <div className="banner success">{success}</div> : null}

            <WelcomeStrip onChange={setActiveTab} />

            {activeTab === 'dashboard' && (
                <>
                    <section className="grid-2">
                        <Card title="Risco médio por setor" subtitle="Comparativo visual para apresentação." className="chart-card">
                            <div className="chart-wrap">
                                <ResponsiveContainer width="100%" height={320}>
                                    <BarChart data={sectorChartData}>
                                        <CartesianGrid strokeDasharray="3 3"/>
                                        <XAxis dataKey="name"/>
                                        <YAxis yAxisId="left" domain={[0, 100]}/>
                                        <YAxis yAxisId="right" orientation="right" allowDecimals={false}/>
                                        <Tooltip/>
                                        <Legend/>
                                        <Bar yAxisId="left" dataKey="riscoMedioPct" name="Risco médio (%)" fill="#2563eb" radius={[8, 8, 0, 0]}/>
                                        <Bar yAxisId="right" dataKey="checkins" name="Check-ins" fill="#7c3aed" radius={[8, 8, 0, 0]}/>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>

                        <Card title="Distribuição por fator de risco" subtitle="Leitura executiva do perfil de risco." className="chart-card">
                            <div className="chart-wrap">
                                <ResponsiveContainer width="100%" height={320}>
                                    <PieChart>
                                        <Pie data={riskFactorData} dataKey="value" nameKey="name" outerRadius={110} innerRadius={58} paddingAngle={4}>
                                            {riskFactorData.map((entry, index) => (
                                                <Cell key={entry.name} fill={COLORS[index % COLORS.length]}/>
                                            ))}
                                        </Pie>
                                        <Tooltip/>
                                        <Legend/>
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>
                    </section>

                    <section className="grid-2">
                        <Card title="Evolução de check-ins no período" subtitle="Tendência dos registros recentes." className="chart-card">
                            <div className="chart-wrap">
                                <ResponsiveContainer width="100%" height={280}>
                                    <LineChart data={trendData}>
                                        <CartesianGrid strokeDasharray="3 3"/>
                                        <XAxis dataKey="date"/>
                                        <YAxis allowDecimals={false}/>
                                        <Tooltip/>
                                        <Line type="monotone" dataKey="total" stroke="#dc2626" strokeWidth={3}/>
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>

                        <Card title="Resumo executivo" subtitle="Mensagem que vende o produto para empresa e investidor.">
                            <div className="summary-list">
                                <div className="summary-item">
                                    <strong>Compliance</strong>
                                    <p>Transforma relatos subjetivos em indicadores acionáveis para suporte à NR-1.</p>
                                </div>
                                <div className="summary-item">
                                    <strong>Prevenção</strong>
                                    <p>Ajuda a identificar concentração de risco antes do problema virar passivo.</p>
                                </div>
                                <div className="summary-item">
                                    <strong>Escala</strong>
                                    <p>Permite acompanhar múltiplos setores com IA local e banco vetorial.</p>
                                </div>
                            </div>
                        </Card>
                    </section>
                </>
            )}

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

            {activeTab === 'checkins' && (
                <section className="grid-2">
                    <Card title="Registrar check-in emocional" subtitle="Resposta rápida por emoji ou texto livre.">
                        <form className="stack" onSubmit={createCheckin}>
                            <label>
                                Colaborador
                                <select
                                    value={checkinForm.collaboratorId}
                                    onChange={(e) => setCheckinForm((s) => ({...s, collaboratorId: e.target.value}))}
                                >
                                    <option value="">Selecione</option>
                                    {collaborators.map((collaborator) => (
                                        <option key={collaborator.id} value={collaborator.id}>
                                            {collaborator.id} • {collaborator.name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <div className="question-box">
                                <span className="question-label">Pergunta do dia</span>
                                <strong>{currentQuestion?.text}</strong>
                            </div>

                            <div className="privacy-note">
                                🔒 Suas respostas são tratadas com foco em privacidade e utilizadas para identificar padrões agregados de risco psicossocial.
                            </div>

                            <div className="mood-selector">
                                {MOOD_OPTIONS.map((mood) => (
                                    <button
                                        key={mood.label}
                                        type="button"
                                        className={selectedMood?.label === mood.label ? 'mood active' : 'mood'}
                                        onClick={() => setSelectedMood(mood)}
                                    >
                                        <span className="mood-emoji">{mood.emoji}</span>
                                        <small>{mood.label}</small>
                                    </button>
                                ))}
                            </div>

                            <div className="ethics-note">
                                ⚖️ O objetivo da plataforma é prevenção e cuidado. Os dados não devem ser utilizados para avaliação de desempenho individual.
                            </div>

                            <label>
                                Complemento opcional
                                <textarea
                                    value={checkinForm.answer}
                                    onChange={(e) => setCheckinForm((s) => ({...s, answer: e.target.value}))}
                                    placeholder="Se quiser, descreva melhor como está se sentindo..."
                                />
                            </label>

                            <button className="primary" disabled={!checkinForm.collaboratorId || loading}>
                                Enviar check-in
                            </button>
                        </form>
                    </Card>

                    <Card title="Resultado do último check-in" subtitle="Feedback imediato para o colaborador.">
                        {lastCheckin ? (
                            <pre className="json-view">{JSON.stringify(lastCheckin, null, 2)}</pre>
                        ) : (
                            <div className="empty-state">Envie um check-in para ver o resultado.</div>
                        )}

                        {lastRecommendation ? (
                            <div className="recommendation-box">
                                <strong>💡 Recomendação personalizada</strong>
                                <p>{lastRecommendation}</p>
                            </div>
                        ) : (
                            <div className="empty-state">
                                Envie um check-in para visualizar uma recomendação personalizada.
                            </div>
                        )}
                    </Card>
                </section>
            )}

            {activeTab === 'analytics' && (
                <section className="grid-2">
                    <Card title="Analytics por colaborador" subtitle="Visão individual com histórico e consolidação.">
                        <div className="stack">
                            <label>
                                Colaborador
                                <select value={selectedCollaboratorId} onChange={(e) => setSelectedCollaboratorId(e.target.value)}>
                                    <option value="">Selecione</option>
                                    {collaborators.map((collaborator) => (
                                        <option key={collaborator.id} value={collaborator.id}>
                                            {collaborator.id} • {collaborator.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <button className="primary" onClick={loadCollaboratorData} disabled={!selectedCollaboratorId || loading}>
                                Carregar analytics
                            </button>
                        </div>

                        {collaboratorAnalytics
                            ? <CollaboratorAnalyticsCard analytics={collaboratorAnalytics}/>
                            : selectedCollaborator && (
                                <div className="analytics-empty-state">
                                    <div className="analytics-avatar" style={{margin: '0 auto 10px'}}>{selectedCollaborator.name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase()}</div>
                                    <strong>{selectedCollaborator.name}</strong>
                                    <span>Clique em "Carregar analytics" para ver os dados</span>
                                </div>
                            )
                        }
                    </Card>

                    <Card title="Histórico do colaborador" subtitle="Linha do tempo útil para apresentação.">
                        {Array.isArray(history) && history.length > 0 ? (
                            <div className="history-list">
                                {history.map((item, index) => (
                                    <article key={index} className="history-item">
                                        <div className="history-top">
                                            <strong>{item.question || 'Pergunta não informada'}</strong>
                                            <span className="pill">{item.riskLevel || 'Sem nível'}</span>
                                        </div>
                                        <p>{item.answer}</p>
                                        <small>Fator dominante: {RISK_FACTOR_LABELS[item.dominantRiskFactor] || item.dominantRiskFactor || 'N/A'}</small>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">Carregue os analytics do colaborador para exibir o histórico.</div>
                        )}
                    </Card>
                </section>
            )}

            {activeTab === 'nr1' && (
                <section className="grid-2">
                    <Card title="Painel NR-1 por setor" subtitle="Conecta risco psicossocial à visão executiva e de compliance.">
                        <div className="stack">
                            <label>
                                Setor
                                <select value={selectedSectorId} onChange={(e) => setSelectedSectorId(e.target.value)}>
                                    <option value="">Selecione</option>
                                    {sectors.map((sector) => (
                                        <option key={sector.id} value={sector.id}>
                                            {sector.id} • {sector.name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <div className="button-row">
                                <button className="primary" onClick={loadSectorData} disabled={!selectedSectorId || loading}>
                                    Carregar dashboard
                                </button>
                                <button className="secondary" onClick={generateActionPlan} disabled={!selectedSectorId || loading}>
                                    Gerar plano de ação
                                </button>
                            </div>

                            <div className="button-row">
                                <input
                                    value={riskFactor}
                                    onChange={(e) => setRiskFactor(e.target.value)}
                                    placeholder="sobrecarga"
                                />
                                <button className="secondary" onClick={loadEvidences} disabled={!selectedSectorId || loading}>
                                    Buscar evidências
                                </button>
                            </div>
                        </div>

                        <div className="stats-grid inner">
                            <Metric label="Setor" value={selectedSector?.name || dashboard?.sector || dashboard?.sectorName}/>
                            <Metric label="Risco médio" value={sectorAnalytics?.avgRiskScore}/>
                            <Metric label="Check-ins" value={sectorAnalytics?.totalCheckIns}/>
                            <Metric label="Alta criticidade" value={sectorAnalytics?.highRiskCount}/>
                        </div>
                    </Card>

                    <Card title="Dashboard NR-1" subtitle="Visão consolidada para gestão e auditoria.">
                        <NR1Dashboard dashboard={dashboard}/>
                    </Card>

                    <Card title="Inventário preliminar" subtitle="Base para gestão de riscos ocupacionais.">
                        <NR1Inventory inventory={inventory}/>
                    </Card>

                    <Card title="Plano de ação e evidências" subtitle="Mostra que o sistema vai além da análise.">
                        <NR1ActionPlan actionPlan={actionPlan} evidences={evidences}/>
                    </Card>
                </section>
            )}
        </div>
    )
}
