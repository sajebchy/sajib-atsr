const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const DEFAULT_SECTION_ORDER = [
  "personal",
  "education",
  "experience",
  "skills",
  "projects",
  "certifications"
];

function openDatabase(dbPath) {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  return db;
}

function initSchema(db, schemaPath) {
  const schema = fs.readFileSync(schemaPath, "utf8");
  db.exec(schema);
}

function now() {
  return new Date().toISOString();
}

function createResume(db, name = "Primary Resume") {
  const timestamp = now();
  const stmt = db.prepare(
    "INSERT INTO resumes (name, section_order, created_at, updated_at) VALUES (?, ?, ?, ?)"
  );
  const result = stmt.run(name, JSON.stringify(DEFAULT_SECTION_ORDER), timestamp, timestamp);
  return result.lastInsertRowid;
}

function listResumes(db) {
  return db.prepare("SELECT * FROM resumes ORDER BY created_at DESC").all();
}

function deleteResume(db, resumeId) {
  db.prepare("DELETE FROM resumes WHERE id = ?").run(resumeId);
}

function getResume(db, resumeId) {
  const resume = db.prepare("SELECT * FROM resumes WHERE id = ?").get(resumeId);
  if (!resume) return null;

  const personal = db
    .prepare("SELECT * FROM personal_info WHERE resume_id = ?")
    .get(resumeId);
  const education = db
    .prepare("SELECT * FROM education WHERE resume_id = ? ORDER BY id")
    .all(resumeId);
  const experience = db
    .prepare("SELECT * FROM experience WHERE resume_id = ? ORDER BY id")
    .all(resumeId);
  const skills = db
    .prepare("SELECT * FROM skills WHERE resume_id = ? ORDER BY id")
    .all(resumeId);
  const projects = db
    .prepare("SELECT * FROM projects WHERE resume_id = ? ORDER BY id")
    .all(resumeId);
  const certifications = db
    .prepare("SELECT * FROM certifications WHERE resume_id = ? ORDER BY id")
    .all(resumeId);

  return {
    resume,
    personal,
    education,
    experience,
    skills,
    projects,
    certifications
  };
}

function upsertPersonalInfo(db, resumeId, data) {
  const timestamp = now();
  const existing = db
    .prepare("SELECT id FROM personal_info WHERE resume_id = ?")
    .get(resumeId);

  if (existing) {
    db.prepare(
      "UPDATE personal_info SET full_name = ?, title = ?, summary = ?, location = ?, email = ?, phone = ?, website = ?, linkedin = ?, updated_at = ? WHERE resume_id = ?"
    ).run(
      data.full_name,
      data.title,
      data.summary,
      data.location,
      data.email,
      data.phone,
      data.website,
      data.linkedin,
      timestamp,
      resumeId
    );
    return existing.id;
  }

  const result = db
    .prepare(
      "INSERT INTO personal_info (resume_id, full_name, title, summary, location, email, phone, website, linkedin, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      resumeId,
      data.full_name,
      data.title,
      data.summary,
      data.location,
      data.email,
      data.phone,
      data.website,
      data.linkedin,
      timestamp
    );
  return result.lastInsertRowid;
}

function replaceList(db, table, resumeId, rows, mapper) {
  db.prepare(`DELETE FROM ${table} WHERE resume_id = ?`).run(resumeId);
  if (!rows || rows.length === 0) return;
  const columns = mapper.columns;
  const stmt = db.prepare(
    `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns
      .map(() => "?")
      .join(", ")})`
  );
  const insertMany = db.transaction((items) => {
    items.forEach((item) => stmt.run(...mapper.values(resumeId, item)));
  });
  insertMany(rows);
}

function updateSectionOrder(db, resumeId, order) {
  db.prepare("UPDATE resumes SET section_order = ?, updated_at = ? WHERE id = ?").run(
    JSON.stringify(order),
    now(),
    resumeId
  );
}

function saveAll(db, resumeId, payload) {
  const timestamp = now();
  db.prepare("UPDATE resumes SET updated_at = ? WHERE id = ?").run(timestamp, resumeId);

  if (payload.section_order) {
    updateSectionOrder(db, resumeId, payload.section_order);
  }

  if (payload.personal) {
    upsertPersonalInfo(db, resumeId, payload.personal);
  }

  if (payload.education) {
    replaceList(db, "education", resumeId, payload.education, {
      columns: ["resume_id", "school", "degree", "duration", "highlights"],
      values: (id, item) => [
        id,
        item.school,
        item.degree,
        item.duration,
        JSON.stringify(item.highlights || [])
      ]
    });
  }

  if (payload.experience) {
    replaceList(db, "experience", resumeId, payload.experience, {
      columns: ["resume_id", "company", "title", "duration", "location", "highlights"],
      values: (id, item) => [
        id,
        item.company,
        item.title,
        item.duration,
        item.location,
        JSON.stringify(item.highlights || [])
      ]
    });
  }

  if (payload.skills) {
    replaceList(db, "skills", resumeId, payload.skills, {
      columns: ["resume_id", "name"],
      values: (id, item) => [id, item.name]
    });
  }

  if (payload.projects) {
    replaceList(db, "projects", resumeId, payload.projects, {
      columns: ["resume_id", "name", "role", "details"],
      values: (id, item) => [id, item.name, item.role, JSON.stringify(item.details || [])]
    });
  }

  if (payload.certifications) {
    replaceList(db, "certifications", resumeId, payload.certifications, {
      columns: ["resume_id", "name", "issuer", "date"],
      values: (id, item) => [id, item.name, item.issuer, item.date]
    });
  }
}

