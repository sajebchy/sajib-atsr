import { extractKeywords } from "./ats.js";

const ACTION_VERBS = [
  "Delivered",
  "Built",
  "Led",
  "Improved",
  "Optimized",
  "Designed",
  "Implemented",
  "Streamlined",
  "Developed",
  "Automated"
];

const hasNumber = (text) => /\d/.test(text);

const ensureActionVerb = (text) => {
  if (!text) return "";
  const trimmed = text.trim();
  const firstWord = trimmed.split(" ")[0]?.toLowerCase();
  const hasVerb = ACTION_VERBS.some(
    (verb) => verb.toLowerCase() === firstWord
  );
  if (hasVerb) return trimmed;
  return `${ACTION_VERBS[0]} ${trimmed}`;
};

const enhanceBullet = (text) => {
  if (!text) return "";
  let updated = ensureActionVerb(text);
  if (!hasNumber(updated)) {
    updated = `${updated} to improve efficiency and reliability.`;
  }
  return updated.replace(/\s+/g, " ").trim();
};

const generateSummary = (data) => {
  const title = data.personal?.title || "Professional";
  const skills = data.skills?.map((skill) => skill.name).slice(0, 4) || [];
  const skillsText = skills.length ? skills.join(", ") : "modern web stacks";
  const experience = data.experience?.[0];
  const experienceText = experience
    ? `Experienced as ${experience.title} at ${experience.company}.`
    : "Experienced in delivering end-to-end software solutions.";

  return `${title} with strength in ${skillsText}. ${experienceText} Focused on clean architecture, measurable impact, and ATS-optimized documentation.`;
};

const suggestSkills = (jobDescription, existingSkills) => {
  if (!jobDescription) return [];
  const existing = new Set(
    (existingSkills || []).map((skill) => skill.name.toLowerCase())
  );
  const keywords = extractKeywords(jobDescription, 30);
  return keywords
    .filter((keyword) => keyword.length <= 20 && !existing.has(keyword))
    .slice(0, 10);
};

const generateCoverLetter = (data, jobDescription) => {
  const name = data.personal?.full_name || "Candidate";
  const title = data.personal?.title || "professional";
  const skills = data.skills?.map((skill) => skill.name).slice(0, 4) || [];
  const skillsText = skills.length ? skills.join(", ") : "modern web stacks";
  const companyMatch = jobDescription.match(/Company\s*:?\s*([A-Za-z0-9 &.-]+)/i);
  const company = companyMatch ? companyMatch[1].trim() : "your company";
  const roleMatch = jobDescription.match(/Role\s*:?\s*([A-Za-z0-9 /&-]+)/i);
  const role = roleMatch ? roleMatch[1].trim() : title;

  return `Dear Hiring Manager at ${company},

I am excited to apply for the ${role} opportunity. As a ${title} with strengths in ${skillsText}, I have delivered scalable products with clear, measurable outcomes. My background includes building offline-first workflows, optimizing ATS-friendly documents, and collaborating across design and engineering teams.

In recent roles, I led initiatives that improved performance, reduced build times, and elevated user experience quality. I am confident my ability to ship reliable features and communicate clearly with stakeholders will contribute immediate value to ${company}.

Thank you for your time and consideration. I would welcome the chance to discuss how my experience aligns with your team’s goals.

Sincerely,
${name}`;
};

export { enhanceBullet, generateSummary, suggestSkills, generateCoverLetter };
