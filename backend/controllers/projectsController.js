import Project from '../models/Project.js';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import CheckIn from '../models/CheckIn.js';
import Feedback from '../models/Feedback.js';
import Risk from '../models/Risk.js';
import { calculateHealthScore, getProjectStatus } from '../helpers/healthScore.js';

export const getProjects = async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'client') {
            query.client = req.user.userId;
        } else if (req.user.role === 'employee') {
            query.employees = req.user.userId;
        }

        const projects = await Project.find(query)
            .populate('client', 'name email')
            .populate('employees', 'name email')
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 });

        res.json({ projects });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('client', 'name email')
            .populate('employees', 'name email')
            .populate('createdBy', 'name');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const isClient = project.client._id.toString() === req.user.userId;
        const isEmployee = project.employees.some(emp => emp._id.equals(req.user.userId));
        const isAdmin = req.user.role === 'admin';

        if (!isClient && !isEmployee && !isAdmin) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json({ project });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const createProject = async (req, res) => {
    try {
        const { name, description, startDate, endDate, clientId, employeeIds } = req.body;

        if (!name || !description || !startDate || !endDate || !clientId) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const client = await User.findById(clientId);
        if (!client || client.role !== 'client') {
            return res.status(400).json({ message: 'Invalid client' });
        }

        if (employeeIds && employeeIds.length > 0) {
            const employees = await User.find({ _id: { $in: employeeIds }, role: 'employee' });
            if (employees.length !== employeeIds.length) {
                return res.status(400).json({ message: 'Invalid employee selection' });
            }
        }

        const project = await Project.create({
            name,
            description,
            startDate,
            endDate,
            client: clientId,
            employees: employeeIds || [],
            createdBy: req.user.userId,
        });

        await Activity.create({
            project: project._id,
            user: req.user.userId,
            activityType: 'project-created',
            description: `Project "${name}" was created`,
        });

        const populatedProject = await Project.findById(project._id)
            .populate('client', 'name email')
            .populate('employees', 'name email')
            .populate('createdBy', 'name');

        res.status(201).json({ project: populatedProject, message: 'Project created successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const updateProject = async (req, res) => {
    try {
        const { name, description, startDate, endDate, clientId, employeeIds, status } = req.body;

        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const oldStatus = project.status;

        if (name) project.name = name;
        if (description) project.description = description;
        if (startDate) project.startDate = startDate;
        if (endDate) project.endDate = endDate;
        if (clientId) project.client = clientId;
        if (employeeIds) project.employees = employeeIds;
        if (status) project.status = status;

        await project.save();

        if (status && status !== oldStatus) {
            const activity = new Activity({
                project: project._id,
                user: req.user.userId,
                activityType: 'status-change',
                description: `Project status changed from ${oldStatus} to ${status}`,
            });
            await activity.save();
        }

        const updatedProject = await Project.findById(project._id)
            .populate('client', 'name email')
            .populate('employees', 'name email')
            .populate('createdBy', 'name');

        res.json({ project: updatedProject, message: 'Project updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        await CheckIn.deleteMany({ project: req.params.id });
        await Feedback.deleteMany({ project: req.params.id });
        await Risk.deleteMany({ project: req.params.id });
        await Activity.deleteMany({ project: req.params.id });
        await Project.findByIdAndDelete(req.params.id);

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const recalculateProjectHealth = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const healthScore = await calculateHealthScore(req.params.id);
        const status = getProjectStatus(healthScore);

        project.healthScore = healthScore;
        project.status = status;
        await project.save();

        res.json({ healthScore, status });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
