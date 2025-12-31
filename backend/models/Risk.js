import mongoose from 'mongoose';

const riskSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Project is required'],
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Creator is required'],
    },
    title: {
        type: String,
        required: [true, 'Risk title is required'],
        trim: true,
        minlength: [5, 'Title must be at least 5 characters long'],
        maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    severity: {
        type: String,
        enum: {
            values: ['Low', 'Medium', 'High'],
            message: 'Severity must be one of: Low, Medium, or High',
        },
        required: [true, 'Severity is required'],
    },
    mitigationPlan: {
        type: String,
        required: [true, 'Mitigation plan is required'],
        trim: true,
        minlength: [10, 'Mitigation plan must be at least 10 characters long'],
        maxlength: [500, 'Mitigation plan cannot exceed 500 characters'],
    },
    status: {
        type: String,
        enum: {
            values: ['Open', 'Resolved'],
            message: 'Status must be either Open or Resolved',
        },
        default: 'Open',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    resolvedAt: {
        type: Date,
    },
});

export default mongoose.model('Risk', riskSchema);
