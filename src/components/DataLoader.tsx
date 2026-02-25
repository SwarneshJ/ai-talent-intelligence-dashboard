'use client';

import { useEffect, useRef } from 'react';
import { useDataStore } from '@/lib/dataStore';
import { generateHistoricalData, generateMockJob } from '@/lib/mockStream';

export default function DataLoader() {
    const setInitialData = useDataStore((state) => state.setInitialData);
    const addJob = useDataStore((state) => state.addJob);
    const addAlert = useDataStore((state) => state.addAlert);
    const isInitialized = useRef(false);

    useEffect(() => {
        if (isInitialized.current) return;
        isInitialized.current = true;

        // 1. Load initial historical data (simulated CSV upload / fetch)
        const historical = generateHistoricalData(1000); // 1000 jobs spread over 30 days
        setInitialData(historical);

        // Initial alert example
        addAlert({
            id: 'alert-1',
            message: 'System initialization complete. Monitoring live streams.',
            timestamp: new Date().toISOString(),
            type: 'info'
        });

        // 2. Start real-time stream simulation
        const interval = setInterval(() => {
            const newJob = generateMockJob();
            addJob(newJob);

            // Randomly simulate an anomaly alert every 25 seconds or so
            if (Math.random() < 0.05) {
                const types: ('info' | 'warning' | 'surge')[] = ['info', 'warning', 'surge'];
                const type = types[Math.floor(Math.random() * types.length)];

                let msg = '';
                if (type === 'surge') msg = `${newJob.role} roles are experiencing a +32% demand spike in the last hour.`;
                else if (type === 'warning') msg = `Salary anomaly detected for ${newJob.role} at ${newJob.company}.`;
                else msg = `New competitor activity: ${newJob.company} is ramping up hiring.`;

                addAlert({
                    id: `alert-${Date.now()}`,
                    message: msg,
                    timestamp: new Date().toISOString(),
                    type
                });
            }
        }, 2000); // New job every 2 seconds

        return () => clearInterval(interval);
    }, [setInitialData, addJob, addAlert]);

    // This component doesn't render anything
    return null;
}
