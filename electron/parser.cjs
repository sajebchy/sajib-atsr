const SECTION_MAP = {
  summary: ["summary", "professional summary", "profile", "about"],
  education: ["education", "academic background", "academics"],
  experience: [
    "experience",
    "work experience",
    "professional experience",
    "employment",
    "career history"
  ],
  skills: ["skills", "core skills", "technical skills", "skills & tools"],
  projects: ["projects", "project experience", "selected projects"],
  certifications: ["certifications", "certificates", "licenses", "credentials"]
};

const STOP_HEADERS = Object.values(SECTION_MAP).flat();

const normalizeLine = (line) =>
  line
    .replace(/[^a-zA-Z0-9+.#/\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const isLikelyHeader = (line) => {
  const normalized = normalizeLine(line);
  if (!normalized) return null;
  for (const [section, headers] of Object.entries(SECTION_MAP)) {
    if (headers.includes(normalized)) return section;
  }

  if (line === line.toUpperCase()) {
    for (const [section, headers] of Object.entries(SECTION_MAP)) {
      if (headers.some((header) => normalized.includes(header))) {
        return section;
      }
    }
  }

  return null;
};

const splitBlocks = (lines) => {
  const blocks = [];
  let current = [];
  lines.forEach((line) => {
    if (!line.trim()) {
      if (current.length) {
        blocks.push(current);
        current = [];
      }
    } else {
      current.push(line.trim());
    }
  });
  if (current.length) blocks.push(current);
  return blocks;
};

const extractEmail = (text) => {
  const match = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0] : "";
};

const extractPhone = (text) => {
  const match = text.match(/(\+?\d[\d\s\-().]{7,}\d)/);
  return match ? match[0].replace(/\s+/g, " ").trim() : "";
};

const extractLink = (text, domain) => {
  const regex = new RegExp(`(?:https?:\/\/)?(?:www\.)?${domain.replace(/\./g, "\\.")}\/[^\s]+`, "i");
  const match = text.match(regex);
  return match ? match[0] : "";
};

const extractGenericUrl = (text) => {
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : "";
};

const extractNameAndTitle = (lines, email, phone) => {
  const filtered = lines.filter((line) => line.trim());
  let name = "";
  let title = "";

  for (const line of filtered) {
    const clean = line.trim();
    if (!clean) continue;
    if (email && clean.includes(email)) continue;
    if (phone && clean.includes(phone)) continue;
    const normalized = normalizeLine(clean);
    if (STOP_HEADERS.includes(normalized)) continue;
    if (!name && clean.length <= 40) {
      name = clean;
      continue;
    }
    if (!title && clean.length <= 60) {
      title = clean;
      break;
    }
  }

  return { name, title };
};

const parseEducation = (lines) => {
  const blocks = splitBlocks(lines);
  return blocks.map((block) => {
    const [first, second, ...rest] = block;
    const durationMatch = block.join(" ").match(/(19|20)\d{2}(\s*[-–]\s*(19|20)\d{2}|\s*[-–]\s*Present)?/i);
    const duration = durationMatch ? durationMatch[0].replace(/\s+/g, " ") : "";
    const degreeLine = second || "";
    const highlights = rest.filter((line) => line.length > 0);

    return {
      school: first || "",
      degree: degreeLine.replace(duration, "").trim(),
      duration,
      highlights
    };
  });
};

const parseExperience = (lines) => {
  const blocks = splitBlocks(lines);
  return blocks.map((block) => {
    const [first, second, ...rest] = block;
    const durationMatch = block.join(" ").match(/(19|20)\d{2}(\s*[-–]\s*(19|20)\d{2}|\s*[-–]\s*Present)?/i);
    const duration = durationMatch ? durationMatch[0].replace(/\s+/g, " ") : "";
    const locationMatch = block.join(" ").match(/\b(Remote|On-site|Hybrid|[A-Z][a-z]+,\s*[A-Z][a-z]+)\b/);
    const location = locationMatch ? locationMatch[0] : "";
    const highlights = rest.filter((line) => line.length > 0);

    let company = "";
    let title = "";
    if (first && first.includes(" - ")) {
      const parts = first.split(" - ");
      company = parts[0];
      title = parts.slice(1).join(" - ");
    } else {
      company = first || "";
      title = second || "";
    }

    return {
      company,
      title: title.replace(duration, "").trim(),
      duration,
      location,
      highlights
    };
  });
};

const parseProjects = (lines) => {
  const blocks = splitBlocks(lines);
  return blocks.map((block) => {
    const [first, second, ...rest] = block;
    return {
      name: first || "",
      role: second || "",
      details: rest.filter((line) => line.length > 0)
    };
  });
};

const parseCertifications = (lines) => {
  const blocks = splitBlocks(lines);
  const flat = blocks.flat();
  return flat
    .filter((line) => line.length > 0)
    .map((line) => ({
      name: line,
      issuer: "",
      date: ""
    }));
};

const parseSkills = (lines) => {
  const joined = lines.join(" ");
  return joined
    .split(/,|\|/)
    .map((skill) => skill.trim())
    .filter(Boolean)
    .map((skill) => ({ name: skill }));
};

function parseResumeText(text) {
  const normalizedText = text.replace(/\r/g, "");
  const lines = normalizedText.split("\n");

  const sections = {
    summary: [],
    education: [],
    experience: [],
    skills: [],
    projects: [],
    certifications: []
  };

  let currentSection = null;
  lines.forEach((line) => {
    const header = isLikelyHeader(line);
    if (header) {
      currentSection = header;
      return;
    }
    if (currentSection) {
      sections[currentSection].push(line);
    }
  });

  const email = extractEmail(normalizedText);
  const phone = extractPhone(normalizedText);
  const linkedin = extractLink(normalizedText, "linkedin.com");
  const website = extractLink(normalizedText, "github.com") || extractGenericUrl(normalizedText);

  const { name, title } = extractNameAndTitle(lines, email, phone);

  const summaryLines = sections.summary.length ? sections.summary : lines.slice(0, 4);
  const summary = summaryLines
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    personal: {
      full_name: name,
      title,
      summary,
      location: "",
      email,
      phone,
      website: website || "",
      linkedin: linkedin || ""
    },
    education: parseEducation(sections.education),
    experience: parseExperience(sections.experience),
    skills: parseSkills(sections.skills),
    projects: parseProjects(sections.projects),
    certifications: parseCertifications(sections.certifications)
  };
}

module.exports = {
  parseResumeText
};
