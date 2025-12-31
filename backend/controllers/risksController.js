import Risk from '../models/Risk.js';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';
import { calculateHealthScore, getProjectStatus } from '../helpers/healthScore.js';

export const getProjectRisks = async (req, res) => {
    try {
        const risks = await Risk.find({ project: req.params.projectId })
            .populate('createdBy', 'name email role')
            .sort({ createdAt: -1 });
        res.json({ risks });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

export const getAllRisks = async (req, res) => {
    try {
        const risks = await Risk.find()
            .populate('project', 'name')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });
        res.json({ risks });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

export const getRisksByStatus = async (req, res) => {
    try {
        const risks = await Risk.find({ status: req.params.status })
            .populate('project', 'name')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });
        res.json({ risks });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

export const createRisk = async (req, res) => {
    try {
        const { projectId, title, severity, mitigationPlan } = req.body;
        if (!projectId || !title || !severity || !mitigationPlan) {
            return res.status(400).json({ message: 'Missing Required Fields' });
        }

        const project = await Project.findOne({
            _id: projectId,
            employees: req.user.userId
        });
        if (!project) {
            return res.status(404).json({ message: 'Project not found or you are not assigned' });
        }

        const risk = new Risk({
            project: projectId,
            createdBy: req.user.userId,
            title,
            severity,
            mitigationPlan,
        });

        await risk.save();

        const activity = new Activity({
            project: projectId,
            user: req.user.userId,
            activityType: 'risk',
            description: `${severity} severity risk created: ${title}`,
        });

        await activity.save();

        const healthScore = await calculateHealthScore(projectId);
        const status = getProjectStatus(healthScore);
        await Project.findByIdAndUpdate(projectId, { healthScore, status });

        const populatedRisk = await Risk.findById(risk._id)
            .populate('createdBy', 'name email')
            .populate('project', 'name');
        res.status(201).json({ risk: populatedRisk, message: 'Risk created successfully' });
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Server error' });
    }
};

export const updateRisk = async (req, res) => {
    try {
        const { status } = req.body;
        if (!status || !['Open', 'Resolved'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const risk = await Risk.findById(req.params.id);
        if (!risk) {
            return res.status(404).json({ message: 'Risk not found' });
        }

        risk.status = status;
        if (status === 'Resolved') {
            risk.resolvedAt = new Date();
        }
        await risk.save();

        const activity = new Activity({
            project: risk.project,
            user: req.user.userId,
            activityType: 'risk',
            description: `Risk "${risk.title}" marked as ${status}`,
        });
        await activity.save();

        const healthScore = await calculateHealthScore(risk.project);
        const projectStatus = getProjectStatus(healthScore);
        await Project.findByIdAndUpdate(risk.project, { healthScore, status: projectStatus });

        const updatedRisk = await Risk.findById(risk._id)
            .populate('createdBy', 'name email')
            .populate('project', 'name');
        res.json({ risk: updatedRisk, message: 'Risk updated successfully' });
    } catch (error) {
        console.error('Update risk error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const deleteRisk = async (req, res) => {
    try {
        const risk = await Risk.findById(req.params.id);
        if (!risk) {
            return res.status(404).json({ message: 'Risk not found' });
        }

        await Risk.findByIdAndDelete(req.params.id);

        const healthScore = await calculateHealthScore(risk.project);
        const status = getProjectStatus(healthScore);
        await Project.findByIdAndUpdate(risk.project, { healthScore, status });

        res.json({ message: 'Risk deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
