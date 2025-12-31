import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Project is required'],
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Client is required'],
    },
    weekStartDate: {
        type: Date,
        required: [true, 'Week start date is required'],
    },
    satisfactionRating: {
        type: Number,
        required: [true, 'Satisfaction rating is required'],
        min: [1, 'Satisfaction rating must be between 1 and 5'],
        max: [5, 'Satisfaction rating must be between 1 and 5'],
    },
    communicationRating: {
        type: Number,
        required: [true, 'Communication rating is required'],
        min: [1, 'Communication rating must be between 1 and 5'],
        max: [5, 'Communication rating must be between 1 and 5'],
    },
    comments: {
        type: String,
        default: '',
        maxlength: [500, 'Comments cannot exceed 500 characters'],
    },
    issueFlagged: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Compound index to ensure one feedback per client per project per week
feedbackSchema.index({ project: 1, client: 1, weekStartDate: 1 }, { unique: true });

export default mongoose.model('Feedback', feedbackSchema);
