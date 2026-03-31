import React from "react";

export default function CoverLetterPanel({
  coverLetters,
  activeCoverId,
  coverDraft,
  onSelectCoverLetter,
  onChangeDraft,
  onNewDraft,
  onGenerateDraft,
  onSaveDraft,
  onDeleteDraft
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              Cover Letter Generator
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Create and manage offline cover letters tied to each resume version.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onNewDraft}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:border-brand-300 hover:text-brand-600"
            >
              New Draft
            </button>
            <button
              type="button"
              onClick={onGenerateDraft}
              className="rounded-full border border-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-brand-600 hover:bg-brand-50"
            >
              Generate Draft
            </button>
            <button
              type="button"
              onClick={onSaveDraft}
              className="rounded-full bg-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow-soft transition hover:bg-brand-600"
            >
              Save
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_2fr]">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Saved Letters
            </span>
            <select
              value={activeCoverId || ""}
              onChange={(event) => onSelectCoverLetter(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-insetSoft focus:border-brand-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="">Select a saved letter</option>
              {coverLetters.map((letter) => (
                <option key={letter.id} value={letter.id}>
                  {letter.title}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Letter Title
            </span>
            <input
              type="text"
              value={coverDraft.title}
              onChange={(event) => onChangeDraft({ title: event.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-insetSoft focus:border-brand-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
        </div>

        <label className="mt-4 block">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Cover Letter Content
          </span>
          <textarea
            rows={12}
            value={coverDraft.content}
            onChange={(event) => onChangeDraft({ content: event.target.value })}
            className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-insetSoft focus:border-brand-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onDeleteDraft}
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:border-brand-300 hover:text-brand-600"
          >
            Delete Letter
          </button>
        </div>
      </div>
    </div>
  );
}
