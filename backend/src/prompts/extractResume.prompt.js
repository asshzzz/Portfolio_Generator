module.exports = `Extract information from the supplied resume into one JSON object. Only include facts explicitly present in the resume; never infer or invent details. Use empty strings or empty arrays when information is absent.
Return exactly these keys:
{
  "name": "",
  "title": "",
  "email": "",
  "phone": "",
  "location": "",
  "summary": "",
  "skills": [],
  "experience": [{"role":"","company":"","location":"","period":"","description":""}],
  "education": [{"degree":"","institution":"","period":"","details":""}],
  "projects": [{"name":"","description":"","url":""}],
  "certifications": [],
  "achievements": [],
  "links": [{"label":"","url":""}]
}
Use the resume's section headings to distinguish an "About Me" summary from a professional headline. Include internships in experience. Preserve all listed education, experience, skills, projects, certifications, achievements, contact details, and professional links.
All object values must be strings; collection fields must be arrays of strings or objects as shown.`;
