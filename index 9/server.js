const express     = require('express');
const mongoose    = require('mongoose');
const bcrypt      = require('bcryptjs');
const jwt         = require('jsonwebtoken');

const User                 = require('./models/User');
const { protect, JWT_SECRET } = require('./middleware/auth');

const app       = express();
const PORT      = 3000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/authDB';
// For MongoDB Atlas:
// const MONGO_URI = 'mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/authDB';

/* ================= MIDDLEWARE ================= */
app.use(express.json());

/* ================= REGISTER ================= */
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    // ---- Validation ----
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required.' });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'A valid email is required.' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    // ---- Duplicate check ----
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: 'This email is already registered.' });
    }

    // ---- Create (pre-save hook hashes the password) ----
    const user = await User.create({ name, email, password });

    res.status(201).json({
      message: 'User registered successfully',
      data: { id: user._id, name: user.name, email: user.email }   // no password!
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not register user', details: err.message });
  }
});

/* ================= LOGIN ================= */
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    // Generic message for both cases — prevents email enumeration
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // ---- Issue the JWT ----
    const token = jwt.sign(
      { id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not log in', details: err.message });
  }
});

/* ================= PROTECTED PROFILE ================= */
app.get('/api/auth/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.status(200).json({ data: user });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch profile' });
  }
});

/* ================= START SERVER AFTER DB CONNECTS ================= */
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✔ Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Auth API running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('✖ MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

startServer();