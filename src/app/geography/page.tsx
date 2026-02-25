'use client';

import { useMemo } from 'react';
import { useDataStore } from '@/lib/dataStore';
import { Map, Briefcase, Globe } from 'lucide-react';
import styles from './page.module.css';
import {
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    ZAxis,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';

// Mock coordinates for cities to represent them on a scatter plot 'map'
const CITY_COORDS: Record<string, { x: number; y: number }> = {
    'San Francisco': { x: 10, y: 40 },
    'New York': { x: 80, y: 45 },
    'Austin': { x: 45, y: 25 },
    'London': { x: 120, y: 60 },
    'Seattle': { x: 12, y: 50 },
    'Toronto': { x: 75, y: 55 },
    'Singapore': { x: 180, y: 15 },
    'Berlin': { x: 130, y: 55 },
};

export default function GeographyPage() {
    const jobs = useDataStore((state) => state.jobs);

    const geoData = useMemo(() => {
        if (jobs.length === 0) return [];

        const cityMap: Record<string, { count: number; remote: number }> = {};
        jobs.forEach(job => {
            if (!cityMap[job.city]) cityMap[job.city] = { count: 0, remote: 0 };
            cityMap[job.city].count += 1;
            if (job.isRemote) cityMap[job.city].remote += 1;
        });

        return Object.entries(cityMap).map(([city, data]) => ({
            city,
            count: data.count,
            remotePct: Math.round((data.remote / data.count) * 100),
            x: CITY_COORDS[city]?.x || Math.random() * 100,
            y: CITY_COORDS[city]?.y || Math.random() * 100,
        }));
    }, [jobs]);

    const remoteCount = jobs.filter(j => j.isRemote).length;
    const onsiteCount = jobs.length - remoteCount;
    const remotePercent = jobs.length === 0 ? 0 : Math.round((remoteCount / jobs.length) * 100);

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div style={{ background: 'rgba(30, 33, 48, 0.9)', padding: '1rem', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--foreground)' }}>
                    <p style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{data.city}</p>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Active Postings: <span style={{ color: 'var(--foreground)', fontWeight: 600 }}>{data.count}</span></p>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Remote Ratio: <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{data.remotePct}%</span></p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Geographic Distribution</h1>
                    <p className={styles.subtitle}>Talent demand clusters and location flexibility.</p>
                </div>
            </div>

            <div className={styles.grid}>
                <div className={`glass-panel ${styles.card}`}>
                    <div className={styles.cardTitle}>
                        <Map className="text-gradient-primary" />
                        Global Demand Heatmap
                    </div>

                    <div style={{ flex: 1, position: 'relative' }}>
                        {geoData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <XAxis type="number" dataKey="x" name="Long" hide domain={[0, 200]} />
                                    <YAxis type="number" dataKey="y" name="Lat" hide domain={[0, 100]} />
                                    <ZAxis type="number" dataKey="count" range={[100, 2000]} name="Volume" />
                                    <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                                    <Scatter data={geoData} opacity={0.8}>
                                        {geoData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.remotePct > 60 ? 'var(--accent)' : 'var(--primary)'} />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
                                Mapping coordinates...
                            </div>
                        )}
                        {/* Pseudo map background text for context */}
                        {geoData.length > 0 && (
                            <div style={{ position: 'absolute', bottom: '10px', right: '10px', fontSize: '0.75rem', color: 'rgba(255,255,255,0.2)', pointerEvents: 'none' }}>
                                Abstract coordinate projection
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className={`glass-panel ${styles.card}`}>
                        <div className={styles.cardTitle}>
                            <Globe style={{ color: 'var(--accent)' }} />
                            Remote vs Onsite
                        </div>

                        <div className={styles.statsRow}>
                            <div className={styles.statBox}>
                                <span className={styles.statLabel}>Remote Roles</span>
                                <span className={styles.statValue} style={{ color: 'var(--accent)' }}>{remoteCount}</span>
                            </div>
                            <div className={styles.statBox}>
                                <span className={styles.statLabel}>Onsite/Hybrid</span>
                                <span className={styles.statValue} style={{ color: 'var(--secondary)' }}>{onsiteCount}</span>
                            </div>
                        </div>

                        <div>
                            <div className={styles.barTrack}>
                                <div className={styles.remoteFill} style={{ width: `${remotePercent}%` }} />
                                <div className={styles.onsiteFill} style={{ width: `${100 - remotePercent}%` }} />
                            </div>
                            <div className={styles.legend}>
                                <span>Remote ({remotePercent}%)</span>
                                <span>Onsite ({100 - remotePercent}%)</span>
                            </div>
                        </div>
                    </div>

                    <div className={`glass-panel ${styles.card}`}>
                        <div className={styles.cardTitle}>
                            <Briefcase style={{ color: 'var(--warning)' }} />
                            Top Remote Hubs
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                            {geoData
                                .sort((a, b) => b.remotePct - a.remotePct)
                                .slice(0, 4)
                                .map((loc) => (
                                    <div key={loc.city} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                                        <span style={{ fontWeight: 500 }}>{loc.city}</span>
                                        <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{loc.remotePct}%</span>
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
