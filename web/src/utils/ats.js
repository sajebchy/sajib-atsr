const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "he",
  "in",
  "is",
  "it",
  "its",
  "of",
  "on",
  "that",
  "the",
  "to",
  "was",
  "were",
  "will",
  "with",
  "you",
  "your",
  "we",
  "our",
  "they",
  "their",
  "this",
  "these",
  "those",
  "or",
  "if",
  "but",
  "not",
  "can",
  "should",
  "would"
]);

const tokenize = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);

const extractKeywords = (text, limit = 20) => {
  const tokens = tokenize(text).filter(
    (token) => !STOP_WORDS.has(token) && token.length > 2
  );
  const counts = new Map();
  tokens.forEach((token) => {
    counts.set(token, (counts.get(token) || 0) + 1);
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([token]) => token);
};

const keywordExists = (text, keyword) => {
  if (/[+#.]/.test(keyword)) {
    return text.includes(keyword);
  }
  const regex = new RegExp(`\\b${keyword}\\b`, "i");
  return regex.test(text);
};

const buildPlainTextResume = (data, sectionOrder) => {
  const lines = [];
  const personal = data.personal || {};

  if (personal.full_name) lines.push(personal.full_name);
  if (personal.title) lines.push(personal.title);

  const contact = [
    personal.location,
    personal.email,
    personal.phone,
    personal.website,
    personal.linkedin
  ].filter(Boolean);
  if (contact.length) lines.push(contact.join(" | "));

  if (personal.summary) {
    lines.push("", "SUMMARY", personal.summary);
  }

  sectionOrder.forEach((section) => {
    if (section === "personal") return;

    if (section === "education" && data.education.length) {
      lines.push("", "EDUCATION");
      data.education.forEach((item) => {
        lines.push([item.school, item.degree, item.duration].filter(Boolean).join(" | "));
        item.highlights?.forEach((highlight) => lines.push(`- ${highlight}`));
      });
    }

    if (section === "experience" && data.experience.length) {
      lines.push("", "EXPERIENCE");
      data.experience.forEach((item) => {
        lines.push(
          [item.company, item.title, item.duration, item.location]
            .filter(Boolean)
            .join(" | ")
        );
        item.highlights?.forEach((highlight) => lines.push(`- ${highlight}`));
      });
    }

    if (section === "skills" && data.skills.length) {
      lines.push("", "SKILLS");
      lines.push(data.skills.map((skill) => skill.name).join(", "));
    }

    if (section === "projects" && data.projects.length) {
      lines.push("", "PROJECTS");
      data.projects.forEach((item) => {
        lines.push([item.name, item.role].filter(Boolean).join(" | "));
        item.details?.forEach((detail) => lines.push(`- ${detail}`));
      });
    }

    if (section === "certifications" && data.certifications.length) {
      lines.push("", "CERTIFICATIONS");
      data.certifications.forEach((item) => {
        lines.push([item.name, item.issuer, item.date].filter(Boolean).join(" | "));
      });
    }
  });

  return lines.join("\n").trim();
};

const calculateATSScore = (data, sectionOrder, jobDescription) => {
  const personal = data.personal || {};
  const completenessFields = [
    personal.full_name,
    personal.title,
    personal.email,
    personal.phone,
    personal.location
  ];
  const contactScore = Math.round(
    (completenessFields.filter(Boolean).length / completenessFields.length) * 20
  );

  const summaryScore = personal.summary && personal.summary.length > 40 ? 10 : 4;

  const sectionScores = {
    education: data.education.length ? 8 : 0,
    experience: data.experience.length ? 12 : 0,
    skills: data.skills.length ? 10 : 0,
    projects: data.projects.length ? 6 : 0,
    certifications: data.certifications.length ? 4 : 0
  };

  const resumeText = buildPlainTextResume(data, sectionOrder).toLowerCase();
  const keywords = jobDescription ? extractKeywords(jobDescription) : [];
  const matched = keywords.filter((keyword) => keywordExists(resumeText, keyword));
  const matchPercent = keywords.length
    ? Math.round((matched.length / keywords.length) * 100)
    : 0;
  const keywordScore = Math.round((matchPercent / 100) * 20);

  const bulletsCount =
    data.experience.reduce((sum, item) => sum + (item.highlights?.length || 0), 0) +
    data.projects.reduce((sum, item) => sum + (item.details?.length || 0), 0);

  const lengthScore = resumeText.length > 600 && resumeText.length < 2800 ? 5 : 2;
  const bulletScore = bulletsCount >= 6 ? 5 : bulletsCount >= 3 ? 3 : 1;

  const formattingScore = lengthScore + bulletScore;

  const totalScore = Math.min(
    100,
    contactScore +
      summaryScore +
      sectionScores.education +
      sectionScores.experience +
      sectionScores.skills +
      sectionScores.projects +
      sectionScores.certifications +
      keywordScore +
      formattingScore
  );

  const missingKeywords = keywords.filter((keyword) => !matched.includes(keyword));

  return {
    score: totalScore,
    breakdown: {
      contact: contactScore,
      summary: summaryScore,
      sections: sectionScores,
      formatting: formattingScore,
      keywords: keywordScore
    },
    keywords,
    matched,
    missingKeywords,
    matchPercent,
    resumeText
  };
};

export { buildPlainTextResume, calculateATSScore, extractKeywords };
