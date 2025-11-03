const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const path = require('path');

const Admin = require('./models/Admin');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const Event = require('./models/Event');
const Patient = require('./models/Patient');

const app = express();
const PORT = process.env.PORT || 3000;

const MONGO_URI = 'mongodb://localhost:27017/hospitaldb';

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
  secret: 'replace_this_with_env_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 }
}));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Seed default admin if not exists
async function seedAdmin() {
  const adminUser = await Admin.findOne({ username: 'admin' });
  if (!adminUser) {
    const hash = await bcrypt.hash('admin123', 10);
    await Admin.create({ username: 'admin', passwordHash: hash });
    console.log('Seeded default admin: admin / admin123');
  }
}
seedAdmin().catch(console.error);

// Public API: list doctors
app.get('/api/doctors', async (req, res) => {
  const docs = await Doctor.find({}, '-passwordHash').lean();
  res.json(docs);
});

// Who am I
app.get('/api/whoami', (req, res) => {
  res.json({ role: req.session.role || null });
});

// Patient signup
app.post('/api/patient/signup', async (req, res) => {
  try {
    const { username, password, name, email, mobile } = req.body;
    if (!username || !password || !name || !email) return res.status(400).json({ error: 'Missing fields' });
    const exists = await Patient.findOne({ username });
    if (exists) return res.status(400).json({ error: 'Username exists' });
    const hash = await bcrypt.hash(password, 10);
    const p = await Patient.create({ username, passwordHash: hash, name, email, mobile });
    req.session.role = 'patient';
    req.session.userId = p._id;
    res.json({ ok: true, patient: { _id: p._id, name: p.name, email: p.email } });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// Patient login
app.post('/api/patient/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const p = await Patient.findOne({ username });
    if (!p) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, p.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    req.session.role = 'patient';
    req.session.userId = p._id;
    res.json({ ok: true });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// Patient: get own profile
app.get('/api/patient/me', async (req, res) => {
  if (req.session.role !== 'patient') return res.status(403).json({ error: 'Forbidden' });
  const p = await Patient.findById(req.session.userId, '-passwordHash').lean();
  res.json(p);
});

// Public API: list events
app.get('/api/events', async (req, res) => {
  const ev = await Event.find().sort({ createdAt: -1 }).lean();
  res.json(ev);
});

// Admin: create event
app.post('/api/admin/events', async (req, res) => {
  if (req.session.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const { title, category, date, desc, image } = req.body;
  if (!title) return res.status(400).json({ error: 'Missing title' });
  const e = await Event.create({ title, category, date, desc, image });
  res.json({ ok: true, event: e });
});

// Admin: delete event
app.delete('/api/admin/events/:id', async (req, res) => {
  if (req.session.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  await Event.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Patient: create appointment (must be logged in as patient)
app.post('/api/appointments', async (req, res) => {
  try {
    if (req.session.role !== 'patient') return res.status(403).json({ error: 'Only patients can create appointments' });
    const { disease, doctorId } = req.body;
    if (!disease || !doctorId) return res.status(400).json({ error: 'Missing fields' });
    const p = await Patient.findById(req.session.userId);
    const appt = await Appointment.create({ patientName: p.name, email: p.email, mobile: p.mobile || '', disease, doctor: doctorId, patient: p._id });
    res.json({ ok: true, appointment: appt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Patient: list own appointments
app.get('/api/patient/appointments', async (req, res) => {
  if (req.session.role !== 'patient') return res.status(403).json({ error: 'Forbidden' });
  const appts = await Appointment.find({ patient: req.session.userId }).populate('doctor').sort({ createdAt: -1 }).lean();
  res.json(appts);
});

// Admin login
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username });
  if (!admin) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  req.session.role = 'admin';
  req.session.userId = admin._id;
  res.json({ ok: true });
});

// Admin: manage doctors
app.get('/api/admin/doctors', async (req, res) => {
  if (req.session.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const docs = await Doctor.find({}, '-passwordHash').lean();
  res.json(docs);
});

// Admin: list all appointments (for admin dashboard)
app.get('/api/admin/appointments', async (req, res) => {
  if (req.session.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const appts = await Appointment.find().populate('doctor').sort({ createdAt: -1 }).lean();
  res.json(appts);
});

// Admin: update appointment (status / scheduledAt)
app.put('/api/admin/appointments/:id', async (req, res) => {
  if (req.session.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const { status, scheduledAt } = req.body;
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ error: 'Appointment not found' });
  if (status) appt.status = status;
  if (scheduledAt) appt.scheduledAt = new Date(scheduledAt);
  await appt.save();
  const populated = await Appointment.findById(appt._id).populate('doctor').lean();
  res.json({ ok: true, appointment: populated });
});

app.post('/api/admin/doctors', async (req, res) => {
  if (req.session.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const { name, specialization, email, password, photo } = req.body;
  if (!name || !specialization || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  const hash = await bcrypt.hash(password, 10);
  const doc = await Doctor.create({ name, specialization, email, passwordHash: hash, photo: photo || undefined, createdByAdmin: true });
  res.json({ ok: true, doctor: { _id: doc._id, name: doc.name, specialization: doc.specialization, email: doc.email } });
});

app.delete('/api/admin/doctors/:id', async (req, res) => {
  if (req.session.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  await Doctor.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Doctor login
app.post('/api/doctor/login', async (req, res) => {
  const { email, password } = req.body;
  const doctor = await Doctor.findOne({ email });
  if (!doctor) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, doctor.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  req.session.role = 'doctor';
  req.session.userId = doctor._id;
  res.json({ ok: true });
});

// Doctor: list appointments for logged-in doctor
app.get('/api/doctor/appointments', async (req, res) => {
  if (req.session.role !== 'doctor') return res.status(403).json({ error: 'Forbidden' });
  const appts = await Appointment.find({ doctor: req.session.userId }).sort({ createdAt: -1 }).lean();
  res.json(appts);
});

// Doctor accepts appointment (set scheduledAt)
app.put('/api/doctor/appointments/:id/accept', async (req, res) => {
  if (req.session.role !== 'doctor') return res.status(403).json({ error: 'Forbidden' });
  const { scheduledAt } = req.body;
  const appt = await Appointment.findOne({ _id: req.params.id, doctor: req.session.userId });
  if (!appt) return res.status(404).json({ error: 'Appointment not found' });
  appt.status = 'accepted';
  appt.scheduledAt = scheduledAt ? new Date(scheduledAt) : new Date();
  await appt.save();
  res.json({ ok: true, appointment: appt });
});

// Doctor rejects appointment
app.put('/api/doctor/appointments/:id/reject', async (req, res) => {
  if (req.session.role !== 'doctor') return res.status(403).json({ error: 'Forbidden' });
  const appt = await Appointment.findOne({ _id: req.params.id, doctor: req.session.userId });
  if (!appt) return res.status(404).json({ error: 'Appointment not found' });
  appt.status = 'rejected';
  // clear scheduledAt when rejecting
  appt.scheduledAt = undefined;
  await appt.save();
  res.json({ ok: true, appointment: appt });
});

// Logout
app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.listen(PORT, () => console.log('Server listening on port', PORT));
