const express = require('express');
const fs      = require('fs');
const path    = require('path');

const app      = express();
const PORT     = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'feedback.json');

/* ================= MIDDLEWARE ================= */

// Built-in middleware: parses JSON request bodies into req.body
app.use(express.json());

// Custom middleware: logs every request (method, URL, timestamp)
app.use((req, res, next) => {
  const time = new Date().toISOString();
  console.log(`[${time}] ${req.method} ${req.url}`);
  next();                       // pass control to the next middleware/route
});

/* ================= FILE HELPERS ================= */

function readFeedback() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf-8').trim();
  return raw ? JSON.parse(raw) : [];
}

function writeFeedback(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

/* ================= ROUTES ================= */

// GET /api/feedback  →  return all feedback
app.get('/api/feedback', (req, res) => {
  try {
    const list = readFeedback();
    res.status(200).json({ count: list.length, data: list });
  } catch (err) {
    res.status(500).json({ error: 'Could not read feedback data' });
  }
});

// GET /api/feedback/:id  →  return one entry
app.get('/api/feedback/:id', (req, res) => {
  try {
    const id   = Number(req.params.id);
    const list = readFeedback();
    const item = list.find((f) => f.id === id);

    if (!item) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    res.status(200).json({ data: item });
  } catch (err) {
    res.status(500).json({ error: 'Could not read feedback data' });
  }
});

// POST /api/feedback  →  create a new entry
app.post('/api/feedback', (req, res) => {
  try {
    const { name, message, rating } = req.body || {};

    // ---- Validation ----
    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    }
    if (typeof message !== 'string' || message.trim().length < 5) {
      return res.status(400).json({ error: 'Message must be at least 5 characters.' });
    }
    if (rating !== undefined &&
        (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
      return res.status(400).json({ error: 'Rating must be an integer from 1 to 5.' });
    }

    // ---- Build and save the new entry ----
    const newFeedback = {
      id: Date.now(),
      name: name.trim(),
      message: message.trim(),
      rating: rating === undefined ? 5 : rating,
      createdAt: new Date().toISOString()
    };

    const list = readFeedback();
    list.push(newFeedback);
    writeFeedback(list);

    res.status(201).json({ message: 'Feedback saved successfully', data: newFeedback });
  } catch (err) {
    res.status(500).json({ error: 'Could not save feedback' });
  }
});

/* ================= TEST FORM (GET /) ================= */

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Feedback Form</title>
      <style>
        body { font-family: Arial, sans-serif; background:#eef2f7; padding:40px; }
        .box { max-width:420px; margin:0 auto; background:#fff; padding:25px 30px;
               border-radius:10px; box-shadow:0 4px 15px rgba(0,0,0,0.12); }
        h2 { color:#1a3c6e; text-align:center; }
        label { display:block; font-weight:600; margin:12px 0 5px; font-size:0.9rem; }
        input, textarea, select { width:100%; padding:9px; border:1px solid #c8d2e0;
                                  border-radius:6px; font-size:0.95rem; box-sizing:border-box; }
        button { margin-top:15px; width:100%; padding:11px; border:none; border-radius:6px;
                 background:#1a3c6e; color:#fff; font-weight:bold; font-size:1rem;
                 cursor:pointer; }
        #out { margin-top:15px; font-size:0.85rem; white-space:pre-wrap; }
      </style>
    </head>
    <body>
      <div class="box">
        <h2>Feedback Form</h2>
        <label>Name</label>
        <input id="name" placeholder="Your name">
        <label>Message</label>
        <textarea id="message" rows="4" placeholder="Your feedback"></textarea>
        <label>Rating (1–5)</label>
        <select id="rating">
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Good</option>
          <option value="3">3 - Average</option>
          <option value="2">2 - Poor</option>
          <option value="1">1 - Very Poor</option>
        </select>
        <button onclick="submitFeedback()">Submit Feedback</button>
        <div id="out"></div>
      </div>

      <script>
        async function submitFeedback() {
          const body = {
            name:    document.getElementById('name').value,
            message: document.getElementById('message').value,
            rating:  Number(document.getElementById('rating').value)
          };
          try {
            const res  = await fetch('/api/feedback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body)
            });
            const data = await res.json();
            document.getElementById('out').textContent =
              'Status ' + res.status + ': ' + JSON.stringify(data, null, 2);
          } catch (err) {
            document.getElementById('out').textContent = 'Error: ' + err.message;
          }
        }
      </script>
    </body>
    </html>
  `);
});

/* ================= START SERVER ================= */

app.listen(PORT, () => {
  console.log(`Feedback server running at http://localhost:${PORT}`);
});