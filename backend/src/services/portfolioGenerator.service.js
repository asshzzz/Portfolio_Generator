const fs = require('fs/promises');
const path = require('path');
const ejs = require('ejs');

async function generatePortfolio(profile, id, outputRoot) {
  const templatePath = path.resolve(__dirname, '../templates/portfolio.html.ejs');
  const stylesheetPath = path.resolve(__dirname, '../templates/portfolio.css');
  const outputDirectory = path.join(outputRoot, id);
  const [template, stylesheet] = await Promise.all([
    fs.readFile(templatePath, 'utf8'),
    fs.readFile(stylesheetPath, 'utf8'),
  ]);
  const html = ejs.render(template, { profile, stylesheet });

  await fs.mkdir(outputDirectory, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(outputDirectory, 'index.html'), html, 'utf8'),
    fs.writeFile(path.join(outputDirectory, 'profile.json'), JSON.stringify(profile, null, 2), 'utf8'),
  ]);
}

module.exports = generatePortfolio;
