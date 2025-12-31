import CheckIn from '../models/CheckIn.js';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';
import { calculateHealthScore, getProjectStatus } from '../helpers/healthScore.js';
import { getWeekStartDate } from '../helpers/dateUtils.js';

export const getProjectCheckIns = async (req, res) => {
    try {
        const checkIns = await CheckIn.find({ project: req.params.projectId })
            .populate('employee', 'name email')
            .sort({ createdAt: -1 });
        res.json({ checkIns });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getMyCheckIns = async (req, res) => {
    try {
        const checkIns = await CheckIn.find({ employee: req.user.userId })
            .populate('project', 'name')
            .sort({ createdAt: -1 });
        res.json({ checkIns });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const checkWeeklyCheckIn = async (req, res) => {
    try {
        const weekStart = getWeekStartDate();
        const existing = await CheckIn.findOne({
            project: req.params.projectId,
            employee: req.user.userId,
            weekStartDate: weekStart,
        });
        res.json({ hasSubmitted: !!existing, checkIn: existing });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const submitCheckIn = async (req, res) => {
    try {
        const { projectId, progressSummary, blockers, confidenceLevel, completionPercentage } = req.body;
        if (!projectId || !progressSummary || !confidenceLevel || completionPercentage === undefined) {
            return res.status(400).json({ message: 'Missing Required Fields' });
        }

        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const isAssigned = project.employees.some(emp => emp.equals(req.user.userId));
        if (!isAssigned) {
            return res.status(403).json({ message: 'You are not assigned to this project' });
        }

        const weekStart = getWeekStartDate();
        const existing = await CheckIn.findOne({
            project: projectId,
            employee: req.user.userId,
            weekStartDate: weekStart,
        });
        if (existing) {
            return res.status(400).json({ message: 'You have already submitted a check-in for this week' });
        }

        const checkIn = new CheckIn({
            project: projectId,
            employee: req.user.userId,
            weekStartDate: weekStart,
            progressSummary,
            blockers: blockers || '',
            confidenceLevel,
            completionPercentage,
        });
        await checkIn.save();

        const activity = new Activity({
            project: projectId,
            user: req.user.userId,
            activityType: 'check-in',
            description: `Weekly check-in submitted (Confidence: ${confidenceLevel}/5, Progress: ${completionPercentage}%)`,
        });
        await activity.save();

        const healthScore = await calculateHealthScore(projectId);
        const status = getProjectStatus(healthScore);
        await Project.findByIdAndUpdate(projectId, { healthScore, status });

        const populatedCheckIn = await CheckIn.findById(checkIn._id)
            .populate('employee', 'name email')
            .populate('project', 'name');
        res.status(201).json({ checkIn: populatedCheckIn, message: 'Check-in submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
