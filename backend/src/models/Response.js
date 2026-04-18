import mongoose from 'mongoose';

const responseSchema = new mongoose.Schema({
    formId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Form',
        required: true
    },
    userId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    eventId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Event',
        required: true
    },
    roleType: {
        type: String,
        enum: ['STUDENT', 'VOLUNTEER', 'ADMIN', 'OWNER'],
        required: true
    },
    answers: [
        {
            questionId: String,
            answer: mongoose.Schema.Types.Mixed
        }
    ],
    submittedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const Response = mongoose.model('Response', responseSchema);

export default Response;
