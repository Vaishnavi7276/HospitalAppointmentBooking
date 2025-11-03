const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialization: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  photo: { type: String, default: 'https://via.placeholder.com/150?text=Dr' },
  createdByAdmin: { type: Boolean, default: true }
});

module.exports = mongoose.model('Doctor', DoctorSchema);
