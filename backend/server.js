const express = require('express');
const cors = require('cors');
require('dotenv').config();
const mysql = require('mysql2/promise');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test database connection
pool.getConnection()
  .then(conn => {
    console.log('Database connected successfully');
    conn.release();
  })
  .catch(err => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });

// Routes
const authRoutes = require('./routes/auth');
const scheduleRoutes = require('./routes/schedule');
const taskRoutes = require('./routes/task');
const weatherRoutes = require('./routes/weather');
const examRoutes = require("./routes/exam")

app.use("/api/exam", examRoutes(pool))
app.use('/api/auth', authRoutes(pool));
app.use('/api/schedule', scheduleRoutes(pool));
app.use('/api/task', taskRoutes(pool));
app.use('/api/weather', weatherRoutes(pool));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server running on port ' + process.env.PORT });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n Server running on http://localhost:${PORT}`);
  console.log(` Student Learning App Backend Started\n`);
});