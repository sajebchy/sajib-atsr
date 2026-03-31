import React, { useMemo } from "react";
import { enhanceBullet, generateSummary, suggestSkills } from "../utils/writingAssistant.js";

export default function AssistantPanel({
  data,
  jobDescription,
  onApplySummary,
  onAddSkills,
  onReplaceBullets
}) {
  const summarySuggestion = useMemo(() => generateSummary(data), [data]);
  const skillSuggestions = useMemo(
    () => suggestSkills(jobDescription, data.skills),
    [jobDescription, data.skills]
  );

  const improvedExperience = useMemo(() => {
    return data.experience.map((item) => ({
      ...item,
      highlights: (item.highlights || []).map((bullet) => enhanceBullet(bullet))
    }));
  }, [data.experience]);

  const improvedProjects = useMemo(() => {
    return data.projects.map((item) => ({
      ...item,
      details: (item.details || []).map((detail) => enhanceBullet(detail))
    }));
  }, [data.projects]);

  const previewBullets = useMemo(() => {
    const bullets = [];
    improvedExperience.forEach((item) => {
      item.highlights.forEach((bullet) => bullets.push(bullet));
    });
    improvedProjects.forEach((item) => {
      item.details.forEach((bullet) => bullets.push(bullet));
    });
    return bullets.slice(0, 5);
  }, [improvedExperience, improvedProjects]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
          Summary Assistant
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Generate a concise, ATS-friendly summary from your resume data.
        </p>
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          {summarySuggestion}
        </div>
        <button
          type="button"
          onClick={() => onApplySummary(summarySuggestion)}
          className="mt-4 rounded-full bg-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow-soft transition hover:bg-brand-600"
        >
          Apply Summary
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
          Skill Suggestions
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Based on the job description keywords.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {skillSuggestions.length > 0 ? (
            skillSuggestions.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {skill}
              </span>
            ))
          ) : (
            <p className="text-xs text-slate-500">
              Add a job description to see suggestions.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onAddSkills(skillSuggestions)}
          disabled={skillSuggestions.length === 0}
          className="mt-4 rounded-full border border-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-brand-600 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Add Suggested Skills
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
          Bullet Enhancer
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Strengthen bullet points with action verbs and measurable language.
        </p>
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          {previewBullets.length > 0 ? (
            <ul className="list-disc space-y-2 pl-5">
              {previewBullets.map((bullet, index) => (
                <li key={`${index}-bullet`}>{bullet}</li>
              ))}
            </ul>
          ) : (
            <p>No bullets detected yet.</p>
          )}
        </div>
        <button
          type="button"
          onClick={() =>
            onReplaceBullets({
              experience: improvedExperience,
              projects: improvedProjects
            })
          }
          className="mt-4 rounded-full bg-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow-soft transition hover:bg-brand-600"
        >
          Apply Bullet Improvements
        </button>
      </div>
    </div>
  );
}
