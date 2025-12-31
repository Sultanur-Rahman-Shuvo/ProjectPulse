import User from '../models/User.js';

export const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ users });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getUsersByRole = async (req, res) => {
    try {
        const users = await User.find({ role: req.params.role }).select('-password');
        res.json({ users });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
