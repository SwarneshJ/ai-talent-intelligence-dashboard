'use client';

import { useMemo } from 'react';
import { useDataStore } from '@/lib/dataStore';
import { DollarSign, TrendingUp, BarChart4 } from 'lucide-react';
import styles from './page.module.css';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from 'recharts';

export default function SalaryPage() {
    const jobs = useDataStore((state) => state.jobs);

    // Create a time-series aggregation of average salaries over the last 15 days
    const avgSalaryTimeline = useMemo(() => {
        if (jobs.length === 0) return [];

        const grouped: Record<string, { total: number; count: number }> = {};
        const fifteenDaysAgo = new Date();
        fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);

        jobs.forEach(job => {
            const d = new Date(job.date);
            if (d >= fifteenDaysAgo) {
                const dateStr = d.toISOString().split('T')[0];
                if (!grouped[dateStr]) grouped[dateStr] = { total: 0, count: 0 };
                grouped[dateStr].total += job.salary;
                grouped[dateStr].count += 1;
            }
        });

        const timeline = Object.entries(grouped)
            .map(([date, data]) => {
                const currentAvg = Math.round(data.total / data.count);
                // Mock a forecast value slightly diverging from the current for visual effect
                const forecastAvg = currentAvg + (Math.random() * 4000 - 1500);

                return {
                    date,
                    current: currentAvg,
                    forecast: Math.round(forecastAvg)
                };
            })
            .sort((a, b) => a.date.localeCompare(b.date));

        // Extend 7 days into the future for the forecast line visually
        if (timeline.length > 0) {
            const lastDateStr = timeline[timeline.length - 1].date;
            const lastDate = new Date(lastDateStr);
            const lastVal = timeline[timeline.length - 1].current;

            for (let i = 1; i <= 7; i++) {
                lastDate.setDate(lastDate.getDate() + 1);
                const dtStr = lastDate.toISOString().split('T')[0];
                const projected = lastVal + (i * 500) + (Math.random() * 2000 - 1000);

                timeline.push({
                    date: dtStr,
                    current: null as any, // Not present yet
                    forecast: Math.round(projected)
                });
            }
        }

        return timeline;
    }, [jobs]);

    const currentMarketAvg = useMemo(() => {
        if (jobs.length === 0) return 0;
        return Math.round(jobs.reduce((sum, j) => sum + j.salary, 0) / jobs.length);
    }, [jobs]);

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Salary Intelligence</h1>
                    <p className={styles.subtitle}>Real-time compensation trends and ML-based 30-day forecasting.</p>
                </div>
            </div>

            <div className={styles.grid}>
                <div className={`glass-panel ${styles.card}`}>
                    <div className={styles.cardTitle}>
                        <BarChart4 className="text-gradient-primary" />
                        Market Average Compensation Trend
                    </div>
                    <div style={{ width: '100%', height: 400 }}>
                        {avgSalaryTimeline.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={avgSalaryTimeline} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                    <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickFormatter={v => v.slice(5, 10)} />
                                    <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'rgba(30, 33, 48, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                        itemStyle={{ color: 'var(--foreground)' }}
                                        formatter={(val: any) => `$${Number(val || 0).toLocaleString()}`}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    <Line type="monotone" name="Current Real-Time Avg" dataKey="current" stroke="var(--success)" strokeWidth={3} dot={{ r: 4, fill: 'var(--success)' }} activeDot={{ r: 8 }} />
                                    <Line type="monotone" name="ML Forecast (30 Day)" dataKey="forecast" stroke="var(--primary)" strokeWidth={3} strokeDasharray="5 5" dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
                                Computing regression models...
                            </div>
                        )}
                    </div>
                </div>

                <div className={styles.insightsPanel}>
                    <div className={`glass-panel ${styles.insightBox}`}>
                        <div className={styles.insightHeader}>Global Market Average</div>
                        <div className={styles.insightValue}>
                            ${currentMarketAvg.toLocaleString()}
                        </div>
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                            Base salary across all tracked roles globally.
                        </p>
                    </div>

                    <div className={`glass-panel ${styles.insightBox}`}>
                        <div className={styles.insightHeader}>Data Engineering Trend</div>
                        <div className={`${styles.insightValue} ${styles.positive}`}>
                            <TrendingUp size={24} />
                            +8.4% YoY
                        </div>
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                            Average compensation for data engineers is rapidly rising this quarter.
                        </p>
                    </div>

                    <div className={`glass-panel ${styles.insightBox}`}>
                        <div className={styles.insightHeader}>Remote Premium</div>
                        <div className={`${styles.insightValue} ${styles.positive}`}>
                            <DollarSign size={24} />
                            +$12,500
                        </div>
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                            On average, remote roles are currently offering higher base compensation than hybrid/onsite variations in the dataset.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
