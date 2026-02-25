import { create } from 'zustand';
import { JobPosting, SkillDemand, CompanyStats, Alert } from './types';

interface DataState {
    jobs: JobPosting[];
    alerts: Alert[];
    addJob: (job: JobPosting) => void;
    addAlert: (alert: Alert) => void;
    setInitialData: (jobs: JobPosting[]) => void;
}

export const useDataStore = create<DataState>((set) => ({
    jobs: [],
    alerts: [],

    addJob: (job) => set((state) => ({
        jobs: [job, ...state.jobs].slice(0, 5000) // Keep latest 5000 in memory
    })),

    addAlert: (alert) => set((state) => ({
        alerts: [alert, ...state.alerts].slice(0, 50)
    })),

    setInitialData: (jobs) => set({ jobs })
}));
