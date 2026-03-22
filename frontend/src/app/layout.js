'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './globals.css';

const NAV_ITEMS = [
  { href: '/', icon: '📊', label: 'Dashboard' },
  { href: '/profile-audit', icon: '👤', label: 'Profile Audit' },
  { href: '/sequences', icon: '📨', label: 'Sequences' },
  { href: '/interventions', icon: '✋', label: 'Interventions' },
  { href: '/accounts', icon: '🏢', label: 'Accounts' },
];

export default function RootLayout({ children }) {
  const pathname = usePathname();

  return (
    <html lang="en">
      <head>
        <title>ABM Platform — LinkedIn & Outreach Automation</title>
        <meta name="description" content="AI-powered LinkedIn profile optimization and ABM outreach automation platform" />
      </head>
      <body>
        <div className="app-layout">
          <aside className="sidebar">
            <div className="sidebar-logo">
              <h1>ABM Platform</h1>
              <p>LinkedIn Automation</p>
            </div>
            <ul className="sidebar-nav">
              {NAV_ITEMS.map(({ href, icon, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={`nav-link ${pathname === href ? 'active' : ''}`}
                  >
                    <span className="nav-icon">{icon}</span>
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
