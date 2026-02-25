'use client';

import { useState, useMemo } from 'react';
import { useDataStore } from '@/lib/dataStore';
import { Building2, MapPin, DollarSign, Clock, Activity } from 'lucide-react';
import styles from './page.module.css';
import { formatDistanceToNow } from 'date-fns';

export default function FeedPage() {
    const jobs = useDataStore((state) => state.jobs);

    const [roleFilter, setRoleFilter] = useState('');
    const [cityFilter, setCityFilter] = useState('');

    // Extract unique values for filters
    const uniqueRoles = useMemo(() => Array.from(new Set(jobs.map(j => j.role))).sort(), [jobs]);
    const uniqueCities = useMemo(() => Array.from(new Set(jobs.map(j => j.city))).sort(), [jobs]);

    // Apply filters and grab top 100 for display
    const filteredJobs = useMemo(() => {
        return jobs.filter(job => {
            const matchRole = roleFilter ? job.role === roleFilter : true;
            const matchCity = cityFilter ? job.city === cityFilter : true;
            return matchRole && matchCity;
        }).slice(0, 100);
    }, [jobs, roleFilter, cityFilter]);

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1 className="heading-gradient" style={{ fontSize: '1.75rem', fontWeight: 700 }}>Real-Time Intelligence Feed</h1>
                    <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Activity size={14} className="text-gradient-primary" style={{ animation: 'pulse 2s infinite' }} />
                        Streaming {filteredJobs.length} active matching jobs from global sources
                    </p>
                </div>

                <div className={styles.filters}>
                    <select
                        className={styles.select}
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                    >
                        <option value="">All Roles</option>
                        {uniqueRoles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>

                    <select
                        className={styles.select}
                        value={cityFilter}
                        onChange={(e) => setCityFilter(e.target.value)}
                    >
                        <option value="">All Locations</option>
                        {uniqueCities.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            <div className={styles.feedContainer}>
                {filteredJobs.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#64748b', marginTop: '3rem' }}>
                        No matching data stream. Adjust your filters or wait for more data.
                    </div>
                ) : (
                    filteredJobs.map(job => (
                        <div key={job.id} className={`glass-panel ${styles.jobCard}`}>

                            <div className={styles.roleInfo}>
                                <span className={styles.roleTitle}>{job.role}</span>
                                <span className={styles.companyName}>
                                    <Building2 size={12} />
                                    {job.company}
                                </span>
                            </div>

                            <div className={styles.skillsList}>
                                {job.skills.map(skill => (
                                    <span key={skill} className={styles.skillBadge}>{skill}</span>
                                ))}
                            </div>

                            <div className={styles.locationInfo}>
                                <span className={styles.metaText}>
                                    <MapPin size={14} />
                                    {job.city} {job.isRemote && '(Remote)'}
                                </span>
                            </div>

                            <span className={styles.salary}>
                                ${(job.salary / 1000).toFixed(0)}k/yr
                            </span>

                            <span className={styles.timeText}>
                                {formatDistanceToNow(new Date(job.date), { addSuffix: true })}
                            </span>

                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
