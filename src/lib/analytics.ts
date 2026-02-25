import { JobPosting, CompanyStats, SkillDemand } from './types';

// Simple Linear Regression using Least Squares
export function linearRegression(x: number[], y: number[]): { m: number; b: number } {
    const n = x.length;
    if (n === 0) return { m: 0, b: 0 };

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, curr, i) => acc + curr * y[i], 0);
    const sumXX = x.reduce((acc, curr) => acc + curr * curr, 0);

    const denominator = (n * sumXX - sumX * sumX);
    // Prevent division by zero
    if (denominator === 0) return { m: 0, b: sumY / n };

    const m = (n * sumXY - sumX * sumY) / denominator;
    const b = (sumY - m * sumX) / n;

    return { m, b };
}

// Generate future predictions based on historical job data points
// Returns predicted values for the next 'daysToForecast' days
export function forecastDemand(jobsDataPoints: { date: Date; count: number }[], daysToForecast: number) {
    if (jobsDataPoints.length === 0) return [];

    // Convert dates to numerical values (e.g., days since start) for regression
    const sorted = [...jobsDataPoints].sort((a, b) => a.date.getTime() - b.date.getTime());
    const startTime = sorted[0].date.getTime();
    const dayInMs = 24 * 60 * 60 * 1000;

    const x = sorted.map(dp => (dp.date.getTime() - startTime) / dayInMs);
    const y = sorted.map(dp => dp.count);

    const { m, b } = linearRegression(x, y);

    const lastDp = sorted[sorted.length - 1];
    const startXForForecast = (lastDp.date.getTime() - startTime) / dayInMs;

    const predictions = [];
    for (let i = 1; i <= daysToForecast; i++) {
        const futureX = startXForForecast + i;
        const futureDate = new Date(startTime + futureX * dayInMs);
        const predictedCount = Math.max(0, Math.round(m * futureX + b)); // Cannot have negative jobs
        predictions.push({
            date: futureDate.toISOString(),
            predictedCount
        });
    }

    return predictions;
}

// Aggregation Helpers
export function getTopSkills(jobs: JobPosting[]): SkillDemand[] {
    const skillCounts: Record<string, number> = {};
    jobs.forEach(job => {
        job.skills.forEach(skill => {
            skillCounts[skill] = (skillCounts[skill] || 0) + 1;
        });
    });

    // Real implementation for 'trend' would require time-bucketing comparison.
    // We'll mock the trend calculation for quick UI display
    return Object.entries(skillCounts)
        .map(([name, count]) => ({
            name,
            count,
            trend: (Math.random() * 30) - 10 // Mock trend -10% to +20%
        }))
        .sort((a, b) => b.count - a.count);
}

export function getCompanyStats(jobs: JobPosting[]): CompanyStats[] {
    const map: Record<string, { activeJobs: number; totalSalary: number; roles: Record<string, number> }> = {};

    jobs.forEach(job => {
        if (!map[job.company]) {
            map[job.company] = { activeJobs: 0, totalSalary: 0, roles: {} };
        }
        map[job.company].activeJobs += 1;
        map[job.company].totalSalary += job.salary;

        map[job.company].roles[job.role] = (map[job.company].roles[job.role] || 0) + 1;
    });

    return Object.entries(map).map(([name, data]) => {
        const topRoles = Object.entries(data.roles)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(r => r[0]);

        return {
            name,
            activeJobs: data.activeJobs,
            avgSalary: Math.round(data.totalSalary / data.activeJobs),
            topRoles
        };
    }).sort((a, b) => b.activeJobs - a.activeJobs);
}
