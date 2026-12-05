// CARELINK API entry point
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error('Missing MONGO_URI or JWT_SECRET in backend/.env');
  process.exit(1);
}

connectDB();
const app = express();

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins }));
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'CARELINK API is running' }));

app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/families', require('./routes/familyRoutes'));
app.use('/api/volunteers', require('./routes/volunteerRoutes'));
app.use('/api/providers', require('./routes/providerRoutes'));
app.use('/api/assistance', require('./routes/assistanceRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`CARELINK API running on port ${PORT}`));
