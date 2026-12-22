const express = require('express');
const cors = require('cors');
const healthRoutes = require('./routes/health.routes');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/health', healthRoutes);

app.use(errorHandler);

module.exports = app;
