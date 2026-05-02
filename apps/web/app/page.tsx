export default function Home() {
  return (
    <div style={{ minHeight: '100vh' }}>
      {/* ─── Navbar ─── */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 48px', borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(10, 10, 15, 0.8)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.5rem' }}>🔍</span>
          <span style={{ fontSize: '1.25rem', fontWeight: 700 }} className="gradient-text">CodeLens AI</span>
        </div>
        <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
          <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.2s' }}>Features</a>
          <a href="#how-it-works" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>How It Works</a>
          <a href="#pricing" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Pricing</a>
          <a href="/dashboard" className="btn-primary" style={{ padding: '10px 24px', fontSize: '0.85rem' }}>Dashboard →</a>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '120px 24px 80px', maxWidth: '900px', margin: '0 auto',
      }}>
        <div className="animate-fade-in" style={{
          display: 'inline-flex', padding: '6px 16px', borderRadius: '999px', marginBottom: '24px',
          background: 'rgba(108, 92, 231, 0.1)', border: '1px solid rgba(108, 92, 231, 0.25)',
          fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 500,
        }}>
          ✨ AI-Powered Code Reviews in Seconds
        </div>

        <h1 className="animate-fade-in" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px' }}>
          Catch Bugs Before <br />
          <span className="gradient-text">Your Teammates Do</span>
        </h1>

        <p className="animate-fade-in" style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: 1.7, marginBottom: '40px' }}>
          CodeLens AI automatically reviews every pull request — finding security holes, bugs, and code smells before human review. Install once, improve every PR.
        </p>

        <div className="animate-slide-up" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <a href="https://github.com/apps" className="btn-primary" style={{ fontSize: '1rem', padding: '14px 36px' }}>
            ⚡ Install on GitHub
          </a>
          <a href="/dashboard" className="btn-secondary" style={{ fontSize: '1rem', padding: '14px 36px' }}>
            View Demo Dashboard
          </a>
        </div>

        {/* Hero stats */}
        <div className="animate-slide-up" style={{ display: 'flex', gap: '48px', marginTop: '72px' }}>
          {[
            { value: '< 60s', label: 'Review Time' },
            { value: '10', label: 'Built-in Rules' },
            { value: '$0', label: 'To Start' },
          ].map((stat) => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div className="gradient-text" style={{ fontSize: '2rem', fontWeight: 800 }}>{stat.value}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Features ─── */}
      <section id="features" style={{ padding: '80px 48px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 700, marginBottom: '12px' }}>
          What It <span className="gradient-text">Catches</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '56px', fontSize: '1.05rem' }}>
          10 built-in rules + AI-powered deep analysis
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {[
            { icon: '🔴', title: 'Security Vulnerabilities', desc: 'Hardcoded secrets, API keys, SQL injection patterns, and exposed credentials.', badge: 'Critical' },
            { icon: '🐛', title: 'Logical Bugs', desc: 'Empty catch blocks, missing error handling in async code, edge cases.', badge: 'Bug' },
            { icon: '🤖', title: 'AI Deep Review', desc: 'LLM-powered analysis catches subtle logic errors and incorrect assumptions.', badge: 'AI' },
            { icon: '📏', title: 'Code Quality', desc: 'Large functions, unused imports, debug statements left in production code.', badge: 'Style' },
            { icon: '🔗', title: 'Hardcoded Values', desc: 'URLs, IP addresses, and configuration that should be environment variables.', badge: 'Warning' },
            { icon: '📋', title: 'PR Health', desc: 'Flags oversized PRs and tracks TODO/FIXME comments introduced.', badge: 'Info' },
          ].map((feature) => (
            <div key={feature.title} className="glass-card" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <span style={{ fontSize: '1.6rem' }}>{feature.icon}</span>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>{feature.title}</h3>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how-it-works" style={{ padding: '80px 48px', maxWidth: '900px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 700, marginBottom: '56px' }}>
          How It <span className="gradient-text">Works</span>
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {[
            { step: '01', title: 'Install the GitHub App', desc: 'One-click install on your repos. Takes 30 seconds.' },
            { step: '02', title: 'Open a Pull Request', desc: 'CodeLens automatically triggers when a PR is opened or updated.' },
            { step: '03', title: 'Rule Engine Scans', desc: '10 built-in rules check for secrets, bugs, and code smells in milliseconds.' },
            { step: '04', title: 'AI Analyzes Logic', desc: 'LLM reviews changed code for subtle bugs, edge cases, and incorrect assumptions.' },
            { step: '05', title: 'Inline Comments Posted', desc: 'Actionable review comments appear directly on the PR diff. No context switching.' },
          ].map((item) => (
            <div key={item.step} style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
              <div style={{
                minWidth: '48px', height: '48px', borderRadius: '12px', display: 'flex',
                alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700,
                background: 'rgba(108, 92, 231, 0.12)', color: 'var(--accent-primary)', border: '1px solid rgba(108, 92, 231, 0.2)',
              }}>
                {item.step}
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '6px' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Pricing ─── */}
      <section id="pricing" style={{ padding: '80px 48px', maxWidth: '900px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 700, marginBottom: '48px' }}>
          Simple <span className="gradient-text">Pricing</span>
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          <div className="glass-card" style={{ padding: '36px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.1em', marginBottom: '8px' }}>Free</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>$0</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>per month</div>
            <ul style={{ listStyle: 'none', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
              {['Up to 3 repos', 'Rule engine only', 'Community support', '50 reviews/month'].map(f => (
                <li key={f} style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>✅ {f}</li>
              ))}
            </ul>
            <a href="https://github.com/apps" className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Get Started</a>
          </div>

          <div className="glass-card" style={{ padding: '36px', textAlign: 'center', border: '1px solid var(--accent-primary)', position: 'relative' }}>
            <div style={{
              position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)',
              padding: '4px 16px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600,
              background: 'var(--accent-gradient)', color: 'white',
            }}>POPULAR</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.1em', marginBottom: '8px' }}>Pro</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}><span className="gradient-text">$19</span></div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>per dev / month</div>
            <ul style={{ listStyle: 'none', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
              {['Unlimited repos', 'AI + Rule engine', 'Priority support', 'Unlimited reviews', 'Dashboard analytics', 'Custom rules'].map(f => (
                <li key={f} style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>✅ {f}</li>
              ))}
            </ul>
            <a href="https://github.com/apps" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Start Free Trial</a>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 48px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          © 2026 CodeLens AI. Open-source & built with ❤️
        </p>
      </footer>
    </div>
  );
}
