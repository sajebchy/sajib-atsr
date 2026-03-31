import React, { useMemo } from "react";
import { buildPlainTextResume, calculateATSScore } from "../utils/ats.js";

export default function AnalyticsPanel({ data, sectionOrder, jobDescription }) {
  const plainText = useMemo(
    () => buildPlainTextResume(data, sectionOrder),
    [data, sectionOrder]
  );
  const atsReport = useMemo(
    () => calculateATSScore(data, sectionOrder, jobDescription),
    [data, sectionOrder, jobDescription]
  );

  const sections = [
    { id: "education", label: "Education", count: data.education.length },
    { id: "experience", label: "Experience", count: data.experience.length },
    { id: "skills", label: "Skills", count: data.skills.length },
    { id: "projects", label: "Projects", count: data.projects.length },
    { id: "certifications", label: "Certifications", count: data.certifications.length }
  ];

  const completedSections = sections.filter((section) => section.count > 0).length;
  const completionPercent = Math.round((completedSections / sections.length) * 100);

  const bulletCount =
    data.experience.reduce((sum, item) => sum + (item.highlights?.length || 0), 0) +
    data.projects.reduce((sum, item) => sum + (item.details?.length || 0), 0);

  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
            Completion Rate
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-800 dark:text-slate-100">
            {completionPercent}%
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {completedSections} of {sections.length} sections filled.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
            ATS Score
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-800 dark:text-slate-100">
            {atsReport.score}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Keyword match: {atsReport.matchPercent}%
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-500 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
          <p className="font-semibold text-slate-700 dark:text-slate-200">Word Count</p>
          <p className="mt-2 text-2xl text-slate-800 dark:text-slate-100">{wordCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-500 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
          <p className="font-semibold text-slate-700 dark:text-slate-200">Bullet Points</p>
          <p className="mt-2 text-2xl text-slate-800 dark:text-slate-100">{bulletCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-500 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
          <p className="font-semibold text-slate-700 dark:text-slate-200">Skill Count</p>
          <p className="mt-2 text-2xl text-slate-800 dark:text-slate-100">
            {data.skills.length}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
          Section Breakdown
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {sections.map((section) => (
            <div
              key={section.id}
              className="rounded-xl border border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-slate-800"
            >
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                {section.label}
              </p>
              <p>{section.count} entries</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
