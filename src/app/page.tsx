'use client';

import { useDataStore } from '@/lib/dataStore';
import { getCompanyStats } from '@/lib/analytics';
import {
  Users,
  Briefcase,
  TrendingUp,
  AlertTriangle,
  Activity
} from 'lucide-react';
import styles from './page.module.css';
import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export default function OverviewPage() {
  const jobs = useDataStore((state) => state.jobs);
  const alerts = useDataStore((state) => state.alerts);

  const topCompanies = useMemo(() => getCompanyStats(jobs).slice(0, 5), [jobs]);

  const recentAlert = alerts[0];

  // Quick daily aggregations for the area chart
  const chartData = useMemo(() => {
    if (jobs.length === 0) return [];

    // Group by day (excluding Time)
    const grouped: Record<string, number> = {};
    const tenDaysAgo = new Date();
    tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);

    jobs.forEach(job => {
      const d = new Date(job.date);
      if (d >= tenDaysAgo) {
        const dateStr = d.toISOString().split('T')[0];
        grouped[dateStr] = (grouped[dateStr] || 0) + 1;
      }
    });

    return Object.entries(grouped)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [jobs]);

  const activeJobsCount = jobs.filter(j => j.status === 'active').length;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Talent Market <span className="text-gradient-primary">Radar</span></h1>
          <p className={styles.subtitle}>Real-time insights across {jobs.length.toLocaleString()} processed records.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontWeight: 600 }}>
          <Activity size={20} className={styles.pulse} />
          <span>Live Sync</span>
        </div>
      </div>

      {recentAlert && (
        <div className={styles.alertsTicker}>
          <div className={styles.alertBadge}>{recentAlert.type}</div>
          <div>{recentAlert.message}</div>
          <div style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#94a3b8' }}>
            {new Date(recentAlert.timestamp).toLocaleTimeString()}
          </div>
        </div>
      )}

      <div className={styles.statsGrid}>
        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.statHeader}>
            <span>Active Job Postings</span>
            <Briefcase size={20} />
          </div>
          <div className={styles.statValue}>{activeJobsCount.toLocaleString()}</div>
          <div className={`${styles.statTrend} ${styles.trendUp}`}>
            <TrendingUp size={16} />
            <span>+12.5% vs last week</span>
          </div>
        </div>

        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.statHeader}>
            <span>Market Demand Score</span>
            <Activity size={20} />
          </div>
          <div className={styles.statValue}>84 / 100</div>
          <div className={`${styles.statTrend} ${styles.trendUp}`}>
            <TrendingUp size={16} />
            <span>+4 pts this month</span>
          </div>
        </div>

        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.statHeader}>
            <span>Companies Hiring</span>
            <Users size={20} />
          </div>
          <div className={styles.statValue}>{Object.keys(topCompanies).length > 0 ? getCompanyStats(jobs).length : 0}</div>
          <div className={`${styles.statTrend} ${styles.trendDown}`}>
            <span>Stable</span>
          </div>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <div className={`glass-panel ${styles.chartCard}`}>
          <div className={styles.chartTitle}>
            <TrendingUp className="text-gradient-primary" />
            Posting Volume (Last 10 Days)
          </div>
          <div style={{ width: '100%', height: 300 }}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickFormatter={(val) => val.slice(5, 10)} />
                  <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(30, 33, 48, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: 'var(--foreground)' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="var(--primary)" fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
                Analyzing data streams...
              </div>
            )}
          </div>
        </div>

        <div className={`glass-panel ${styles.chartCard}`}>
          <div className={styles.chartTitle}>
            <AlertTriangle style={{ color: 'var(--warning)' }} />
            Most Aggressive Hiring
          </div>
          <div className={styles.topCompaniesList}>
            {topCompanies.map((comp) => (
              <div key={comp.name} className={styles.companyItem}>
                <div className={styles.companyInfo}>
                  <span className={styles.companyName}>{comp.name}</span>
                  <span className={styles.companyRoles}>{comp.topRoles.join(', ')}</span>
                </div>
                <div className={styles.companyStats}>
                  <span className={styles.companyCount}>{comp.activeJobs} <span style={{ fontSize: '0.75rem', fontWeight: 'normal' }}>jobs</span></span>
                  <span className={styles.companySubtitle}>Avg ${(comp.avgSalary / 1000).toFixed(0)}k</span>
                </div>
              </div>
            ))}
            {topCompanies.length === 0 && (
              <div style={{ color: '#64748b', fontSize: '0.9rem', textAlign: 'center', marginTop: '2rem' }}>Loading intel...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
