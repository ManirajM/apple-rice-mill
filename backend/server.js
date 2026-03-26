require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./src/config/db');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware — allow all Vercel preview/production domains + localhost
const allowedOrigins = [
  'https://apple-rice-mill.vercel.app',
  'https://apple-rice-mill-manirajms-projects.vercel.app',
  'http://localhost:3000',
  'http://localhost:5173',
];
if (process.env.FRONTEND_URL) allowedOrigins.push(process.env.FRONTEND_URL);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    // Allow any Vercel preview deployment
    if (origin.includes('vercel.app') || origin.includes('localhost') || allowedOrigins.includes(origin)) {
      return callback(null, origin);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/products', require('./src/routes/products'));
app.use('/api/orders', require('./src/routes/orders'));
app.use('/api/shipments', require('./src/routes/shipments'));
app.use('/api/reports', require('./src/routes/reports'));
app.use('/api/billing', require('./src/routes/billing'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Rice E-Commerce API running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
