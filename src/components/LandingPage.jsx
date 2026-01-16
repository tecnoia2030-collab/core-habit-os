import React from 'react';
import {
    Activity,
    Shield,
    Zap,
    BarChart3,
    Globe,
    Lock,
    Check,
    ArrowRight,
    Monitor,
    Calendar
} from 'lucide-react';
import './LandingPage.css';

const LandingPage = ({ onGetStarted, t, lang }) => {
    const currentYear = new Date().getFullYear();

    const features = [
        {
            icon: <BarChart3 size={24} />,
            title: lang === 'es' ? 'Analíticas Avanzadas' : 'Advanced Analytics',
            description: lang === 'es'
                ? 'Visualiza tu progreso con gráficos de alto rendimiento y métricas en tiempo real.'
                : 'Visualize your progress with high-performance charts and real-time metrics.'
        },
        {
            icon: <Lock size={24} />,
            title: lang === 'es' ? 'Privacidad Local-First' : 'Local-First Privacy',
            description: lang === 'es'
                ? 'Tus datos nunca salen de tu dispositivo. Usamos IndexedDB para máxima seguridad.'
                : 'Your data never leaves your device. We use IndexedDB for maximum security.'
        },
        {
            icon: <Monitor size={24} />,
            title: lang === 'es' ? 'Instalable en Windows' : 'Installable on Windows',
            description: lang === 'es'
                ? 'Experiencia nativa con soporte PWA. Accede desde tu barra de tareas instantáneamente.'
                : 'Native experience with PWA support. Access from your taskbar instantly.'
        },
        {
            icon: <Calendar size={24} />,
            title: lang === 'es' ? 'Multianual' : 'Multi-Year Support',
            description: lang === 'es'
                ? 'Planifica a largo plazo. Navega entre años sin perder ni un solo dato.'
                : 'Plan for the long term. Navigate between years without losing a single data point.'
        }
    ];

    return (
        <div className="lp-container">
            <div className="lp-bg-grid"></div>
            <div className="lp-glow-sphere" style={{ top: '-10%', left: '-10%' }}></div>
            <div className="lp-glow-sphere" style={{ bottom: '10%', right: '-10%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)' }}></div>

            <nav className="lp-nav">
                <div className="lp-logo">
                    <Activity color="var(--lp-neon-blue)" />
                    <span className="gradient-text-lp">CORE_HABIT_OS</span>
                </div>
                <div className="lp-nav-links">
                    <a href="#features" className="lp-nav-link">{lang === 'es' ? 'Funciones' : 'Features'}</a>
                    <a href="#pricing" className="lp-nav-link">{lang === 'es' ? 'Precios' : 'Pricing'}</a>
                    <button className="lp-btn-primary" onClick={onGetStarted} style={{ padding: '10px 24px' }}>
                        {lang === 'es' ? 'Entrar' : 'Sign In'}
                    </button>
                </div>
            </nav>

            <header className="lp-hero">
                <div className="lp-badge">SYSTEM_v2.0_READY</div>
                <h1 className="gradient-text-lp">
                    {lang === 'es' ? 'Domina tus hábitos con precisión quirúrgica' : 'Master your habits with surgical precision'}
                </h1>
                <p>
                    {lang === 'es'
                        ? 'El OS definitivo para optimizar tu rendimiento diario. Privado, rápido y bellamente diseñado.'
                        : 'The ultimate OS to optimize your daily performance. Private, fast, and beautifully designed.'}
                </p>
                <div className="lp-cta-group">
                    <button className="lp-btn-primary" onClick={onGetStarted}>
                        {lang === 'es' ? 'Empezar ahora' : 'Get Started Now'} <ArrowRight size={18} style={{ marginLeft: 8 }} />
                    </button>
                    <button className="lp-btn-secondary" onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}>
                        {lang === 'es' ? 'Ver funciones' : 'View Features'}
                    </button>
                </div>
            </header>

            <section id="features" className="lp-section">
                <div className="lp-section-header">
                    <div className="lp-badge">{lang === 'es' ? 'CAPACIDADES' : 'CAPABILITIES'}</div>
                    <h2>{lang === 'es' ? 'Ingeniería para el Éxito' : 'Engineered for Success'}</h2>
                </div>
                <div className="lp-features-grid">
                    {features.map((f, i) => (
                        <div key={i} className="lp-feature-card">
                            <div className="lp-feature-icon">{f.icon}</div>
                            <h3>{f.title}</h3>
                            <p>{f.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section id="pricing" className="lp-section" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <div className="lp-section-header">
                    <div className="lp-badge">{lang === 'es' ? 'PRECIOS' : 'PRICING'}</div>
                    <h2>{lang === 'es' ? 'Elige tu Nivel de Poder' : 'Choose Your Power Level'}</h2>
                </div>
                <div className="lp-pricing-grid">
                    <div className="lp-price-card">
                        <h3>Standard</h3>
                        <div className="lp-price-amount">$0<span>/mo</span></div>
                        <ul className="lp-price-features">
                            <li><Check size={18} color="var(--lp-neon-blue)" /> {lang === 'es' ? 'Hábitos Ilimitados' : 'Unlimited Habits'}</li>
                            <li><Check size={18} color="var(--lp-neon-blue)" /> {lang === 'es' ? 'Dashboard Básico' : 'Basic Dashboard'}</li>
                            <li><Check size={18} color="var(--lp-neon-blue)" /> {lang === 'es' ? 'Soporte PWA' : 'PWA Support'}</li>
                        </ul>
                        <button className="lp-btn-secondary" style={{ width: '100%' }} onClick={onGetStarted}>
                            {lang === 'es' ? 'Probar gratis' : 'Try Free'}
                        </button>
                    </div>
                    <div className="lp-price-card featured">
                        <h3>Professional</h3>
                        <div className="lp-price-amount">$19<span>/mo</span></div>
                        <ul className="lp-price-features">
                            <li><Check size={18} color="var(--lp-neon-blue)" /> {lang === 'es' ? 'Todo en Standard' : 'Everything in Standard'}</li>
                            <li><Check size={18} color="var(--lp-neon-blue)" /> {lang === 'es' ? 'Analíticas Avanzadas' : 'Advanced Analytics'}</li>
                            <li><Check size={18} color="var(--lp-neon-blue)" /> {lang === 'es' ? 'Soporte Multianual' : 'Multi-Year Support'}</li>
                            <li><Check size={18} color="var(--lp-neon-blue)" /> {lang === 'es' ? 'Exportación de Datos' : 'Data Export'}</li>
                        </ul>
                        <button className="lp-btn-primary" style={{ width: '100%' }} onClick={onGetStarted}>
                            {lang === 'es' ? 'Obtener Pro' : 'Get Pro'}
                        </button>
                    </div>
                </div>
            </section>

            <footer className="lp-section" style={{ padding: '60px 80px', borderTop: '1px solid var(--lp-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="lp-logo">
                        <Activity color="var(--lp-neon-blue)" />
                        <span className="gradient-text-lp">CORE_HABIT_OS</span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--lp-text-secondary)' }}>
                        © {currentYear} CORE_HABIT_OS. {lang === 'es' ? 'Privacidad primero.' : 'Privacy first.'}
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
