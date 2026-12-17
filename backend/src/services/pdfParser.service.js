const fs = require('fs/promises');
const { PDFParse } = require('pdf-parse');
const AppError = require('../utils/AppError');

async function parsePdf(filePath) {
  let parser;
  try {
    const buffer = await fs.readFile(filePath);
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    return result.text || '';
  } catch (error) {
    throw new AppError(`Unable to read this PDF: ${error.message}`, 422);
  } finally {
    if (parser) await parser.destroy();
  }
}

module.exports = parsePdf;
