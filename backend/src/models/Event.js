import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add an event title'],
        trim: true
    },
    code: {
        type: String,
        required: [true, 'Please add an event code'],
        unique: true,
        uppercase: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add an event description']
    },
    date: {
        type: Date,
        required: [true, 'Please add an event date']
    },
    startTime: String,
    endTime: String,
    venue: String,
    adminId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    studentsCount: {
        type: Number,
        default: 0
    },
    volunteersCount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'],
        default: 'UPCOMING'
    },
    registrationOpen: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Event = mongoose.model('Event', eventSchema);

export default Event;
