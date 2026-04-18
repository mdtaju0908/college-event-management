import mongoose from 'mongoose';

const certificateTemplateSchema = new mongoose.Schema({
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
    title: {
        type: String,
        default: 'Certificate of Participation'
    },
    description: {
        type: String,
        default: 'This is to certify that {{name}} has successfully participated in {{eventTitle}}.'
    },
    bgImage: String,
    logo: String,
    signature: String,
    fontFamily: {
        type: String,
        default: 'Arial'
    },
    fontSize: {
        type: Number,
        default: 24
    },
    issueDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const CertificateTemplate = mongoose.model('CertificateTemplate', certificateTemplateSchema);

export default CertificateTemplate;
