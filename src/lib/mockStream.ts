import { JobPosting } from './types';

const COMPANIES = ['TechCorp', 'InnovateAI', 'CloudScale', 'DataSystems', 'WebSolutions', 'Aura', 'Nexus', 'Vertex'];
const ROLES = ['Software Engineer', 'Data Engineer', 'Product Manager', 'Data Scientist', 'DevOps', 'UX Designer', 'Machine Learning Engineer'];
const SKILLS = ['Python', 'React', 'Node.js', 'AWS', 'SQL', 'TypeScript', 'Kubernetes', 'Go', 'Docker', 'TensorFlow'];
const CITIES = ['San Francisco', 'New York', 'Austin', 'London', 'Seattle', 'Toronto', 'Singapore', 'Berlin'];

function getRandomItem<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomSkills(): string[] {
    const count = Math.floor(Math.random() * 4) + 2; // 2 to 5 skills
    const selected = new Set<string>();
    while (selected.size < count) {
        selected.add(getRandomItem(SKILLS));
    }
    return Array.from(selected);
}

const BASE_SALARY_MAP: Record<string, number> = {
    'Software Engineer': 120000,
    'Data Engineer': 130000,
    'Product Manager': 140000,
    'Data Scientist': 135000,
    'DevOps': 125000,
    'UX Designer': 110000,
    'Machine Learning Engineer': 150000
};

export function generateMockJob(id?: string, pastDate?: Date): JobPosting {
    const role = getRandomItem(ROLES);
    // Add some random variance to salary (-15% to +20%)
    const baseSalary = BASE_SALARY_MAP[role];
    const variance = baseSalary * ((Math.random() * 0.35) - 0.15);

    return {
        id: id || `job-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        date: (pastDate || new Date()).toISOString(),
        company: getRandomItem(COMPANIES),
        role,
        skills: getRandomSkills(),
        salary: Math.floor(baseSalary + variance),
        city: getRandomItem(CITIES),
        isRemote: Math.random() > 0.6,
        status: 'active'
    };
}

export function generateHistoricalData(count: number): JobPosting[] {
    const data: JobPosting[] = [];
    const now = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    for (let i = 0; i < count; i++) {
        // Generate dates spread across the last 30 days
        const randomTime = now - Math.floor(Math.random() * thirtyDaysMs);
        data.push(generateMockJob(`hist-${i}`, new Date(randomTime)));
    }

    // Sort descending by date
    return data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
