import React, { useMemo } from "react";

const SECTION_LABELS = {
  personal: "Professional Profile",
  education: "Education",
  experience: "Experience",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications"
};

const SectionTitle = ({ children }) => (
  <div className="mt-6 border-b border-slate-200 pb-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
    {children}
  </div>
);

export default function ResumePreview({ sectionOrder, data, showHeader = true }) {
  const orderedSections = useMemo(() => sectionOrder, [sectionOrder]);
  const personal = data.personal || {};

  const content = (
    <div className="flex-1 overflow-auto rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
      <div className="space-y-2 text-center">
        <h3 className="text-2xl font-semibold text-slate-900 dark:text-white">
          {personal.full_name}
        </h3>
        <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">
          {personal.title}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {personal.location} · {personal.email} · {personal.phone}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {personal.website} · {personal.linkedin}
        </p>
      </div>

      {orderedSections.map((sectionId) => {
        if (sectionId === "personal") {
          return (
            <div key={sectionId}>
              <SectionTitle>{SECTION_LABELS.personal}</SectionTitle>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {personal.summary}
              </p>
            </div>
          );
        }

        if (sectionId === "education") {
          return (
            <div key={sectionId}>
              <SectionTitle>{SECTION_LABELS.education}</SectionTitle>
              <div className="mt-3 space-y-3">
                {data.education.map((item, index) => (
                  <div key={`edu-${index}`}>
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {item.school}
                      </p>
                      <span className="text-xs text-slate-500">
                        {item.duration}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {item.degree}
                    </p>
                    {item.highlights?.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-500 dark:text-slate-400">
                        {item.highlights.map((highlight, highlightIndex) => (
                          <li key={`${index}-edu-${highlightIndex}`}>{highlight}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (sectionId === "experience") {
          return (
            <div key={sectionId}>
              <SectionTitle>{SECTION_LABELS.experience}</SectionTitle>
              <div className="mt-3 space-y-4">
                {data.experience.map((job, index) => (
                  <div key={`exp-${index}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {job.company} · {job.title}
                      </p>
                      <span className="text-xs text-slate-500">
                        {job.duration} · {job.location}
                      </span>
                    </div>
                    {job.highlights?.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-500 dark:text-slate-400">
                        {job.highlights.map((item, highlightIndex) => (
                          <li key={`${index}-exp-${highlightIndex}`}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (sectionId === "skills") {
          return (
            <div key={sectionId}>
              <SectionTitle>{SECTION_LABELS.skills}</SectionTitle>
              <div className="mt-3 flex flex-wrap gap-2">
                {data.skills.map((skill) => (
                  <span
                    key={skill.name}
                    className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          );
        }

        if (sectionId === "projects") {
          return (
            <div key={sectionId}>
              <SectionTitle>{SECTION_LABELS.projects}</SectionTitle>
              <div className="mt-3 space-y-3">
                {data.projects.map((project, index) => (
                  <div key={`proj-${index}`}>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                      {project.name} · {project.role}
                    </p>
                    {project.details?.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-500 dark:text-slate-400">
                        {project.details.map((detail, detailIndex) => (
                          <li key={`${index}-proj-${detailIndex}`}>{detail}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (sectionId === "certifications") {
          return (
            <div key={sectionId}>
              <SectionTitle>{SECTION_LABELS.certifications}</SectionTitle>
              <div className="mt-3 space-y-2">
                {data.certifications.map((cert) => (
                  <div
                    key={cert.name}
                    className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400"
                  >
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {cert.name}
                    </span>
                    <span>
                      {cert.issuer} · {cert.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );

  if (!showHeader) {
    return content;
  }

  return (
    <section className="relative flex h-[82vh] min-h-[640px] flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-500">
            Live Preview
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            ATS-Optimized Resume
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Clean formatting, simple typography, and machine-readable structure.
          </p>
        </div>
        <span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-600 dark:text-brand-200">
          Live Data
        </span>
      </div>

      <div className="mt-6 flex-1">{content}</div>
    </section>
  );
}