function hydrateResume(raw) {
  if (!raw) return null;
  const sectionOrder = raw.resume.section_order
    ? JSON.parse(raw.resume.section_order)
    : DEFAULT_SECTION_ORDER;

  return {
    resumeId: raw.resume.id,
    name: raw.resume.name,
    sectionOrder,
    personal: raw.personal
      ? {
          full_name: raw.personal.full_name || "",
          title: raw.personal.title || "",
          summary: raw.personal.summary || "",
          location: raw.personal.location || "",
          email: raw.personal.email || "",
          phone: raw.personal.phone || "",
          website: raw.personal.website || "",
          linkedin: raw.personal.linkedin || ""
        }
      : {
          full_name: "",
          title: "",
          summary: "",
          location: "",
          email: "",
          phone: "",
          website: "",
          linkedin: ""
        },
    education: raw.education.map((item) => ({
      school: item.school || "",
      degree: item.degree || "",
      duration: item.duration || "",
      highlights: item.highlights ? JSON.parse(item.highlights) : []
    })),
    experience: raw.experience.map((item) => ({
      company: item.company || "",
      title: item.title || "",
      duration: item.duration || "",
      location: item.location || "",
      highlights: item.highlights ? JSON.parse(item.highlights) : []
    })),
    skills: raw.skills.map((item) => ({ name: item.name })),
    projects: raw.projects.map((item) => ({
      name: item.name || "",
      role: item.role || "",
      details: item.details ? JSON.parse(item.details) : []
    })),
    certifications: raw.certifications.map((item) => ({
      name: item.name || "",
      issuer: item.issuer || "",
      date: item.date || ""
    }))
  };
}

function listVersions(db, resumeId) {
  return db
    .prepare(
      "SELECT id, resume_id, name, created_at FROM resume_versions WHERE resume_id = ? ORDER BY created_at DESC"
    )
    .all(resumeId);
}

function createVersion(db, resumeId, name, data) {
  const timestamp = now();
  const result = db
    .prepare(
      "INSERT INTO resume_versions (resume_id, name, data, created_at) VALUES (?, ?, ?, ?)"
    )
    .run(resumeId, name, JSON.stringify(data), timestamp);
  return result.lastInsertRowid;
}

function getVersion(db, versionId) {
  return db.prepare("SELECT * FROM resume_versions WHERE id = ?").get(versionId);
}

function deleteVersion(db, versionId) {
  db.prepare("DELETE FROM resume_versions WHERE id = ?").run(versionId);
}

function listCoverLetters(db, resumeId) {
  return db
    .prepare(
      "SELECT id, resume_id, title, created_at, updated_at FROM cover_letters WHERE resume_id = ? ORDER BY updated_at DESC"
    )
    .all(resumeId);
}

function getCoverLetter(db, id) {
  return db.prepare("SELECT * FROM cover_letters WHERE id = ?").get(id);
}

function saveCoverLetter(db, resumeId, payload) {
  const timestamp = now();
  if (payload.id) {
    db.prepare(
      "UPDATE cover_letters SET title = ?, content = ?, updated_at = ? WHERE id = ?"
    ).run(payload.title, payload.content, timestamp, payload.id);
    return payload.id;
  }
  const result = db
    .prepare(
      "INSERT INTO cover_letters (resume_id, title, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
    )
    .run(resumeId, payload.title, payload.content, timestamp, timestamp);
  return result.lastInsertRowid;
}

function deleteCoverLetter(db, id) {
  db.prepare("DELETE FROM cover_letters WHERE id = ?").run(id);
}

module.exports = {
  openDatabase,
  initSchema,
  createResume,
  listResumes,
  deleteResume,
  getResume,
  saveAll,
  updateSectionOrder,
  hydrateResume,
  DEFAULT_SECTION_ORDER,
  listVersions,
  createVersion,
  getVersion,
  deleteVersion,
  listCoverLetters,
  getCoverLetter,
  saveCoverLetter,
  deleteCoverLetter
};
