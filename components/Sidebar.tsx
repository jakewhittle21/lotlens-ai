'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Overview', icon: '◉' },
  { href: '/dashboard', label: 'Dashboard', icon: '◌' },
  { href: '/inventory', label: 'Inventory', icon: '◍' },
  { href: '/upload', label: 'Upload Inventory', icon: '⬆' },
  { href: '/action-center', label: 'Action Center', icon: '⚡' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-name">LotLens AI</span>
        <span className="brand-tagline">Know your market. Maximize your margin.</span>
      </div>
      <nav className="nav-list">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`nav-link ${pathname === link.href ? 'active' : ''}`}
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
