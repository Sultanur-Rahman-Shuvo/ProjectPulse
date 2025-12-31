import Feedback from '../models/Feedback.js';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';
import { calculateHealthScore, getProjectStatus } from '../helpers/healthScore.js';
import { getWeekStartDate } from '../helpers/dateUtils.js';

export const getProjectFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.find({ project: req.params.projectId })
            .populate('client', 'name email')
            .sort({ createdAt: -1 });
        res.json({ feedback });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getMyFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.find({ client: req.user.userId })
            .populate('project', 'name')
            .sort({ createdAt: -1 });
        res.json({ feedback });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const checkWeeklyFeedback = async (req, res) => {
    try {
        const weekStart = getWeekStartDate();
        const existing = await Feedback.findOne({
            project: req.params.projectId,
            client: req.user.userId,
            weekStartDate: weekStart,
        });
        res.json({ hasSubmitted: !!existing, feedback: existing });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const submitFeedback = async (req, res) => {
    try {
        const { projectId, satisfactionRating, communicationRating, comments, issueFlagged } = req.body;
        if (!projectId || !satisfactionRating || !communicationRating) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        if (project.client.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'You are not the client for this project' });
        }

        const weekStart = getWeekStartDate();
        const existing = await Feedback.findOne({
            project: projectId,
            client: req.user.userId,
            weekStartDate: weekStart,
        });



        if (existing) {
            return res.status(400).json({ message: 'You have already submitted feedback for this week' });
        }

        const feedback = await Feedback.create({
            project: projectId,
            client: req.user.userId,
            weekStartDate: weekStart,
            satisfactionRating,
            communicationRating,
            comments: comments || '',
            issueFlagged: issueFlagged || false,
        });

        await Activity.create({
            project: projectId,
            user: req.user.userId,
            activityType: 'feedback',
            description: `Client feedback submitted (Satisfaction: ${satisfactionRating}/5${issueFlagged ? ', Issue Flagged' : ''})`,
        });

        const healthScore = await calculateHealthScore(projectId);
        const status = getProjectStatus(healthScore);
        await Project.findByIdAndUpdate(projectId, { healthScore, status });

        const populatedFeedback = await Feedback.findById(feedback._id)
            .populate('client', 'name email')
            .populate('project', 'name');
        res.status(201).json({ feedback: populatedFeedback, message: 'Feedback submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
