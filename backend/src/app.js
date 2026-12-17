const path = require('path');
const express = require('express');
const cors = require('cors');
const resumeRoutes = require('./routes/resume.routes');
const errorHandler = require('./middleware/errorHandler');
const { clientUrl } = require('./config/env');

const app = express();
const generatedDirectory = path.resolve(__dirname, '../generated');

app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: '1mb' }));
app.use('/generated', express.static(generatedDirectory));
app.use('/api', resumeRoutes);
app.use(errorHandler);

module.exports = app;
