const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const AppError = require('../utils/AppError');
const { validateProfile } = require('../utils/schema');
const parsePdf = require('../services/pdfParser.service');
const extractWithLlm = require('../services/llmExtractor.service');
const extractFallback = require('../services/fallbackExtractor.service');
const buildProfile = require('../services/profileBuilder.service');
const generatePortfolio = require('../services/portfolioGenerator.service');
const cleanup = require('../utils/cleanup');

const generatedDirectory = path.resolve(__dirname, '../../generated');

async function uploadResume(req, res, next) {
  if (!req.file) {
    return next(new AppError('Please attach a PDF resume.', 400));
  }

  try {
    const rawText = await parsePdf(req.file.path);
    if (!rawText.trim()) {
      throw new AppError('No readable text was found in the PDF.', 422);
    }

    let extracted;
    try {
      extracted = await extractWithLlm(rawText);
    } catch (error) {
      console.warn(`LLM extraction unavailable; using local extraction: ${error.message}`);
      extracted = extractFallback(rawText);
    }

    const profile = buildProfile(extracted);
    if (!validateProfile(profile)) {
      throw new AppError('The resume did not contain enough information to create a portfolio.', 422);
    }

    const id = randomUUID();
    await generatePortfolio(profile, id, generatedDirectory);
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    return res.status(201).json({
      id,
      profile,
      previewUrl: `${baseUrl}/generated/${id}/`,
      downloadUrl: `${baseUrl}/api/portfolio/${id}/download`,
    });
  } catch (error) {
    return next(error);
  } finally {
    await cleanup(req.file.path);
  }
}

async function getPortfolio(req, res, next) {
  if (!/^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i.test(req.params.id)) {
    return next(new AppError('Portfolio not found.', 404));
  }
  try {
    const profilePath = path.join(generatedDirectory, req.params.id, 'profile.json');
    const profile = JSON.parse(await fs.readFile(profilePath, 'utf8'));
    return res.json({ id: req.params.id, profile });
  } catch (error) {
    if (error.code === 'ENOENT') {
      return next(new AppError('Portfolio not found.', 404));
    }
    return next(error);
  }
}

async function downloadPortfolio(req, res, next) {
  if (!/^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i.test(req.params.id)) {
    return next(new AppError('Portfolio not found.', 404));
  }
  const portfolioPath = path.join(generatedDirectory, req.params.id, 'index.html');
  try {
    await fs.access(portfolioPath);
    return res.download(portfolioPath, 'portfolio.html');
  } catch (error) {
    if (error.code === 'ENOENT') {
      return next(new AppError('Portfolio not found.', 404));
    }
    return next(error);
  }
}

module.exports = { uploadResume, getPortfolio, downloadPortfolio };
