import Project from '../models/Project.js';
import CheckIn from '../models/CheckIn.js';
import Feedback from '../models/Feedback.js';
import Risk from '../models/Risk.js';

// calculate project health score based on multiple factors
const calculateHealthScore = async (projectId) => {
    try {
        const project = await Project.findById(projectId);
        if (!project) return 100;

        let score = 100;
        const now = new Date();
        const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

        // get recent feedback and check-ins
        const [recentFeedback, recentCheckIns, openRisks] = await Promise.all([
            Feedback.find({ project: projectId, createdAt: { $gte: twoWeeksAgo } }),
            CheckIn.find({ project: projectId, createdAt: { $gte: twoWeeksAgo } }),
            Risk.find({ project: projectId, status: 'Open' })
        ]);



        // factor 1: client satisfaction (30% weight)
        if (recentFeedback.length > 0) {
            const avgSatisfaction = recentFeedback.reduce((sum, f) => sum + f.satisfactionRating, 0) / recentFeedback.length;
            const satisfactionScore = (avgSatisfaction / 5) * 30;
            score -= (30 - satisfactionScore);
        }

        // factor 2: employee confidence (25% weight)
        if (recentCheckIns.length > 0) {
            const avgConfidence = recentCheckIns.reduce((sum, c) => sum + c.confidenceLevel, 0) / recentCheckIns.length;
            const confidenceScore = (avgConfidence / 5) * 25;
            score -= (25 - confidenceScore);
        }



        // factor 3: progress vs timeline (25% weight)
        const projectDuration = project.endDate - project.startDate;
        const elapsed = now - project.startDate;
        const expectedProgress = Math.min((elapsed / projectDuration) * 100, 100);
        
        
        if (recentCheckIns.length > 0) {
            const latestCheckIn = recentCheckIns.sort((a, b) => b.createdAt - a.createdAt)[0];
            const actualProgress = latestCheckIn.completionPercentage;
            const progressDiff = expectedProgress - actualProgress; // how far behind?

            if (progressDiff > 20) score -= 25;
            else if (progressDiff > 10) score -= 15;
            else if (progressDiff > 5) score -= 10;
        }


        // factor 4: flagged issues (10% weight)
        const flaggedCount = recentFeedback.filter(f => f.issueFlagged).length;
        score -= Math.min(flaggedCount * 5, 10);

        // factor 5: open risks (10% weight)
        const highRisks = openRisks.filter(r => r.severity === 'High').length;
        const mediumRisks = openRisks.filter(r => r.severity === 'Medium').length;
        score -= (highRisks * 5 + mediumRisks * 2);
        // ensures the score stays between 0 and 100
        return Math.max(0, Math.min(100, Math.round(score)));
    } catch (error) {
        console.log(error)
        return 100;
    }
};

// get project status from health score
const getProjectStatus = (healthScore) => {
    if (healthScore >= 80) return 'On Track';
    if (healthScore >= 60) return 'At Risk';
    return 'Critical';
};

export { calculateHealthScore, getProjectStatus };
