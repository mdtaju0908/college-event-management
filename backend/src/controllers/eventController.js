import Event from '../models/Event.js';
import User from '../models/User.js';

// @desc    Create new event
// @route   POST /api/events
// @access  Private/Admin
export const createEvent = async (req, res) => {
    try {
        req.body.adminId = req.user.id;
        const year = new Date().getFullYear();
        const genCode = () => {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            let suffix = '';
            for (let i = 0; i < 4; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
            return `EVT-${year}-${suffix}`;
        };
        let code = genCode();
        let exists = await Event.findOne({ code });
        while (exists) {
            code = genCode();
            exists = await Event.findOne({ code });
        }
        req.body.code = code;
        const event = await Event.create(req.body);

        res.status(201).json({
            success: true,
            data: event
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Get all events
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res) => {
    try {
        const events = await Event.find().populate('adminId', 'name email');

        res.status(200).json({
            success: true,
            count: events.length,
            data: events
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
export const getEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id).populate('adminId', 'name email');

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        res.status(200).json({
            success: true,
            data: event
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private/Admin
export const updateEvent = async (req, res) => {
    try {
        let event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Make sure user is event admin or owner
        if (event.adminId.toString() !== req.user.id && req.user.role !== 'OWNER') {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to update this event'
            });
        }

        event = await Event.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: event
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private/Admin
export const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Make sure user is event admin or owner
        if (event.adminId.toString() !== req.user.id && req.user.role !== 'OWNER') {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to delete this event'
            });
        }

        await event.deleteOne();

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Join an event as student
// @route   POST /api/events/:id/join
// @access  Private/Student
export const joinEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        if (!event.registrationOpen) {
            return res.status(400).json({
                success: false,
                message: 'Registrations are closed for this event'
            });
        }

        // Increment student count (In production, use a Participation model to track individual users)
        event.studentsCount += 1;
        await event.save();

        res.status(200).json({
            success: true,
            message: 'Joined event successfully'
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};
