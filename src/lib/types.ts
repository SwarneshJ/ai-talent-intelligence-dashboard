export interface JobPosting {
    id: string;
    date: string;
    company: string;
    role: string;
    skills: string[];
    salary: number;
    city: string;
    isRemote: boolean;
    status: 'active' | 'closed';
}

export interface SkillDemand {
    name: string;
    count: number;
    trend: number; // positive or negative percentage
}

export interface CompanyStats {
    name: string;
    activeJobs: number;
    avgSalary: number;
    topRoles: string[];
}

export interface Alert {
    id: string;
    message: string;
    timestamp: string;
    type: 'info' | 'warning' | 'surge';
}
