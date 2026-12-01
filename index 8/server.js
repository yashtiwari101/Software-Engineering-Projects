const express  = require('express');
const mongoose = require('mongoose');
const Book     = require('./models/Book');

const app       = express();
const PORT      = 3000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/libraryDB';
// For MongoDB Atlas use:
// const MONGO_URI = 'mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/libraryDB';

/* ================= MIDDLEWARE ================= */
app.use(express.json());

/* ================= CREATE — POST /api/books ================= */
app.post('/api/books', async (req, res) => {
  try {
    const { title, author, isbn, available } = req.body;

    // Manual validation
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required.' });
    }
    if (!author || typeof author !== 'string' || author.trim() === '') {
      return res.status(400).json({ error: 'Author is required.' });
    }
    if (!isbn || typeof isbn !== 'string' || isbn.trim() === '') {
      return res.status(400).json({ error: 'ISBN is required.' });
    }

    const book = await Book.create({ title, author, isbn, available });
    res.status(201).json({ message: 'Book added successfully', data: book });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'A book with this ISBN already exists.' });
    }
    res.status(500).json({ error: 'Could not create book', details: err.message });
  }
});

/* ================= READ ALL — GET /api/books ================= */
app.get('/api/books', async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.status(200).json({ count: books.length, data: books });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch books' });
  }
});

/* ================= READ ONE — GET /api/books/:id ================= */
app.get('/api/books/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid book id.' });
    }

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found.' });
    }
    res.status(200).json({ data: book });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch book' });
  }
});

/* ================= UPDATE — PUT /api/books/:id ================= */
app.put('/api/books/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid book id.' });
    }

    const updated = await Book.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }   // return the updated doc + validate
    );

    if (!updated) {
      return res.status(404).json({ error: 'Book not found.' });
    }
    res.status(200).json({ message: 'Book updated successfully', data: updated });
  } catch (err) {
    res.status(500).json({ error: 'Could not update book', details: err.message });
  }
});

/* ================= DELETE — DELETE /api/books/:id ================= */
app.delete('/api/books/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid book id.' });
    }

    const deleted = await Book.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Book not found.' });
    }
    res.status(200).json({ message: 'Book deleted successfully', data: deleted });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete book' });
  }
});

/* ================= START SERVER AFTER DB CONNECTS ================= */
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✔ Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Library API running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('✖ MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

startServer();