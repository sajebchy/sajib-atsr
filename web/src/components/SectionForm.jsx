import React, { useMemo } from "react";

const Field = ({ label, value, onChange, placeholder }) => (
  <label className="block">
    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {label}
    </span>
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-insetSoft focus:border-brand-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
    />
  </label>
);

const TextArea = ({ label, value, onChange, placeholder, rows = 4 }) => (
  <label className="block">
    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {label}
    </span>
    <textarea
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-insetSoft focus:border-brand-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
    />
  </label>
);

const Card = ({ children }) => (
  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950/70">
    {children}
  </div>
);

const parseLines = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const formatLines = (lines) => (lines && lines.length ? lines.join("\n") : "");

export default function SectionForm({ sectionId, data, onSectionChange }) {
  const skillsText = useMemo(
    () => (data.skills || []).map((skill) => skill.name).join(", "),
    [data.skills]
  );

  const updateListItem = (section, index, updates) => {
    const next = [...data[section]];
    next[index] = { ...next[index], ...updates };
    onSectionChange(section, next);
  };

  const removeListItem = (section, index) => {
    const next = [...data[section]];
    next.splice(index, 1);
    onSectionChange(section, next);
  };

  const addListItem = (section, item) => {
    onSectionChange(section, [...data[section], item]);
  };

  switch (sectionId) {
    case "personal":
      return (
        <div className="space-y-4">
          <Field
            label="Full Name"
            value={data.personal.full_name}
            onChange={(value) =>
              onSectionChange("personal", { ...data.personal, full_name: value })
            }
          />
          <Field
            label="Professional Title"
            value={data.personal.title}
            onChange={(value) =>
              onSectionChange("personal", { ...data.personal, title: value })
            }
          />
          <div className="grid gap-3 md:grid-cols-2">
            <Field
              label="Email"
              value={data.personal.email}
              onChange={(value) =>
                onSectionChange("personal", { ...data.personal, email: value })
              }
            />
            <Field
              label="Phone"
              value={data.personal.phone}
              onChange={(value) =>
                onSectionChange("personal", { ...data.personal, phone: value })
              }
            />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field
              label="Location"
              value={data.personal.location}
              onChange={(value) =>
                onSectionChange("personal", { ...data.personal, location: value })
              }
            />
            <Field
              label="LinkedIn"
              value={data.personal.linkedin}
              onChange={(value) =>
                onSectionChange("personal", { ...data.personal, linkedin: value })
              }
            />
          </div>
          <Field
            label="Portfolio / GitHub"
            value={data.personal.website}
            onChange={(value) =>
              onSectionChange("personal", { ...data.personal, website: value })
            }
          />
          <TextArea
            label="Professional Summary"
            value={data.personal.summary}
            onChange={(value) =>
              onSectionChange("personal", { ...data.personal, summary: value })
            }
          />
        </div>
      );
    case "education":
      return (
        <div className="space-y-4">
          {data.education.map((item, index) => (
            <Card key={`education-${index}`}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase text-brand-500">
                  Education {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() => removeListItem("education", index)}
                  className="text-xs font-semibold text-slate-400 hover:text-brand-500"
                >
                  Remove
                </button>
              </div>
              <div className="mt-3 space-y-3">
                <Field
                  label="Institution"
                  value={item.school}
                  onChange={(value) =>
                    updateListItem("education", index, { school: value })
                  }
                />
                <div className="grid gap-3 md:grid-cols-2">
                  <Field
                    label="Degree"
                    value={item.degree}
                    onChange={(value) =>
                      updateListItem("education", index, { degree: value })
                    }
                  />
                  <Field
                    label="Duration"
                    value={item.duration}
                    onChange={(value) =>
                      updateListItem("education", index, { duration: value })
                    }
                  />
                </div>
                <TextArea
                  label="Highlights"
                  value={formatLines(item.highlights)}
                  onChange={(value) =>
                    updateListItem("education", index, {
                      highlights: parseLines(value)
                    })
                  }
                />
              </div>
            </Card>
          ))}

          <button
            type="button"
            onClick={() =>
              addListItem("education", {
                school: "",
                degree: "",
                duration: "",
                highlights: []
              })
            }
            className="w-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900"
          >
            Add Education
          </button>
        </div>
      );
    case "experience":
      return (
        <div className="space-y-4">
          {data.experience.map((item, index) => (
            <Card key={`experience-${index}`}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase text-brand-500">
                  Experience {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() => removeListItem("experience", index)}
                  className="text-xs font-semibold text-slate-400 hover:text-brand-500"
                >
                  Remove
                </button>
              </div>
              <div className="mt-3 space-y-3">
                <Field
                  label="Company"
                  value={item.company}
                  onChange={(value) =>
                    updateListItem("experience", index, { company: value })
                  }
                />
                <div className="grid gap-3 md:grid-cols-2">
                  <Field
                    label="Role"
                    value={item.title}
                    onChange={(value) =>
                      updateListItem("experience", index, { title: value })
                    }
                  />
                  <Field
                    label="Duration"
                    value={item.duration}
                    onChange={(value) =>
                      updateListItem("experience", index, { duration: value })
                    }
                  />
                </div>
                <Field
                  label="Location"
                  value={item.location}
                  onChange={(value) =>
                    updateListItem("experience", index, { location: value })
                  }
                />
                <TextArea
                  label="Impact Highlights"
                  value={formatLines(item.highlights)}
                  onChange={(value) =>
                    updateListItem("experience", index, {
                      highlights: parseLines(value)
                    })
                  }
                />
              </div>
            </Card>
          ))}

          <button
            type="button"
            onClick={() =>
              addListItem("experience", {
                company: "",
                title: "",
                duration: "",
                location: "",
                highlights: []
              })
            }
            className="w-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900"
          >
            Add Experience
          </button>
        </div>
      );
    case "skills":
      return (
        <div className="space-y-4">
          <TextArea
            label="Core Skills"
            value={skillsText}
            onChange={(value) => {
              const nextSkills = value
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean)
                .map((skill) => ({ name: skill }));
              onSectionChange("skills", nextSkills);
            }}
          />
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            Add skills separated by commas for ATS-friendly parsing.
          </div>
        </div>
      );
    case "projects":
      return (
        <div className="space-y-4">
          {data.projects.map((item, index) => (
            <Card key={`project-${index}`}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase text-brand-500">
                  Project {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() => removeListItem("projects", index)}
                  className="text-xs font-semibold text-slate-400 hover:text-brand-500"
                >
                  Remove
                </button>
              </div>
              <div className="mt-3 space-y-3">
                <Field
                  label="Project Name"
                  value={item.name}
                  onChange={(value) =>
                    updateListItem("projects", index, { name: value })
                  }
                />
                <Field
                  label="Role"
                  value={item.role}
                  onChange={(value) =>
                    updateListItem("projects", index, { role: value })
                  }
                />
                <TextArea
                  label="Project Highlights"
                  value={formatLines(item.details)}
                  onChange={(value) =>
                    updateListItem("projects", index, {
                      details: parseLines(value)
                    })
                  }
                />
              </div>
            </Card>
          ))}

          <button
            type="button"
            onClick={() =>
              addListItem("projects", {
                name: "",
                role: "",
                details: []
              })
            }
            className="w-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900"
          >
            Add Project
          </button>
        </div>
      );
    case "certifications":
      return (
        <div className="space-y-4">
          {data.certifications.map((item, index) => (
            <Card key={`cert-${index}`}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase text-brand-500">
                  Certification {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() => removeListItem("certifications", index)}
                  className="text-xs font-semibold text-slate-400 hover:text-brand-500"
                >
                  Remove
                </button>
              </div>
              <div className="mt-3 space-y-3">
                <Field
                  label="Certification"
                  value={item.name}
                  onChange={(value) =>
                    updateListItem("certifications", index, { name: value })
                  }
                />
                <div className="grid gap-3 md:grid-cols-2">
                  <Field
                    label="Issuer"
                    value={item.issuer}
                    onChange={(value) =>
                      updateListItem("certifications", index, { issuer: value })
                    }
                  />
                  <Field
                    label="Year"
                    value={item.date}
                    onChange={(value) =>
                      updateListItem("certifications", index, { date: value })
                    }
                  />
                </div>
              </div>
            </Card>
          ))}

          <button
            type="button"
            onClick={() =>
              addListItem("certifications", {
                name: "",
                issuer: "",
                date: ""
              })
            }
            className="w-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900"
          >
            Add Certification
          </button>
        </div>
      );
    default:
      return null;
  }
}
