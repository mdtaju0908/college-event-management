import Event from '../models/Event.js';
import User from '../models/User.js';
import Form from '../models/Form.js';
import Certificate from '../models/Certificate.js';
import Duty from '../models/Duty.js';
import Response from '../models/Response.js';

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getAdminStats = async (req, res) => {
    try {
        const adminId = req.user._id;
        
        // Events created by this admin
        const events = await Event.find({ adminId });
        const eventIds = events.map(e => e._id);
        
        const totalEvents = events.length;
        const activeEvents = events.filter(e => e.status === 'ONGOING' || e.status === 'UPCOMING').length;
        
        // Count total participants (Students & Volunteers) across all events
        // Assuming Response model links user to event
        const totalStudents = await Response.countDocuments({ eventId: { $in: eventIds }, roleType: 'STUDENT' });
        const totalVolunteers = await Response.countDocuments({ eventId: { $in: eventIds }, roleType: 'VOLUNTEER' });
        
        const certificatesIssued = await Certificate.countDocuments({ eventId: { $in: eventIds } });
        
        res.status(200).json({
            success: true,
            data: {
                totalEvents,
                activeEvents,
                totalStudents,
                totalVolunteers,
                certificatesIssued
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get all events created by admin
// @route   GET /api/admin/events
// @access  Private (Admin)
export const getAdminEvents = async (req, res) => {
    try {
        const events = await Event.find({ adminId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: events });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get participants (Students/Volunteers) for an event
// @route   GET /api/admin/events/:eventId/participants
// @access  Private (Admin)
export const getEventParticipants = async (req, res) => {
    try {
        const { eventId } = req.params;
        const { role } = req.query; // 'STUDENT' or 'VOLUNTEER' or undefined for all
        
        let query = { eventId };
        if (role) query.roleType = role;
        
        const participants = await Response.find(query)
            .populate('userId', 'name email')
            .populate('formId', 'title');
            
        res.status(200).json({ success: true, data: participants });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Assign Duty to Volunteer
// @route   POST /api/admin/duties
// @access  Private (Admin)
export const assignDuty = async (req, res) => {
    try {
        const { eventId, volunteerId, title, description } = req.body;
        
        const duty = await Duty.create({
            eventId,
            volunteerId,
            assignedBy: req.user._id,
            title,
            description
        });
        
        res.status(201).json({ success: true, data: duty });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get Duties for an event
// @route   GET /api/admin/events/:eventId/duties
// @access  Private (Admin)
export const getEventDuties = async (req, res) => {
    try {
        const duties = await Duty.find({ eventId: req.params.eventId })
            .populate('volunteerId', 'name email');
        res.status(200).json({ success: true, data: duties });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Update Duty Status
// @route   PATCH /api/admin/duties/:id/status
// @access  Private (Admin)
export const updateDutyStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const duty = await Duty.findByIdAndUpdate(
            req.params.id, 
            { status },
            { new: true }
        );
        res.status(200).json({ success: true, data: duty });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Manage Certificates (Approve/Reject) - Placeholder if needed specifically for admin approval
// @route   PATCH /api/admin/certificates/:id/status
// @access  Private (Admin)
export const updateCertificateStatus = async (req, res) => {
    try {
        const { status } = req.body; // APPROVED, REJECTED
        const certificate = await Certificate.findByIdAndUpdate(
            req.params.id,
            { status }, // Assuming Certificate model has status, if not, we might need to add it or this is just for verification
            { new: true }
        );
        res.status(200).json({ success: true, data: certificate });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
