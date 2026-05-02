"use client";

const MOCK_REPOS = [
  { id: 1, name: 'acme/frontend', reviews: 24, issues: 67, lastReview: '2 hours ago', status: 'active' },
  { id: 2, name: 'acme/api-server', reviews: 18, issues: 43, lastReview: '5 hours ago', status: 'active' },
  { id: 3, name: 'acme/mobile-app', reviews: 9, issues: 21, lastReview: '1 day ago', status: 'active' },
];

const MOCK_REVIEWS = [
  { id: 1, repo: 'acme/frontend', pr: '#142', title: 'Add user auth flow', issues: 5, errors: 1, warnings: 3, infos: 1, time: '12s', status: 'completed', ago: '2h ago' },
  { id: 2, repo: 'acme/api-server', pr: '#89', title: 'Fix payment webhook handler', issues: 3, errors: 2, warnings: 1, infos: 0, time: '8s', status: 'completed', ago: '5h ago' },
  { id: 3, repo: 'acme/frontend', pr: '#141', title: 'Update deps & refactor utils', issues: 0, errors: 0, warnings: 0, infos: 0, time: '4s', status: 'completed', ago: '1d ago' },
  { id: 4, repo: 'acme/mobile-app', pr: '#56', title: 'Add push notifications', issues: 7, errors: 3, warnings: 2, infos: 2, time: '18s', status: 'completed', ago: '1d ago' },
  { id: 5, repo: 'acme/api-server', pr: '#88', title: 'Database migration v2', issues: 2, errors: 0, warnings: 2, infos: 0, time: '6s', status: 'completed', ago: '2d ago' },
];

export default function DashboardPage() {
  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '36px' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '8px' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Overview of your PR review activity</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '40px' }}>
        {[
          { label: 'Total Reviews', value: '51', change: '+12 this week', icon: '🔍', color: 'var(--accent-primary)' },
          { label: 'Issues Found', value: '131', change: '+34 this week', icon: '🐛', color: 'var(--warning)' },
          { label: 'Security Alerts', value: '6', change: '2 critical', icon: '🔴', color: 'var(--error)' },
          { label: 'Avg Review Time', value: '9.6s', change: '< 60s target ✓', icon: '⚡', color: 'var(--success)' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</span>
              <span style={{ fontSize: '1.3rem' }}>{stat.icon}</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>{stat.change}</div>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '40px' }}>
        {/* Repositories */}
        <div className="glass-card" style={{ padding: '24px' }} id="repos">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📁 Repositories <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>({MOCK_REPOS.length})</span>
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {MOCK_REPOS.map((repo) => (
              <div key={repo.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '14px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border)', transition: 'all 0.2s', cursor: 'pointer',
              }}>
                <div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>{repo.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {repo.reviews} reviews · {repo.issues} issues · {repo.lastReview}
                  </div>
                </div>
                <span className="badge badge-success">Active</span>
              </div>
            ))}
          </div>
        </div>

        {/* Issues Breakdown */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>📊 Issues by Category</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { label: 'Security', count: 12, total: 131, color: '#ef4444' },
              { label: 'Bugs', count: 38, total: 131, color: '#f59e0b' },
              { label: 'Style', count: 56, total: 131, color: '#3b82f6' },
              { label: 'Performance', count: 25, total: 131, color: '#a855f7' },
            ].map((cat) => (
              <div key={cat.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{cat.label}</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{cat.count}</span>
                </div>
                <div style={{ height: '6px', borderRadius: '3px', background: 'var(--border)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: '3px', background: cat.color,
                    width: `${(cat.count / cat.total) * 100}%`, transition: 'width 0.8s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reviews Table */}
      <div className="glass-card" style={{ padding: '24px' }} id="reviews">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          🕒 Recent Reviews
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['PR', 'Repository', 'Issues', 'Breakdown', 'Time', 'Status', 'When'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 8px', color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_REVIEWS.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid rgba(42,42,62,0.5)', cursor: 'pointer', transition: 'background 0.2s' }}>
                  <td style={{ padding: '14px 8px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{r.pr}</span>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{r.title}</div>
                  </td>
                  <td style={{ padding: '14px 8px', color: 'var(--text-secondary)' }}>{r.repo}</td>
                  <td style={{ padding: '14px 8px', fontWeight: 600 }}>{r.issues}</td>
                  <td style={{ padding: '14px 8px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {r.errors > 0 && <span className="badge badge-error">{r.errors}E</span>}
                      {r.warnings > 0 && <span className="badge badge-warning">{r.warnings}W</span>}
                      {r.infos > 0 && <span className="badge badge-info">{r.infos}I</span>}
                      {r.issues === 0 && <span className="badge badge-success">Clean</span>}
                    </div>
                  </td>
                  <td style={{ padding: '14px 8px', color: 'var(--success)', fontWeight: 500 }}>{r.time}</td>
                  <td style={{ padding: '14px 8px' }}><span className="badge badge-success">✓ Done</span></td>
                  <td style={{ padding: '14px 8px', color: 'var(--text-muted)' }}>{r.ago}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
