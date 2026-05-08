import {useState, useEffect} from 'react'

const SLIDES = [
    {
        url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1400&q=80',
        tag: 'Movimento',
        title: 'Ative seu corpo,\nlibere sua mente',
        subtitle: 'Pequenas pausas ativas ao longo do dia reduzem o risco de doenças crônicas em até 35% e elevam o bem-estar emocional.'
    },
    {
        url: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1400&q=80',
        tag: 'Nutrição',
        title: 'Você é o que\nvocê come',
        subtitle: 'Uma alimentação colorida e equilibrada sustenta energia, concentração e saúde mental ao longo de todo o dia.'
    },
    {
        url: 'https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&w=1400&q=80',
        tag: 'Mindfulness',
        title: 'Mente em foco,\nvida em equilíbrio',
        subtitle: '10 minutos de atenção plena por dia reduzem sintomas de ansiedade, aumentam o foco e melhoram relações interpessoais.'
    },
    {
        url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=80',
        tag: 'Natureza',
        title: 'Reconecte-se com\no essencial',
        subtitle: 'Contato com ambientes naturais reduz cortisol, melhora humor e aumenta criatividade e produtividade no trabalho.'
    }
]

const HEALTH_SECTIONS = [
    {
        icon: '🏃',
        title: 'Esporte & Movimento',
        color: '#2563eb',
        bg: '#eff6ff',
        border: '#bfdbfe',
        tips: [
            'Caminhe 30 minutos por dia — reduz risco cardiovascular e melhora o humor',
            'Alongamentos de 5 min antes de dormir melhoram a qualidade do sono',
            'Suba escadas: simples, gratuito e mais eficaz do que parece',
            'Treino de força 2x por semana protege ossos e aumenta metabolismo'
        ]
    },
    {
        icon: '🥗',
        title: 'Alimentação Saudável',
        color: '#059669',
        bg: '#f0fdf4',
        border: '#bbf7d0',
        tips: [
            'Hidrate-se: 2L de água por dia melhora concentração e disposição',
            'Prefira alimentos integrais — mais fibra, mais saciedade, mais energia',
            'Inclua legumes coloridos no prato: cada cor traz nutrientes únicos',
            'Reduza açúcar refinado: estabiliza energia e humor ao longo do dia'
        ]
    },
    {
        icon: '🧘',
        title: 'Mindfulness & Mental',
        color: '#7c3aed',
        bg: '#f5f3ff',
        border: '#ddd6fe',
        tips: [
            'Respire fundo 3x ao sentir estresse — ativa o sistema nervoso parassimpático',
            'Journaling de 5 min pela manhã organiza pensamentos e reduz ansiedade',
            'Desconecte do celular 1h antes de dormir para um sono mais profundo',
            'Pratique gratidão diária: 3 coisas boas por dia mudam sua perspectiva'
        ]
    }
]

export default function LandingPage({onLogin}) {
    const [current, setCurrent] = useState(0)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loginError, setLoginError] = useState('')
    const [transitioning, setTransitioning] = useState(false)

    useEffect(() => {
        const timer = setInterval(() => {
            setTransitioning(true)
            setTimeout(() => {
                setCurrent(prev => (prev + 1) % SLIDES.length)
                setTransitioning(false)
            }, 400)
        }, 5000)
        return () => clearInterval(timer)
    }, [])

    function goTo(i) {
        if (i === current) return
        setTransitioning(true)
        setTimeout(() => {
            setCurrent(i)
            setTransitioning(false)
        }, 300)
    }

    function handleLogin(e) {
        e.preventDefault()
        if (!email || !password) {
            setLoginError('Preencha e-mail e senha.')
            return
        }
        onLogin()
    }

    const slide = SLIDES[current]

    return (
        <div className="landing">
            {/* ── Carousel hero ── */}
            <div className="landing-hero">
                <div
                    className={`landing-bg ${transitioning ? 'fade-out' : 'fade-in'}`}
                    style={{backgroundImage: `url(${slide.url})`}}
                />
                <div className="landing-overlay" />

                {/* Brand */}
                <div className="landing-brand">
                    <span className="landing-brand-logo">🛡️ MindShield</span>
                    <span className="landing-brand-tagline">Saúde psicossocial no trabalho</span>
                </div>

                {/* Slide content */}
                <div className={`landing-slide-content ${transitioning ? 'fade-out' : 'fade-in'}`}>
                    <span className="landing-slide-tag">{slide.tag}</span>
                    <h1>{slide.title}</h1>
                    <p>{slide.subtitle}</p>
                </div>

                {/* Dots */}
                <div className="landing-dots">
                    {SLIDES.map((_, i) => (
                        <button
                            key={i}
                            className={`landing-dot ${i === current ? 'active' : ''}`}
                            onClick={() => goTo(i)}
                        />
                    ))}
                </div>

                {/* Login card */}
                <div className="landing-login-card">
                    <div className="landing-login-header">
                        <span className="landing-login-logo">🛡️</span>
                        <div>
                            <strong>Acesso à plataforma</strong>
                            <span>MindShield · Gestores</span>
                        </div>
                    </div>
                    <form className="landing-login-form" onSubmit={handleLogin}>
                        <div className="landing-field">
                            <label>E-mail</label>
                            <input
                                type="email"
                                placeholder="gestor@empresa.com"
                                value={email}
                                onChange={e => {setEmail(e.target.value); setLoginError('')}}
                                className="landing-input"
                            />
                        </div>
                        <div className="landing-field">
                            <label>Senha</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={e => {setPassword(e.target.value); setLoginError('')}}
                                className="landing-input"
                            />
                        </div>
                        {loginError && <span className="landing-login-error">{loginError}</span>}
                        <button type="submit" className="landing-login-btn">
                            Entrar no painel →
                        </button>
                        <span className="landing-login-hint">Use qualquer e-mail e senha para acessar</span>
                    </form>
                </div>
            </div>

            {/* ── Health content ── */}
            <div className="landing-content">
                <div className="landing-content-header">
                    <span className="landing-content-eyebrow">Bem-estar corporativo</span>
                    <h2>Pequenos hábitos, grandes transformações</h2>
                    <p>Cuide da sua saúde física e mental com dicas práticas para o dia a dia profissional</p>
                </div>

                <div className="landing-sections">
                    {HEALTH_SECTIONS.map(section => (
                        <div
                            key={section.title}
                            className="landing-section-card"
                            style={{'--sc': section.color, '--sb': section.bg, '--sbd': section.border}}
                        >
                            <div className="landing-section-icon">{section.icon}</div>
                            <h3>{section.title}</h3>
                            <ul className="landing-tips">
                                {section.tips.map((tip, i) => (
                                    <li key={i}>{tip}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="landing-cta">
                    <div className="landing-cta-text">
                        <strong>Monitore o bem-estar da sua equipe com IA</strong>
                        <span>MindShield transforma percepções em indicadores acionáveis para gestores e RH</span>
                    </div>
                    <button className="landing-cta-btn" onClick={onLogin}>
                        Acessar o painel →
                    </button>
                </div>

                <footer className="landing-footer">
                    <span>🛡️ MindShield · Plataforma de análise de riscos psicossociais · NR-1 Compliance · Startup One</span>
                </footer>
            </div>
        </div>
    )
}
