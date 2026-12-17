const SECTION_PATTERNS = [
  ['summary', /^(?:about(?:\s+me)?|summary|professional\s+summary|profile|objective)$/i],
  ['education', /^(?:education|educational\s+background|academic\s+background|qualifications)$/i],
  ['experience', /^(?:(?:work|professional|employment)\s+)?experience(?:\s*(?:&|and)\s*internships?)?$|^(?:internships?|employment\s+history)$/i],
  ['skills', /^(?:(?:technical|professional|core|key)\s+(?:and\s+)?)*(?:skills|competencies)(?:\s*(?:&|and)\s*(?:technical|professional)?\s*skills)?$|^technical\s+and\s+professional\s+skills$/i],
  ['projects', /^(?:personal\s+|academic\s+)?projects?$/i],
  ['certifications', /^(?:certifications?|certificates?|licenses?)$/i],
  ['achievements', /^(?:achievements?|awards?|honors?|accomplishments?)$/i],
  ['recognition', /^(?:certifications?\s*(?:&|and)\s*achievements?|certificates?\s*(?:&|and)\s*awards?)$/i],
  ['contact', /^(?:contact|contact\s+information|personal\s+details)$/i],
];

const DATE_RANGE = /\b(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+)?(?:19|20)\d{2}\s*(?:[-–—]|to)\s*(?:(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+)?(?:19|20)\d{2}|present|current)\b/i;
const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const PHONE_PATTERN = /\+?[\d][\d\s().-]{7,}\d/;

function cleanLine(line) {
  return line.replace(/^[\s•●▪◦*-]+/, '').replace(/^\d+[.)]\s*/, '').trim();
}

function findSectionHeading(line) {
  const cleaned = line.replace(/^\d+[.)]\s*/, '').trim();
  const inline = cleaned.match(/^([^:：]{2,60})\s*[:：]\s*(.+)$/);
  const heading = (inline ? inline[1] : cleaned).replace(/[\s:：-]+$/, '').trim();
  const definition = SECTION_PATTERNS.find(([, pattern]) => pattern.test(heading));
  return definition ? { key: definition[0], content: inline ? inline[2].trim() : '' } : null;
}

function splitRoleCompany(value) {
  const atIndex = value.toLowerCase().indexOf(' at ');
  if (atIndex !== -1) {
    return {
      role: value.slice(0, atIndex).trim(),
      company: value.slice(atIndex + 4).trim(),
    };
  }

  const parts = value.split(/\s*[|,–—]\s*|\s+-\s+/).map((part) => part.trim()).filter(Boolean);
  return parts.length > 1
    ? { role: parts[0], company: parts.slice(1).join(' - ') }
    : { role: value.trim(), company: '' };
}

function extractExperience(lines) {
  const entries = [];
  let pending = [];
  let current = null;

  for (const rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line) continue;

    const dateMatch = line.match(DATE_RANGE);
    if (dateMatch) {
      const inlineDetails = `${line.slice(0, dateMatch.index)} ${line.slice(dateMatch.index + dateMatch[0].length)}`
        .replace(/^[|,;]+|[|,;]+$/g, '')
        .trim();
      const metadata = [...pending, inlineDetails].filter(Boolean);
      pending = [];
      const roleAndCompany = metadata.length > 1
        ? { role: metadata[metadata.length - 2], company: metadata[metadata.length - 1] }
        : splitRoleCompany(metadata[0] || '');

      current = {
        role: roleAndCompany.role,
        company: roleAndCompany.company,
        location: '',
        period: dateMatch[0].trim(),
        description: '',
      };
      entries.push(current);
      continue;
    }

    if (/^[•●▪◦*-]/.test(rawLine.trim())) {
      if (current) current.description = [current.description, line].filter(Boolean).join(' ');
      else pending.push(line);
      continue;
    }

    if (current && !current.role) current.role = line;
    else if (current && !current.company && !current.description) current.company = line;
    else if (current && current.description) current.description = `${current.description} ${line}`;
    else pending.push(line);
  }

  if (!entries.length) {
    const combined = [];
    for (const line of lines.map(cleanLine).filter(Boolean)) {
      const atIndex = line.toLowerCase().indexOf(' at ');
      if (atIndex !== -1) {
        combined.push({
          role: line.slice(0, atIndex).trim(),
          company: line.slice(atIndex + 4).trim(),
          location: '',
          period: '',
          description: '',
        });
      } else if (combined.length) {
        combined[combined.length - 1].description = [combined[combined.length - 1].description, line]
          .filter(Boolean)
          .join(' ');
      }
    }
    return combined;
  }

  return entries.filter((entry) => entry.role || entry.company || entry.description);
}

function extractEducation(lines) {
  const entries = [];
  let pending = [];

  for (const rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line) continue;
    const dateMatch = line.match(DATE_RANGE);
    if (dateMatch) {
      const inlineDetails = `${line.slice(0, dateMatch.index)} ${line.slice(dateMatch.index + dateMatch[0].length)}`
        .replace(/^[|,;]+|[|,;]+$/g, '')
        .trim();
      const details = [...pending, inlineDetails].filter(Boolean);
      pending = [];
      const values = details.flatMap((value) => value.split(/\s*[|–—]\s*|\s+-\s+|,\s*/)).filter(Boolean);
      entries.push({
        degree: values[0] || '',
        institution: values[1] || '',
        period: dateMatch[0].trim(),
        details: values.slice(2).join(', '),
      });
    } else if (/^[•●▪◦*-]/.test(rawLine.trim())) {
      if (entries.length) {
        entries[entries.length - 1].details = [entries[entries.length - 1].details, line]
          .filter(Boolean)
          .join(' ');
      } else {
        pending.push(line);
      }
    } else {
      pending.push(line);
    }
  }

  if (!entries.length && pending.length) {
    const values = pending.flatMap((value) => value.split(/\s*[|–—]\s*|\s+-\s+|,\s*/)).filter(Boolean);
    entries.push({
      degree: values[0] || '',
      institution: values[1] || '',
      period: '',
      details: values.slice(2).join(', '),
    });
  }

  return entries;
}

