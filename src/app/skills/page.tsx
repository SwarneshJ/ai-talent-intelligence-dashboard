'use client';

import { useMemo } from 'react';
import { useDataStore } from '@/lib/dataStore';
import { getTopSkills } from '@/lib/analytics';
import { Lightbulb, TrendingUp, Sparkles, TrendingDown } from 'lucide-react';
import styles from './page.module.css';

export default function SkillsPage() {
    const jobs = useDataStore((state) => state.jobs);

    const skills = useMemo(() => getTopSkills(jobs), [jobs]);
    const maxCount = skills.length > 0 ? skills[0].count : 1;

    const top10 = skills.slice(0, 10);

    // Fake rising vs falling using the mock trend from our analytics helper
    const rising = [...skills].sort((a, b) => b.trend - a.trend).slice(0, 5);
    const falling = [...skills].sort((a, b) => a.trend - b.trend).slice(0, 5);

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Skills Insights</h1>
                    <p className={styles.subtitle}>Analyzing technology demand across active job markets.</p>
                </div>
            </div>

            <div className={styles.aiInsight}>
                <Sparkles className={styles.aiIcon} size={24} />
                <div className={styles.aiText}>
                    <strong style={{ display: 'block', marginBottom: '0.25rem', color: 'white' }}>AI Summary: Skills to Hire For</strong>
                    Based on the current real-time stream, the demand for <strong>{rising[0]?.name}</strong> and <strong>{rising[1]?.name}</strong> is surging rapidly. We recommend prioritizing these skills for your next engineering cohort. Conversely, <strong>{falling[0]?.name}</strong> mentions are declining, suggesting a potential shift in market preferences.
                </div>
            </div>

            <div className={styles.grid}>
                <div className={`glass-panel ${styles.card}`}>
                    <div className={styles.cardTitle}>
                        <Lightbulb className="text-gradient-primary" />
                        Most In-Demand Skills
                    </div>

                    <div className={styles.skillsList}>
                        {top10.map(skill => (
                            <div key={skill.name} className={styles.skillItem}>
                                <div className={styles.skillInfo}>
                                    <span>{skill.name}</span>
                                    <span className={styles.skillCount}>{skill.count} postings</span>
                                </div>
                                <div className={styles.barTrack}>
                                    <div
                                        className={styles.barFill}
                                        style={{ width: `${(skill.count / maxCount) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                        {top10.length === 0 && <span style={{ color: '#64748b' }}>Awaiting data stream...</span>}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className={`glass-panel ${styles.card}`}>
                        <div className={styles.cardTitle}>
                            <TrendingUp style={{ color: 'var(--success)' }} />
                            Top Rising Skills
                        </div>
                        <div className={styles.skillsList}>
                            {rising.map(skill => (
                                <div key={skill.name} className={styles.skillItem}>
                                    <div className={styles.skillInfo}>
                                        <span>{skill.name}</span>
                                    </div>
                                    <div className={styles.barTrack} style={{ background: 'transparent' }}>
                                        {/* Visual spacer */}
                                    </div>
                                    <div className={`${styles.trendIndicator} ${styles.positive}`}>
                                        +{Math.round(skill.trend)}%
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={`glass-panel ${styles.card}`}>
                        <div className={styles.cardTitle}>
                            <TrendingDown style={{ color: 'var(--danger)' }} />
                            Falling Demand
                        </div>
                        <div className={styles.skillsList}>
                            {falling.map(skill => (
                                <div key={skill.name} className={styles.skillItem}>
                                    <div className={styles.skillInfo}>
                                        <span>{skill.name}</span>
                                    </div>
                                    <div className={styles.barTrack} style={{ background: 'transparent' }}>
                                        {/* Visual spacer */}
                                    </div>
                                    <div className={`${styles.trendIndicator} ${styles.negative}`}>
                                        {Math.round(skill.trend)}%
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
