const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const test = require('node:test');
const ejs = require('ejs');
process.env.LLM_API_KEY ||= 'test-api-key';
const extractWithLlm = require('../src/services/llmExtractor.service');
const extractFallback = require('../src/services/fallbackExtractor.service');
const buildProfile = require('../src/services/profileBuilder.service');

const resumeText = `Avery Smith
Product Engineer
ABOUT ME
Builds accessible web applications and enjoys solving complex user problems.
EDUCATION
BSc Computer Science | North College | 2020-2024
WORK EXPERIENCE AND INTERNSHIPS
Frontend Engineer | Northstar Studio
2023-2025
• Built responsive product features for customers.
TECHNICAL AND PROFESSIONAL SKILLS
TypeScript, React, Collaboration
PROJECTS
Portfolio Site
• Created a portfolio for independent designers.
CERTIFICATIONS AND ACHIEVEMENTS
AWS Certified Developer
Dean's List
CONTACT INFORMATION
avery@example.com
+1 555 010 2040
https://www.linkedin.com/in/avery-smith`;

test('extracts resume sections and renders each populated portfolio section', async () => {
  const profile = buildProfile(extractFallback(resumeText));

  assert.equal(profile.name, 'Avery Smith');
  assert.equal(profile.title, 'Product Engineer');
  assert.match(profile.summary, /accessible web applications/);
  assert.equal(profile.education[0].institution, 'North College');
  assert.equal(profile.experience[0].company, 'Northstar Studio');
  assert.match(profile.experience[0].description, /responsive product features/);
  assert.deepEqual(profile.skills, ['TypeScript', 'React', 'Collaboration']);
  assert.equal(profile.projects[0].name, 'Portfolio Site');
  assert.deepEqual(profile.certifications, ['AWS Certified Developer']);
  assert.deepEqual(profile.achievements, ["Dean's List"]);
  assert.equal(profile.links[0].label, 'LinkedIn');

  const templatePath = path.join(__dirname, '../src/templates/portfolio.html.ejs');
  const cssPath = path.join(__dirname, '../src/templates/portfolio.css');
  const [template, stylesheet] = await Promise.all([
    fs.readFile(templatePath, 'utf8'),
    fs.readFile(cssPath, 'utf8'),
  ]);
  const html = ejs.render(template, { profile, stylesheet });

  for (const heading of [
    'About Me',
    'Education',
    'Work Experience &amp; Internships',
    'Technical &amp; Professional Skills',
    'Projects',
    'Certifications',
    'Achievements',
    'Contact Information &amp; Professional Links',
  ]) {
    assert.ok(html.includes(heading), `Expected generated portfolio to contain "${heading}"`);
  }
});

test('does not treat a Summary section heading as a professional headline', () => {
  const profile = extractFallback(`Jordan Example
Summary
An experienced software developer.
Skills
JavaScript, Node.js`);

  assert.equal(profile.title, '');
  assert.equal(profile.summary, 'An experienced software developer.');
  assert.deepEqual(profile.skills, ['JavaScript', 'Node.js']);
});

test('includes provider details when LLM extraction is rejected', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => new Response(JSON.stringify({
    error: {
      code: 'insufficient_quota',
      message: 'The project has no available API quota.',
    },
  }), { status: 429 });

  try {
    await assert.rejects(
      extractWithLlm('resume text'),
      /HTTP 429 \(insufficient_quota\): The project has no available API quota\./,
    );
  } finally {
    global.fetch = originalFetch;
  }
});
