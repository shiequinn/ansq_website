import express from 'express';
import dotenv from 'dotenv';
import pkg from 'pg';
import cors from 'cors';

const { Pool } = pkg;
// Load environment variables
dotenv.config({path: '../.env'});

const app = express();
const port = process.env.PORT || 3000;

// Middleware to parse JSON request bodies
app.use(cors());
app.use(express.json());

// Create a PostgreSQL connection pool
const pool = new Pool({
  host: process.env.DB_HOST, 
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  ssl: {rejectUnauthorized: false},
  max: 10, // maximum number of clients in the pool
});

// Serve static files from 'public' folder
app.use(express.static('public'));

// Root route
app.get('/', (req, res) => {
  res.send('Hello from the server!');
});


// get all reviews from the database
app.get('/api/reviews', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM customer_reviews');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

//post a new review to my database
app.post('/api/reviews', async (req, res) => {
  const {name,position, review,rating } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO customer_reviews (name, position, review, rating) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, position, review, rating]
    );
    res.status(201).json({ id: result.rows[0].id, name, position, review, rating });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});
app.use((_req, res, _next) => {
  res.status(404).json({ message: 'Not Found' });
});

// Error handling middleware
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server Error' });
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
