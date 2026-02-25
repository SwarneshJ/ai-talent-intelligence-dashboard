"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Activity,
  Lightbulb,
  Crosshair,
  DollarSign,
  Map,
  Bot
} from 'lucide-react';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: BarChart3 },
  { href: '/feed', label: 'Real-Time Feed', icon: Activity },
  { href: '/skills', label: 'Skills Insights', icon: Lightbulb },
  { href: '/competitors', label: 'Competitor Intel', icon: Crosshair },
  { href: '/salary', label: 'Salary Analytics', icon: DollarSign },
  { href: '/geography', label: 'Geo Heatmap', icon: Map },
  { href: '/ai-agent', label: 'AI Analyst', icon: Bot },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoContainer}>
        <Activity className={styles.logoIcon} size={28} />
        <div className={styles.logoText}>
          <span className="heading-gradient">Talent</span>
          <br />
          <span className="text-gradient-primary">Radar</span>
        </div>
      </div>

      <nav className={styles.navContainer}>
        <ul className={styles.navList}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                >
                  <Icon className={styles.icon} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.bottomSection}>
        <div>System Status: <span style={{ color: 'var(--success)' }}>Live</span></div>
        <div style={{ marginTop: '4px' }}>v1.0.0-beta</div>
      </div>
    </aside>
  );
}
