function validateProfile(profile) {
  return Boolean(
    profile &&
    typeof profile.name === 'string' &&
    (
      profile.name !== 'Portfolio' ||
      profile.title ||
      profile.email ||
      profile.phone ||
      profile.location ||
      profile.summary ||
      profile.skills.length ||
      profile.experience.length ||
      profile.education.length ||
      profile.projects.length ||
      profile.certifications.length ||
      profile.achievements.length ||
      profile.links.length
    ),
  );
}

module.exports = { validateProfile };
