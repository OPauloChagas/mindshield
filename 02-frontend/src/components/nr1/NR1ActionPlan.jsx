function formatDate(iso) {
    if (!iso) return '—'
    const d = new Date(iso)
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

function StatusPill({ status }) {
    const s = String(status || '').toLowerCase()
    let cls = 'pill'
    let label = status
    if (s === 'pendente') { cls = 'pill-pendente'; label = 'Pendente' }
    else if (s.includes('andamento')) { cls = 'pill-andamento'; label = 'Em andamento' }
    else if (s.includes('conclu')) { cls = 'pill-concluido'; label = 'Concluído' }
    return <span className={cls}>{label}</span>
}

export default function NR1ActionPlan({ actionPlan, evidences }) {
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