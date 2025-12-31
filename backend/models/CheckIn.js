import mongoose from 'mongoose';

const checkInSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Project is required'],
    },
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Employee is required'],
    },
    weekStartDate: {
        type: Date,
        required: [true, 'Week start date is required'],
    },
    progressSummary: {
        type: String,
        required: [true, 'Progress summary is required'],
        trim: true,
        minlength: [10, 'Progress summary must be at least 10 characters long'],
        maxlength: [500, 'Progress summary cannot exceed 500 characters'],
    },
    blockers: {
        type: String,
        default: '',
        maxlength: [500, 'Blockers field cannot exceed 500 characters'],
    },
    confidenceLevel: {
        type: Number,
        required: [true, 'Confidence level is required'],
        min: [1, 'Confidence level must be between 1 and 5'],
        max: [5, 'Confidence level must be between 1 and 5'],
    },
    completionPercentage: {
        type: Number,
        required: [true, 'Completion percentage is required'],
        min: [0, 'Completion percentage must be between 0 and 100'],
        max: [100, 'Completion percentage must be between 0 and 100'],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Compound index to ensure one check-in per employee per project per week
checkInSchema.index({ project: 1, employee: 1, weekStartDate: 1 }, { unique: true });

export default mongoose.model('CheckIn', checkInSchema);
