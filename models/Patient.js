const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  mobile: { type: String }
});

module.exports = mongoose.model('Patient', PatientSchema);
