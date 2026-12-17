function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function cleanEntries(entries, keys) {
  if (!Array.isArray(entries)) return [];
  return entries
    .filter((entry) => entry && typeof entry === 'object')
    .map((entry) => Object.fromEntries(keys.map((key) => [key, cleanText(entry[key])])))
    .filter((entry) => Object.values(entry).some(Boolean));
}

function cleanList(values) {
  if (!Array.isArray(values)) return [];
  return [...new Map(values
    .filter((value) => typeof value === 'string')
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => [value.toLowerCase(), value])).values()];
}

function buildProfile(data = {}) {
  return {
    name: cleanText(data.name) || 'Portfolio',
    title: cleanText(data.title),
    email: cleanText(data.email),
    phone: cleanText(data.phone),
    location: cleanText(data.location),
    summary: cleanText(data.summary),
    skills: cleanList(data.skills),
    experience: cleanEntries(data.experience, ['role', 'company', 'location', 'period', 'description']),
    education: cleanEntries(data.education, ['degree', 'institution', 'period', 'details']),
    projects: cleanEntries(data.projects, ['name', 'description', 'url']),
    certifications: cleanList(data.certifications),
    achievements: cleanList(data.achievements),
    links: cleanEntries(data.links, ['label', 'url']),
  };
}

module.exports = buildProfile;
