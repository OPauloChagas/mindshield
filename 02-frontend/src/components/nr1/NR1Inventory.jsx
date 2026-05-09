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
                <p style={{ margin: '4px 0 0', color: '#334155', fontSize: '0.9rem' }}>
                    {inventory.processEnvironment}
                </p>
            </div>

            {inventory.activities?.length > 0 && (
                <div>
                    <div className="nr1-section-label">Atividades monitoradas</div>
                    <div className="activity-tags">
                        {inventory.activities.map((a, i) => (
                            <span key={i} className="activity-tag">{a}</span>
                        ))}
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