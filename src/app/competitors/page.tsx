'use client';

import { useMemo } from 'react';
import { useDataStore } from '@/lib/dataStore';
import { getCompanyStats } from '@/lib/analytics';
import { Crosshair, ShieldAlert, BadgeDollarSign } from 'lucide-react';
import styles from './page.module.css';
import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    ResponsiveContainer,
    Tooltip
} from 'recharts';

export default function CompetitorsPage() {
    const jobs = useDataStore((state) => state.jobs);

    const companyStats = useMemo(() => getCompanyStats(jobs).slice(0, 10), [jobs]);

    // Aggregate stats per company over the exact same roles for radar chart
    const radarData = useMemo(() => {
        if (companyStats.length < 3) return [];

        // Pick top 5 roles globally to compare across top 3 companies
        const topRolesGlobal = ['Software Engineer', 'Data Engineer', 'Product Manager', 'Data Scientist', 'DevOps'];
        const top3Companies = companyStats.slice(0, 3).map(c => c.name);

        return topRolesGlobal.map(role => {
            const row: any = { role };
            top3Companies.forEach(comp => {
                // Find how many jobs this company has for this role
                const compJobs = jobs.filter(j => j.company === comp && j.role === role).length;
                row[comp] = compJobs;
            });
            return row;
        });
    }, [companyStats, jobs]);

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Competitor Intelligence</h1>
                    <p className={styles.subtitle}>Track hiring velocity and overlapping role demand.</p>
                </div>
            </div>

            <div className={styles.grid}>
                <div className={`glass-panel auto-grow`} style={{ gridColumn: '1 / -1' }}>
                    <div className={styles.card} style={{ paddingBottom: '0.5rem' }}>
                        <div className={styles.cardTitle}>
                            <Crosshair className="text-gradient-primary" />
                            Competitor Top 10 Leaderboard
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Company</th>
                                        <th>Active Roles</th>
                                        <th>Intensity Score</th>
                                        <th>Avg Salary Offered</th>
                                        <th>Top Overlapping Roles</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {companyStats.map((comp, idx) => {
                                        // simple mock intensity
                                        let intensityClass = styles.low;
                                        if (comp.activeJobs > 50) intensityClass = styles.high;
                                        else if (comp.activeJobs > 20) intensityClass = styles.medium;

                                        return (
                                            <tr key={comp.name}>
                                                <td className={styles.companyCell}>
                                                    <div style={{ width: '24px', height: '24px', borderRadius: '4px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>
                                                        {idx + 1}
                                                    </div>
                                                    {comp.name}
                                                </td>
                                                <td>{comp.activeJobs}</td>
                                                <td>
                                                    <span className={`${styles.intensityScore} ${intensityClass}`}>
                                                        {Math.min(99, comp.activeJobs * 2)}
                                                    </span>
                                                </td>
                                                <td style={{ color: 'var(--success)' }}>
                                                    ${(comp.avgSalary / 1000).toFixed(0)}k
                                                </td>
                                                <td style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                                                    {comp.topRoles.join(', ')}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {companyStats.length === 0 && (
                                        <tr>
                                            <td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>Waiting for data stream...</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className={`glass-panel ${styles.card}`}>
                    <div className={styles.cardTitle}>
                        <ShieldAlert style={{ color: 'var(--danger)' }} />
                        Role Overlap (Top 3 Competitors)
                    </div>
                    <div style={{ width: '100%', height: 350 }}>
                        {radarData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                    <PolarAngleAxis dataKey="role" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} stroke="transparent" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'rgba(30, 33, 48, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                        itemStyle={{ color: 'var(--foreground)' }}
                                    />
                                    {Object.keys(radarData[0]).filter(k => k !== 'role').map((comp, idx) => {
                                        const colors = ['var(--primary)', 'var(--secondary)', 'var(--accent)'];
                                        return (
                                            <Radar
                                                key={comp}
                                                name={comp}
                                                dataKey={comp}
                                                stroke={colors[idx]}
                                                fill={colors[idx]}
                                                fillOpacity={0.4}
                                            />
                                        );
                                    })}
                                </RadarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
                                Analyzing overlap...
                            </div>
                        )}
                    </div>
                </div>

                <div className={`glass-panel ${styles.card}`}>
                    <div className={styles.cardTitle}>
                        <BadgeDollarSign style={{ color: 'var(--success)' }} />
                        Salary Intelligence vs Market
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'center' }}>
                        <p style={{ color: '#94a3b8', lineHeight: 1.6 }}>
                            Competitor <strong>{companyStats[0]?.name}</strong> is currently offering
                            a premium of +12% above market average for <strong>{companyStats[0]?.topRoles[0]}</strong> roles.
                        </p>
                        <div style={{ height: '8px', width: '100%', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                            <div style={{ height: '100%', width: '45%', background: '#64748b' }} title="Market Average" />
                            <div style={{ height: '100%', width: '55%', background: 'var(--success)' }} title={`${companyStats[0]?.name} Average`} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8' }}>
                            <span>Market Avg</span>
                            <span style={{ color: 'var(--success)' }}>{companyStats[0]?.name} Premium</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
