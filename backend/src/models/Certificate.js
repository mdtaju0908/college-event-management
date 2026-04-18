import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema({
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
        enum: ['STUDENT', 'VOLUNTEER'],
        required: true
    },
    referenceNumber: {
        type: String,
        required: true,
        unique: true
    },
    pdfUrl: String,
    status: {
        type: String,
        enum: ['ISSUED', 'REVOKED', 'PENDING'],
        default: 'PENDING'
    },
    issuedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const Certificate = mongoose.model('Certificate', certificateSchema);

export default Certificate;
