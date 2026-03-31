import React, { useMemo, useState } from "react";
import ResumePreview from "./ResumePreview.jsx";
import AssistantPanel from "./AssistantPanel.jsx";
import AnalyticsPanel from "./AnalyticsPanel.jsx";
import CoverLetterPanel from "./CoverLetterPanel.jsx";
import { buildPlainTextResume, calculateATSScore } from "../utils/ats.js";

const TABS = [
  { id: "preview", label: "Preview" },
  { id: "ats", label: "ATS View" },
  { id: "score", label: "ATS Score" },
  { id: "assistant", label: "Assistant" },
  { id: "analytics", label: "Analytics" },
  { id: "cover", label: "Cover Letter" },
  { id: "import", label: "Import" }
];

export default function ResumePanel({
  data,
  sectionOrder,
  jobDescription,
  onJobDescriptionChange,
  importState,
  onImport,
  onApplyImport,
  onApplySummary,
  onAddSkills,
  onReplaceBullets,
  coverLetters,
  activeCoverId,
  coverDraft,
  onSelectCoverLetter,
  onChangeCoverDraft,
  onNewCoverDraft,
  onGenerateCoverDraft,
  onSaveCoverDraft,
  onDeleteCoverDraft,
  onExport,
  exportState
}) {
  const [activeTab, setActiveTab] = useState("preview");
  const plainText = useMemo(
    () => buildPlainTextResume(data, sectionOrder),
    [data, sectionOrder]
  );
  const atsReport = useMemo(
    () => calculateATSScore(data, sectionOrder, jobDescription),
    [data, sectionOrder, jobDescription]
  );

  return (
    <section className="relative flex h-[82vh] min-h-[640px] flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-500">
            Resume Intelligence
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            ATS Tools & Preview
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Preview, ATS view, scoring, and offline import in one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onExport("pdf")}
            className="rounded-full bg-brand-500 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-white shadow-soft transition hover:bg-brand-600"
          >
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => onExport("docx")}
            className="rounded-full border border-brand-500 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-600 hover:bg-brand-50"
          >
            Export DOCX
          </button>
          <button
            type="button"
            onClick={() => onExport("txt")}
            className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:border-brand-300 hover:text-brand-600"
          >
            Export TXT
          </button>
        </div>
      </div>
      {exportState?.message && (
        <p className="mt-3 text-xs text-slate-500">{exportState.message}</p>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
              activeTab === tab.id
                ? "bg-brand-500 text-white"
                : "border border-slate-200 bg-white text-slate-500 hover:border-brand-300 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-950"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6 flex-1 overflow-auto scrollbar-thin">
        {activeTab === "preview" && (
          <ResumePreview sectionOrder={sectionOrder} data={data} showHeader={false} />
        )}

        {activeTab === "ats" && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              Plain Text Resume (ATS Mode)
            </p>
            <pre className="mt-3 max-h-[60vh] whitespace-pre-wrap rounded-xl bg-white p-4 text-xs text-slate-600 shadow-insetSoft dark:bg-slate-900 dark:text-slate-200">
              {plainText || ""}
            </pre>
          </div>
        )}

        {activeTab === "score" && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                    ATS Score
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Based on completeness, formatting, and keyword match.
                  </p>
                </div>
                <div className="rounded-2xl bg-brand-500 px-6 py-3 text-3xl font-semibold text-white">
                  {atsReport.score}
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-800">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                    Contact Completeness
                  </p>
                  <p>{atsReport.breakdown.contact}/20</p>
                </div>
                <div className="rounded-xl border border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-800">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                    Summary Quality
                  </p>
                  <p>{atsReport.breakdown.summary}/10</p>
                </div>
                <div className="rounded-xl border border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-800">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                    Section Coverage
                  </p>
                  <p>
                    {Object.values(atsReport.breakdown.sections).reduce(
                      (sum, value) => sum + value,
                      0
                    )}
                    /40
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-800">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                    Formatting & Bullets
                  </p>
                  <p>{atsReport.breakdown.formatting}/10</p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900">
                Keyword Match Score: {atsReport.breakdown.keywords}/20 · Match Rate: {atsReport.matchPercent}%
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                Job Description
              </p>
              <textarea
                rows={6}
                value={jobDescription}
                onChange={(event) => onJobDescriptionChange(event.target.value)}
                className="mt-3 w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-insetSoft focus:border-brand-400 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              />
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-800">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                    Matched Keywords
                  </p>
                  <p className="mt-1">
                    {atsReport.matched.length > 0
                      ? atsReport.matched.join(", ")
                      : "No keywords matched yet."}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-800">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                    Missing Keywords
                  </p>
                  <p className="mt-1">
                    {atsReport.missingKeywords.length > 0
                      ? atsReport.missingKeywords.slice(0, 10).join(", ")
                      : "No missing keywords."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "assistant" && (
          <AssistantPanel
            data={data}
            jobDescription={jobDescription}
            onApplySummary={onApplySummary}
            onAddSkills={onAddSkills}
            onReplaceBullets={onReplaceBullets}
          />
        )}

        {activeTab === "analytics" && (
          <AnalyticsPanel
            data={data}
            sectionOrder={sectionOrder}
            jobDescription={jobDescription}
          />
        )}

        {activeTab === "cover" && (
          <CoverLetterPanel
            coverLetters={coverLetters}
            activeCoverId={activeCoverId}
            coverDraft={coverDraft}
            onSelectCoverLetter={onSelectCoverLetter}
            onChangeDraft={onChangeCoverDraft}
            onNewDraft={onNewCoverDraft}
            onGenerateDraft={onGenerateCoverDraft}
            onSaveDraft={onSaveCoverDraft}
            onDeleteDraft={onDeleteCoverDraft}
          />
        )}

        {activeTab === "import" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                    Resume Import
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Import PDF or DOCX files locally and parse the content.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onImport}
                  className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-600"
                >
                  Import File
                </button>
              </div>

              {importState.status === "loading" && (
                <p className="mt-3 text-xs text-slate-500">Importing file...</p>
              )}

              {importState.status === "error" && (
                <p className="mt-3 text-xs text-red-500">{importState.error}</p>
              )}

              {importState.status === "ready" && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900">
                  <p>
                    Imported: <span className="font-semibold">{importState.fileName}</span>
                  </p>
                  <p>Lines extracted: {importState.rawText.split("\n").length}</p>
                  <p>
                    Sections detected: {importState.summary.education} education, {importState.summary.experience} experience, {importState.summary.skills} skills
                  </p>
                </div>
              )}
            </div>

            {importState.status === "ready" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-950">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                    Imported Text Preview
                  </p>
                  <button
                    type="button"
                    onClick={onApplyImport}
                    className="rounded-full border border-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-brand-600 hover:bg-brand-50"
                  >
                    Apply to Resume
                  </button>
                </div>
                <pre className="mt-4 max-h-[45vh] whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-200">
                  {importState.rawText}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
