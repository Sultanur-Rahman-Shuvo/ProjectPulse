import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Project is required'],
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User is required'],
    },
    activityType: {
        type: String,
        enum: {
            values: ['check-in', 'feedback', 'risk', 'status-change', 'project-created', 'project-updated'],
            message: 'Invalid activity type',
        },
        required: [true, 'Activity type is required'],
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.model('Activity', activitySchema);
