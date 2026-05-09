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
    if (trend === 'alta') return <span className="trend-indicator trend-alta">↑ Alta</span>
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
                                    <div
                                        className="risk-bar-fill"
                                        style={{
                                            width: `${Math.round(risk.avgRisk * 100)}%`,
                                            background: BAR_COLOR[risk.level] ?? '#94a3b8',
                                        }}
                                    />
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