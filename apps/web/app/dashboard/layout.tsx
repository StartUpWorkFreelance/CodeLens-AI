import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard — CodeLens AI",
  description: "View your repositories, PR reviews, and analytics.",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* ─── Sidebar ─── */}
      <aside style={{
        width: '260px', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)',
        padding: '24px 16px', display: 'flex', flexDirection: 'column', position: 'fixed',
        top: 0, bottom: 0, left: 0, zIndex: 40,
      }}>
        {/* Logo */}
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '36px', paddingLeft: '8px' }}>
          <span style={{ fontSize: '1.4rem' }}>🔍</span>
          <span className="gradient-text" style={{ fontSize: '1.15rem', fontWeight: 700 }}>CodeLens AI</span>
        </a>

        {/* Nav */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {[
            { icon: '📊', label: 'Overview', href: '/dashboard' },
            { icon: '📁', label: 'Repositories', href: '/dashboard#repos' },
            { icon: '🔍', label: 'Reviews', href: '/dashboard#reviews' },
            { icon: '⚙️', label: 'Settings', href: '/dashboard#settings' },
          ].map((item) => (
            <a key={item.label} href={item.href} style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px',
              borderRadius: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)',
              textDecoration: 'none', transition: 'all 0.2s',
            }}>
              <span>{item.icon}</span> {item.label}
            </a>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(108, 92, 231, 0.15)', fontSize: '0.85rem',
            }}>👤</div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Free Plan</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>3 repos</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ─── Main Content ─── */}
      <main style={{ flex: 1, marginLeft: '260px', padding: '32px 40px' }}>
        {children}
      </main>
    </div>
  );
}
