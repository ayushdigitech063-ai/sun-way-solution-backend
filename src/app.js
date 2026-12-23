const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const healthRoutes = require('./routes/health.routes');
const adminRoutes = require('./routes/admin.routes');
const enquiryRoutes = require('./routes/enquiry.routes');
const publicServiceRoutes = require('./routes/publicService.routes');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.use('/api/health', healthRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/services', publicServiceRoutes);

app.use(errorHandler);

module.exports = app;
