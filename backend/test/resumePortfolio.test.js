const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const test = require('node:test');
const ejs = require('ejs');
process.env.GEMINI_API_KEY ||= 'test-api-key';
const extractWithLlm = require('../src/services/llmExtractor.service');
const buildProfile = require('../src/services/profileBuilder.service');
const AppError = require('../src/utils/AppError');
const errorHandler = require('../src/middleware/errorHandler');

test('renders all populated sections from a structured profile', async () => {
  const profile = buildProfile({
    name: 'Avery Smith',
    title: 'Product Engineer',
    summary: 'Builds accessible web applications.',
    education: [{ degree: 'BSc Computer Science', institution: 'North College', period: '2020-2024' }],
    experience: [{
      role: 'Frontend Engineer',
      company: 'Northstar Studio',
      period: '2023-2025',
      description: 'Built responsive product features.',
    }],
    skills: ['TypeScript', 'React', 'Collaboration'],
    projects: [{ name: 'Portfolio Site', description: 'A portfolio for designers.' }],
    certifications: ['AWS Certified Developer'],
    achievements: ["Dean's List"],
    email: 'avery@example.com',
    phone: '+1 555 010 2040',
    links: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/in/avery-smith' }],
  });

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

test('extracts structured JSON through the Gemini API', async () => {
  const originalFetch = global.fetch;
  let requestUrl;
  let requestOptions;
  global.fetch = async (url, options) => {
    requestUrl = url;
    requestOptions = options;
    return new Response(JSON.stringify({
      candidates: [{
        content: { parts: [{ text: '{"name":"Avery Smith","skills":["React"]}' }] },
      }],
    }), { status: 200 });
  };

  try {
    const result = await extractWithLlm('resume text');
    assert.equal(result.name, 'Avery Smith');
    assert.deepEqual(result.skills, ['React']);
    assert.match(requestUrl, /models\/gemini-3\.5-flash-lite:generateContent$/);
    assert.equal(requestOptions.headers['x-goog-api-key'], 'test-api-key');
    assert.equal(JSON.parse(requestOptions.body).generationConfig.responseMimeType, 'application/json');
    assert.equal(JSON.parse(requestOptions.body).generationConfig.maxOutputTokens, 4096);
  } finally {
    global.fetch = originalFetch;
  }
});

test('switches to the secondary Gemini model when Flash-Lite is unavailable', async () => {
  const originalFetch = global.fetch;
  const requestUrls = [];
  global.fetch = async (url) => {
    requestUrls.push(url);
    if (requestUrls.length === 1) {
      return new Response(JSON.stringify({
        error: {
          status: 'UNAVAILABLE',
          message: 'Model is experiencing high demand.',
        },
      }), { status: 503 });
    }

    return new Response(JSON.stringify({
      candidates: [{
        content: { parts: [{ text: '{"name":"Avery Smith"}' }] },
      }],
    }), { status: 200 });
  };

  try {
    const result = await extractWithLlm('resume text');
    assert.equal(result.name, 'Avery Smith');
    assert.match(requestUrls[0], /models\/gemini-3\.5-flash-lite:generateContent$/);
    assert.match(requestUrls[1], /models\/gemini-4-hydrogen:generateContent$/);
  } finally {
    global.fetch = originalFetch;
  }
});

test('includes provider details when Gemini extraction is rejected', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => new Response(JSON.stringify({
    error: {
      status: 'RESOURCE_EXHAUSTED',
      message: 'The project has no available API quota.',
    },
  }), { status: 429 });

  try {
    await assert.rejects(
      extractWithLlm('resume text'),
      /Gemini API returned HTTP 429 \(RESOURCE_EXHAUSTED\): The project has no available API quota\./,
    );
  } finally {
    global.fetch = originalFetch;
  }
});

test('returns Gemini service errors to the client without hiding the cause', () => {
  const error = new AppError(
    'Gemini resume extraction failed: Gemini API returned HTTP 429 (RESOURCE_EXHAUSTED)',
    502,
  );
  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  const originalError = console.error;
  console.error = () => {};
  try {
    errorHandler(error, {}, response, () => {});
  } finally {
    console.error = originalError;
  }

  assert.equal(response.statusCode, 502);
  assert.match(response.body.error, /Gemini API returned HTTP 429/);
});
