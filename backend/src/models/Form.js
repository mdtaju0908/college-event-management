import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
    label: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['text', 'email', 'checkbox', 'dropdown'],
        default: 'text'
    },
    options: [String], // For MCQ, Dropdown, Checkbox
    required: {
        type: Boolean,
        default: false
    }
});

const formSchema = new mongoose.Schema({
    eventId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Event',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: String,
    questions: [questionSchema],
    roleAccess: {
        type: String,
        enum: ['STUDENT', 'VOLUNTEER', 'ALL'],
        default: 'ALL'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Form = mongoose.model('Form', formSchema);

export default Form;
