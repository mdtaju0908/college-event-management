import User from '../models/User.js';
import Event from '../models/Event.js';
import Form from '../models/Form.js';
import Certificate from '../models/Certificate.js';

// @desc    Get all admins (Faculty/HOD)
// @route   GET /api/owner/admins
// @access  Private/Owner
export const getAdmins = async (req, res) => {
    try {
        const admins = await User.find({ role: 'ADMIN' }).select('-password');
        
        // Enhance admin data with their activity stats
        const adminsWithStats = await Promise.all(admins.map(async (admin) => {
            const eventCount = await Event.countDocuments({ createdBy: admin._id });
            const formCount = await Form.countDocuments({ createdBy: admin._id });
            
            return {
                ...admin.toObject(),
                stats: {
                    events: eventCount,
                    forms: formCount
                }
            };
        }));

        res.status(200).json({
            success: true,
            data: adminsWithStats
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Update admin status (Approve/Block)
// @route   PATCH /api/owner/admin/:id/status
// @access  Private/Owner
export const updateAdminStatus = async (req, res) => {
    const { status } = req.body; // 'ACTIVE', 'BLOCKED', 'PENDING'

    if (!['ACTIVE', 'BLOCKED', 'PENDING'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status'
        });
    }

    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.role !== 'ADMIN') {
            return res.status(400).json({
                success: false,
                message: 'Can only update status of admins'
            });
        }

        user.status = status;
        await user.save();

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Delete admin
// @route   DELETE /api/owner/admin/:id
// @access  Private/Owner
export const deleteAdmin = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.role !== 'ADMIN') {
            return res.status(400).json({
                success: false,
                message: 'Can only delete admins'
            });
        }

        await user.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Admin deleted successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Get system stats
// @route   GET /api/owner/stats
// @access  Private/Owner
export const getStats = async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'STUDENT' });
        const totalVolunteers = await User.countDocuments({ role: 'VOLUNTEER' });
        const totalAdmins = await User.countDocuments({ role: 'ADMIN' });
        const totalEvents = await Event.countDocuments();
        const totalForms = await Form.countDocuments();
        const totalCertificates = await Certificate.countDocuments();

        res.status(200).json({
            success: true,
            data: {
                users: {
                    students: totalStudents,
                    volunteers: totalVolunteers,
                    admins: totalAdmins
                },
                content: {
                    events: totalEvents,
                    forms: totalForms,
                    certificates: totalCertificates
                }
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};
