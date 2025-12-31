import Project from '../models/Project.js';
import CheckIn from '../models/CheckIn.js';
import Feedback from '../models/Feedback.js';
import Risk from '../models/Risk.js';
import { getWeekStartDate } from '../helpers/dateUtils.js';

export const getAdminStats = async (req, res) => {
    try {
        const totalProjects = await Project.countDocuments();
        const onTrackProjects = await Project.countDocuments({ status: 'On Track' });
        const atRiskProjects = await Project.countDocuments({ status: 'At Risk' });
        const criticalProjects = await Project.countDocuments({ status: 'Critical' });
        const completedProjects = await Project.countDocuments({ status: 'Completed' });

        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const allProjects = await Project.find({ status: { $ne: 'Completed' } });
        const projectsMissingCheckIns = [];

        for (const project of allProjects) {
            const recentCheckIns = await CheckIn.find({
                project: project._id,
                createdAt: { $gte: sevenDaysAgo },
            });

            if (recentCheckIns.length === 0 && project.employees.length > 0) {
                projectsMissingCheckIns.push({
                    id: project._id,
                    name: project.name,
                    status: project.status,
                });
            }
        }

        const highRiskProjects = await Project.find({
            $or: [{ status: 'Critical' }, { status: 'At Risk' }],
        })
            .populate('client', 'name')
            .populate('employees', 'name')
            .limit(10);

        const openRisksCount = await Risk.countDocuments({ status: 'Open' });
        const highSeverityRisks = await Risk.countDocuments({ status: 'Open', severity: 'High' });

        res.json({
            stats: {
                totalProjects,
                onTrackProjects,
                atRiskProjects,
                criticalProjects,
                completedProjects,
                openRisksCount,
                highSeverityRisks,
            },
            projectsMissingCheckIns,
            highRiskProjects,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getEmployeeStats = async (req, res) => {
    try {
        const assignedProjects = await Project.find({
            employees: req.user.userId,
        }).populate('client', 'name');

        const weekStart = getWeekStartDate();
        const pendingCheckIns = [];

        for (const project of assignedProjects) {
            const existing = await CheckIn.findOne({
                project: project._id,
                employee: req.user.userId,
                weekStartDate: weekStart,
            });
            if (!existing) {
                pendingCheckIns.push({ projectId: project._id, projectName: project.name });
            }
        }

        const openRisks = await Risk.find({
            project: { $in: assignedProjects.map(p => p._id) },
            status: 'Open',
        }).populate('project', 'name');

        res.json({
            stats: {
                assignedProjectsCount: assignedProjects.length,
                pendingCheckInsCount: pendingCheckIns.length,
                openRisksCount: openRisks.length,
            },
            assignedProjects,
            pendingCheckIns,
            openRisks,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getClientStats = async (req, res) => {
    try {
        const assignedProjects = await Project.find({
            client: req.user.userId,
        }).populate('employees', 'name');

        const weekStart = getWeekStartDate();
        const pendingFeedback = [];

        for (const project of assignedProjects) {
            const existing = await Feedback.findOne({
                project: project._id,
                client: req.user.userId,
                weekStartDate: weekStart,
            });
            if (!existing) {
                pendingFeedback.push({ projectId: project._id, projectName: project.name });
            }
        }

        res.json({
            stats: {
                assignedProjectsCount: assignedProjects.length,
                pendingFeedbackCount: pendingFeedback.length,
            },
            assignedProjects,
            pendingFeedback,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
