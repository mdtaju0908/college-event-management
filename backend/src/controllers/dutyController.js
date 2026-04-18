import Duty from '../models/Duty.js';
import Event from '../models/Event.js';
import User from '../models/User.js';

// @desc    Assign duty to a volunteer
// @route   POST /api/duties
// @access  Private/Admin
export const assignDuty = async (req, res) => {
  try {
    const { eventId, volunteerId, title, description } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    const volunteer = await User.findById(volunteerId);
    if (!volunteer || volunteer.role !== 'VOLUNTEER') {
      return res.status(400).json({ success: false, message: 'Invalid volunteer' });
    }
    const duty = await Duty.create({
      eventId,
      volunteerId,
      assignedBy: req.user.id,
      title,
      description,
    });
    res.status(201).json({ success: true, data: duty });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Get duties assigned to current volunteer
// @route   GET /api/duties/my
// @access  Private/Volunteer
export const getMyDuties = async (req, res) => {
  try {
    const duties = await Duty.find({ volunteerId: req.user.id }).populate('eventId', 'title code date');
    res.status(200).json({ success: true, count: duties.length, data: duties });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Respond to a duty (accept/reject)
// @route   POST /api/duties/:id/respond
// @access  Private/Volunteer
export const respondDuty = async (req, res) => {
  try {
    const duty = await Duty.findById(req.params.id);
    if (!duty) return res.status(404).json({ success: false, message: 'Duty not found' });
    if (duty.volunteerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to respond to this duty' });
    }
    duty.status = req.body.status;
    await duty.save();
    res.status(200).json({ success: true, data: duty });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

