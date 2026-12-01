const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

const app       = express();
const PORT      = 3000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/mernTasks';
// For MongoDB Atlas:
// const MONGO_URI = 'mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/mernTasks';

/* ---------- MIDDLEWARE ---------- */
app.use(cors());            // allow the React dev server (5173) to call this API
app.use(express.json());    // parse JSON request bodies

/* ---------- ROUTES ---------- */
app.use('/api/auth',  authRoutes);
app.use('/api/tasks', taskRoutes);

/* ---------- START ---------- */
async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✔ Connected to MongoDB');

    app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
  } catch (err) {
    console.error('✖ MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

start();