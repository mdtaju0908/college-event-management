import mongoose from 'mongoose';

const dutySchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.ObjectId, ref: 'Event', required: true },
  volunteerId: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
  assignedBy: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String },
  status: { type: String, enum: ['ASSIGNED', 'ACCEPTED', 'COMPLETED', 'ABSENT'], default: 'ASSIGNED' },
}, { timestamps: true });

const Duty = mongoose.model('Duty', dutySchema);
export default Duty;

