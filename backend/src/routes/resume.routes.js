const express = require('express');
const resumeController = require('../controllers/resume.controller');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/resume/upload', upload.single('resume'), resumeController.uploadResume);
router.get('/portfolio/:id', resumeController.getPortfolio);
router.get('/portfolio/:id/download', resumeController.downloadPortfolio);

module.exports = router;