function extractProjects(lines) {
  const projects = [];
  let current = null;

  for (const rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line) continue;
    const isBullet = /^[•●▪◦*-]/.test(rawLine.trim());
    const url = line.match(/https?:\/\/[^\s,;|)]+/i)?.[0]?.replace(/[.,;]+$/, '') || '';
    const description = line.replace(url, '').trim();

    if (isBullet && current) {
      current.description = [current.description, description].filter(Boolean).join(' ');
    } else if (!current || (current.description && !isBullet)) {
      current = { name: description || url, description: '', url };
      projects.push(current);
    } else {
      current.description = [current.description, description].filter(Boolean).join(' ');
      if (url) current.url = url;
    }
  }

  return projects;
}

function unique(values) {
  return [...new Map(values.filter(Boolean).map((value) => [value.toLowerCase(), value])).values()];
}

function extractLinks(text) {
  const matches = text.match(/\b(?:(?:https?:\/\/|www\.)[^\s<>()]+|(?:linkedin\.com|github\.com|gitlab\.com|behance\.net|dribbble\.com|stackoverflow\.com)\/[^\s<>()]+)/gi) || [];
  return unique(matches.map((value) => value.replace(/[.,;]+$/, '')))
    .map((url) => {
      const normalizedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      const host = normalizedUrl.match(/^https?:\/\/(?:www\.)?([^/]+)/i)?.[1] || '';
      const hostLabel = host.split('.')[0].toLowerCase();
      const label = {
        github: 'GitHub',
        gitlab: 'GitLab',
        linkedin: 'LinkedIn',
        stackoverflow: 'Stack Overflow',
      }[hostLabel] || (hostLabel ? hostLabel[0].toUpperCase() + hostLabel.slice(1) : 'Website');
      return {
        label,
        url: normalizedUrl,
      };
    });
}

function extractFallback(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !/^--\s+\d+\s+of\s+\d+\s+--$/.test(line));
  const sections = Object.create(null);
  const introLines = [];
  let currentSection = null;

  for (const line of lines) {
    const heading = findSectionHeading(line);
    if (heading) {
      currentSection = heading.key;
      sections[currentSection] ||= [];
      if (heading.content) sections[currentSection].push(heading.content);
    } else if (currentSection) {
      sections[currentSection].push(line);
    } else {
      introLines.push(line);
    }
  }

  const email = text.match(EMAIL_PATTERN)?.[0] || '';
  const phone = text.match(PHONE_PATTERN)?.[0]?.trim() || '';
  const introWithoutContact = introLines
    .map((line) => line.replace(EMAIL_PATTERN, '').replace(PHONE_PATTERN, '').replace(/[|•·,;]+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const name = introWithoutContact.find((line) => (
    /^[\p{L}][\p{L} .'-]{1,60}$/u.test(line) &&
    !/^(?:resume|curriculum vitae|cv)$/i.test(line)
  )) || '';
  const explicitTitle = introWithoutContact.find((line) => /^(?:professional\s+headline|headline|title)\s*:/i.test(line));
  const title = explicitTitle
    ? explicitTitle.replace(/^(?:professional\s+headline|headline|title)\s*:/i, '').trim()
    : introWithoutContact.find((line) => (
      line !== name &&
      /^[\p{L}][\p{L} .,'&/+-]{1,80}$/u.test(line) &&
      !/^(?:contact|summary|about\s+me|education|experience|skills|projects)$/i.test(line)
    )) || '';

  const contactLines = [...(sections.contact || []), ...introLines];
  const locationLine = contactLines.find((line) => /^(?:location|based\s+in|address)\s*[:|-]/i.test(line));
  const location = locationLine ? locationLine.replace(/^(?:location|based\s+in|address)\s*[:|-]\s*/i, '').trim() : '';
  const skills = unique((sections.skills || [])
    .flatMap((line) => cleanLine(line).split(/[,;|•●▪◦]+/))
    .map((skill) => skill.replace(/^(?:technical|professional)\s+skills?\s*:\s*/i, '').trim()));

  const certifications = (sections.certifications || []).map(cleanLine);
  const achievements = (sections.achievements || []).map(cleanLine);
  for (const item of (sections.recognition || []).map(cleanLine)) {
    if (/(?:certif|license|licensed|credential)/i.test(item)) certifications.push(item);
    else achievements.push(item);
  }

  const summary = (sections.summary || []).map(cleanLine).join(' ').replace(/\s+/g, ' ').trim();

  return {
    name,
    title,
    email,
    phone,
    location,
    summary,
    skills,
    experience: extractExperience(sections.experience || []),
    education: extractEducation(sections.education || []),
    projects: extractProjects(sections.projects || []),
    certifications,
    achievements,
    links: extractLinks(text),
  };
}

module.exports = extractFallback;
