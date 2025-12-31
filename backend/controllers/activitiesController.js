import Activity from '../models/Activity.js';

export const getProjectActivities = async (req, res) => {
    try {
        const activities = await Activity.find({ project: req.params.projectId })
            .populate('user', 'name email role')
            .sort({ createdAt: -1 })
            .limit(50);
        res.json({ activities });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};
