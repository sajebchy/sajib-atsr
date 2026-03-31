import React, { useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import SectionForm from "./components/SectionForm.jsx";
import ResumePanel from "./components/ResumePanel.jsx";
import ReorderList from "./components/ReorderList.jsx";
import VersionManager from "./components/VersionManager.jsx";
import { generateCoverLetter } from "./utils/writingAssistant.js";
import { buildPlainTextResume } from "./utils/ats.js";

const APP_NAME = "Sajib ATS Friendly Resume Builder";
const STORAGE_KEY = "sajib-ats-resume-local";

const SECTION_DEFINITIONS = [
  {
    id: "personal",
    label: "Personal Info",
    description: "Basic contact details and professional summary."
  },
  {
    id: "education",
    label: "Education",
    description: "Academic background and coursework highlights."
  },
  {
    id: "experience",
    label: "Experience",
    description: "Work history and measurable impact."
  },
  {
    id: "skills",
    label: "Skills",
    description: "Technical and professional strengths."
  },
  {
    id: "projects",
    label: "Projects",
    description: "Selected projects with outcomes."
  },
  {
    id: "certifications",
    label: "Certifications",
    description: "Licenses and credentials."
  }
];

const EMPTY_RESUME = {
  resumeId: null,
  name: "Primary Resume",
  sectionOrder: SECTION_DEFINITIONS.map((section) => section.id),
  personal: {
    full_name: "",
    title: "",
    summary: "",
    location: "",
    email: "",
    phone: "",
    website: "",
    linkedin: ""
  },
  education: [],
  experience: [],
  skills: [],
  projects: [],
  certifications: []
};

const reorderList = (list, fromId, toId) => {
  const fromIndex = list.indexOf(fromId);
  const toIndex = list.indexOf(toId);
  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
    return list;
  }
  const updated = [...list];
  updated.splice(fromIndex, 1);
  updated.splice(toIndex, 0, fromId);
  return updated;
};

const mergeResumeData = (payload) => ({
  ...EMPTY_RESUME,
  ...payload,
  personal: { ...EMPTY_RESUME.personal, ...(payload?.personal || {}) },
  education: payload?.education || [],
  experience: payload?.experience || [],
  skills: payload?.skills || [],
  projects: payload?.projects || [],
  certifications: payload?.certifications || []
});

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [sectionOrder, setSectionOrder] = useState(EMPTY_RESUME.sectionOrder);
  const [activeSectionId, setActiveSectionId] = useState(sectionOrder[0]);
  const [resumeData, setResumeData] = useState(EMPTY_RESUME);
  const [isLoaded, setIsLoaded] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [importState, setImportState] = useState({
    status: "idle",
    fileName: "",
    rawText: "",
    parsed: null,
    summary: { education: 0, experience: 0, skills: 0 },
    error: ""
  });
  const [versions, setVersions] = useState([]);
  const [selectedVersionId, setSelectedVersionId] = useState("");
  const [versionName, setVersionName] = useState("");
  const [coverLetters, setCoverLetters] = useState([]);
  const [activeCoverId, setActiveCoverId] = useState("");
  const [coverDraft, setCoverDraft] = useState({ title: "", content: "" });
  const [exportState, setExportState] = useState({ status: "idle", message: "" });
  const hasLoadedRef = useRef(false);

  const apiAvailable = typeof window !== "undefined" && window.resumeApi;

  useEffect(() => {
    document.title = APP_NAME;
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    const loadResume = async () => {
      if (apiAvailable) {
        const response = await window.resumeApi.ensureDefault();
        if (response) {
          const merged = mergeResumeData(response);
          setResumeData(merged);
          setSectionOrder(merged.sectionOrder || EMPTY_RESUME.sectionOrder);
          setActiveSectionId((merged.sectionOrder || EMPTY_RESUME.sectionOrder)[0]);
          setIsLoaded(true);
          hasLoadedRef.current = true;
          await loadVersions(response.resumeId);
          await loadCoverLetters(response.resumeId);
          return;
        }
      }
      let fallback = EMPTY_RESUME;
      if (typeof window !== "undefined") {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          try {
            fallback = mergeResumeData(JSON.parse(stored));
          } catch (error) {
            fallback = EMPTY_RESUME;
          }
        }
      }
      const mergedFallback = mergeResumeData(fallback);
      setResumeData(mergedFallback);
      setSectionOrder(mergedFallback.sectionOrder || EMPTY_RESUME.sectionOrder);
      setActiveSectionId((mergedFallback.sectionOrder || EMPTY_RESUME.sectionOrder)[0]);
      setIsLoaded(true);
      hasLoadedRef.current = true;
    };

    loadResume();
  }, [apiAvailable]);

  const loadVersions = async (resumeId) => {
    if (!apiAvailable || !resumeId) return;
    const list = await window.resumeApi.listVersions(resumeId);
    setVersions(list || []);
    if (list?.length && !selectedVersionId) {
      setSelectedVersionId(String(list[0].id));
    }
  };

  const loadCoverLetters = async (resumeId) => {
    if (!apiAvailable || !resumeId) return;
    const list = await window.resumeApi.listCoverLetters(resumeId);
    setCoverLetters(list || []);
    if (list?.length && !activeCoverId) {
      const firstId = String(list[0].id);
      setActiveCoverId(firstId);
      const letter = await window.resumeApi.getCoverLetter(firstId);
      if (letter) {
        setCoverDraft({ title: letter.title || "", content: letter.content || "" });
      }
    }
  };

  useEffect(() => {
    if (!sectionOrder.includes(activeSectionId)) {
      setActiveSectionId(sectionOrder[0]);
    }
  }, [activeSectionId, sectionOrder]);

  useEffect(() => {
    if (!isLoaded || !hasLoadedRef.current) {
      return;
    }

    const handle = setTimeout(() => {
      if (apiAvailable && resumeData.resumeId) {
        window.resumeApi.saveAll(resumeData.resumeId, {
          personal: resumeData.personal,
          education: resumeData.education,
          experience: resumeData.experience,
          skills: resumeData.skills,
          projects: resumeData.projects,
          certifications: resumeData.certifications,
          section_order: sectionOrder
        });
        return;
      }

      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...resumeData, sectionOrder })
        );
      }
    }, 800);

    return () => clearTimeout(handle);
  }, [apiAvailable, isLoaded, resumeData, sectionOrder]);

  const orderedSections = useMemo(() => {
    const lookup = new Map(
      SECTION_DEFINITIONS.map((section) => [section.id, section])
    );
    return sectionOrder.map((id) => lookup.get(id)).filter(Boolean);
  }, [sectionOrder]);

  const activeIndex = orderedSections.findIndex(
    (section) => section.id === activeSectionId
  );
  const activeSection = orderedSections[activeIndex] ?? orderedSections[0];

  const goToNext = () => {
    if (activeIndex < orderedSections.length - 1) {
      setActiveSectionId(orderedSections[activeIndex + 1].id);
    }
  };

  const goToPrevious = () => {
    if (activeIndex > 0) {
      setActiveSectionId(orderedSections[activeIndex - 1].id);
    }
  };

  const handleReorder = (dragId, dropId) => {
    const nextOrder = reorderList(sectionOrder, dragId, dropId);
    setSectionOrder(nextOrder);
  };

  const handleSectionChange = (section, value) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: value
    }));
  };

  const handleManualSave = async () => {
    if (!apiAvailable || !resumeData.resumeId) return;
    await window.resumeApi.saveAll(resumeData.resumeId, {
      personal: resumeData.personal,
      education: resumeData.education,
      experience: resumeData.experience,
      skills: resumeData.skills,
      projects: resumeData.projects,
      certifications: resumeData.certifications,
      section_order: sectionOrder
    });
  };

  const handleImport = async () => {
    if (!apiAvailable) return;
    setImportState((prev) => ({ ...prev, status: "loading", error: "" }));
    try {
      const result = await window.resumeApi.importResume();
      if (!result || result.canceled) {
        setImportState((prev) => ({ ...prev, status: "idle" }));
        return;
      }
      const parsed = result.parsed;
      setImportState({
        status: "ready",
        fileName: result.fileName,
        rawText: result.rawText,
        parsed,
        summary: {
          education: parsed.education?.length || 0,
          experience: parsed.experience?.length || 0,
          skills: parsed.skills?.length || 0
        },
        error: ""
      });
    } catch (error) {
      setImportState({
        status: "error",
        fileName: "",
        rawText: "",
        parsed: null,
        summary: { education: 0, experience: 0, skills: 0 },
        error: error.message || "Import failed."
      });
    }
  };

  const handleApplyImport = () => {
    if (!importState.parsed) return;
    const parsed = importState.parsed;
    setResumeData((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        ...parsed.personal
      },
      education: parsed.education?.length ? parsed.education : prev.education,
      experience: parsed.experience?.length ? parsed.experience : prev.experience,
      skills: parsed.skills?.length ? parsed.skills : prev.skills,
      projects: parsed.projects?.length ? parsed.projects : prev.projects,
      certifications: parsed.certifications?.length
        ? parsed.certifications
        : prev.certifications
    }));
  };

  const handleApplySummary = (summary) => {
    setResumeData((prev) => ({
      ...prev,
      personal: { ...prev.personal, summary }
    }));
  };

  const handleAddSkills = (skills) => {
    if (!skills || skills.length === 0) return;
    setResumeData((prev) => {
      const existing = new Set(prev.skills.map((skill) => skill.name.toLowerCase()));
      const additions = skills
        .filter((skill) => !existing.has(skill.toLowerCase()))
        .map((skill) => ({ name: skill }));
      return {
        ...prev,
        skills: [...prev.skills, ...additions]
      };
    });
  };

  const handleReplaceBullets = ({ experience, projects }) => {
    setResumeData((prev) => ({
      ...prev,
      experience: experience || prev.experience,
      projects: projects || prev.projects
    }));
  };

  const handleSaveVersion = async () => {
    if (!apiAvailable || !resumeData.resumeId) return;
    const name = versionName.trim() || `Snapshot ${new Date().toLocaleString()}`;
    await window.resumeApi.createVersion(resumeData.resumeId, name, {
      ...resumeData,
      sectionOrder
    });
    setVersionName("");
    await loadVersions(resumeData.resumeId);
  };

  const handleLoadVersion = async () => {
    if (!apiAvailable || !selectedVersionId) return;
    const version = await window.resumeApi.getVersion(Number(selectedVersionId));
    if (version?.data) {
      const merged = mergeResumeData(version.data);
      setResumeData(merged);
      setSectionOrder(merged.sectionOrder || EMPTY_RESUME.sectionOrder);
      setActiveSectionId((merged.sectionOrder || EMPTY_RESUME.sectionOrder)[0]);
    }
  };

  const handleDeleteVersion = async () => {
    if (!apiAvailable || !selectedVersionId) return;
    await window.resumeApi.deleteVersion(Number(selectedVersionId));
    setSelectedVersionId("");
    await loadVersions(resumeData.resumeId);
  };

  const handleSelectCoverLetter = async (id) => {
    if (!apiAvailable) return;
    if (!id) {
      setActiveCoverId("");
      setCoverDraft({ title: "", content: "" });
      return;
    }
    const letter = await window.resumeApi.getCoverLetter(Number(id));
    if (letter) {
      setActiveCoverId(String(letter.id));
      setCoverDraft({ title: letter.title || "", content: letter.content || "" });
    }
  };

  const handleGenerateCoverDraft = () => {
    const content = generateCoverLetter(resumeData, jobDescription);
    setCoverDraft((prev) => ({
      title: prev.title || `Cover Letter ${new Date().toLocaleDateString()}`,
      content
    }));
  };

  const handleSaveCoverDraft = async () => {
    if (!apiAvailable || !resumeData.resumeId) return;
    const payload = {
      id: activeCoverId ? Number(activeCoverId) : undefined,
      title: coverDraft.title || `Cover Letter ${new Date().toLocaleDateString()}`,
      content: coverDraft.content
    };
    const saved = await window.resumeApi.saveCoverLetter(resumeData.resumeId, payload);
    if (saved) {
      setActiveCoverId(String(saved.id));
      setCoverDraft({ title: saved.title || "", content: saved.content || "" });
    }
    await loadCoverLetters(resumeData.resumeId);
  };

  const handleDeleteCoverDraft = async () => {
    if (!apiAvailable || !activeCoverId) return;
    await window.resumeApi.deleteCoverLetter(Number(activeCoverId));
    setActiveCoverId("");
    setCoverDraft({ title: "", content: "" });
    await loadCoverLetters(resumeData.resumeId);
  };

  const buildExportFileName = (fullName, ext) => {
    const safeBase =
      fullName
        ?.trim()
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_-]/g, "") || "User";
    return `Sajib_ATS_Resume_${safeBase}.${ext}`;
  };

  const triggerDownload = (blob, fileName) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExport = async (format) => {
    if (!apiAvailable) {
      setExportState({ status: "loading", message: "Preparing export..." });
      try {
        const plainText = buildPlainTextResume(resumeData, sectionOrder);
        const fileName = buildExportFileName(
          resumeData.personal.full_name || "User",
          format
        );

        if (format === "txt") {
          const blob = new Blob([plainText], {
            type: "text/plain;charset=utf-8"
          });
          triggerDownload(blob, fileName);
        }

        if (format === "docx") {
          const { Document, Packer, Paragraph, TextRun } = await import("docx");
          const lines = plainText.split("\n");
          const children = lines.map(
            (line) =>
              new Paragraph({
                children: [new TextRun(line || " ")]
              })
          );
          const doc = new Document({
            sections: [{ children }]
          });
          const blob = await Packer.toBlob(doc);
          triggerDownload(blob, fileName);
        }

        if (format === "pdf") {
          const { jsPDF } = await import("jspdf");
          const doc = new jsPDF({ unit: "pt", format: "a4" });
          const margin = 40;
          const pageWidth = doc.internal.pageSize.getWidth();
          const pageHeight = doc.internal.pageSize.getHeight();
          const fontSize = 11;
          const lineHeight = fontSize * 1.4;
          doc.setFont("Times", "normal");
          doc.setFontSize(fontSize);
          const lines = doc.splitTextToSize(
            plainText,
            pageWidth - margin * 2
          );
          let y = margin;
          lines.forEach((line) => {
            if (y > pageHeight - margin) {
              doc.addPage();
              y = margin;
            }
            doc.text(line, margin, y);
            y += lineHeight;
          });
          doc.save(fileName);
        }

        setExportState({
          status: "success",
          message: `Downloaded ${format.toUpperCase()} file.`
        });
      } catch (error) {
        setExportState({
          status: "error",
          message: error.message || "Export failed."
        });
      }
      return;
    }
    setExportState({ status: "loading", message: "Preparing export..." });
    try {
      const plainText = buildPlainTextResume(resumeData, sectionOrder);
      const result = await window.resumeApi.exportResume({
        format,
        plainText,
        fullName: resumeData.personal.full_name || "User"
      });
      if (result?.canceled) {
        setExportState({ status: "idle", message: "Export canceled." });
        return;
      }
      setExportState({
        status: "success",
        message: `Exported ${format.toUpperCase()} to ${result.path}`
      });
    } catch (error) {
      setExportState({
        status: "error",
        message: error.message || "Export failed."
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        appName={APP_NAME}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onSave={handleManualSave}
      />

      <main className="mx-auto grid w-full max-w-[1400px] gap-6 px-4 pb-10 pt-6 lg:grid-cols-[1.05fr_1fr]">
        <section className="glass-panel relative flex h-[82vh] min-h-[640px] flex-col rounded-3xl border border-white/60 p-6 shadow-soft backdrop-blur dark:border-slate-800/80">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-300">
                Resume Wizard
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                Build Your Resume Step-by-Step
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Follow the guided flow and refine sections in any order.
              </p>
            </div>
            <div className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 shadow-insetSoft dark:bg-slate-900 dark:text-brand-200">
              Step {activeIndex + 1} of {orderedSections.length}
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Sections
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click to edit or drag to reorder.
                </p>
              </div>
              <VersionManager
                versions={versions}
                selectedVersionId={selectedVersionId}
                onSelectVersion={setSelectedVersionId}
                versionName={versionName}
                onChangeVersionName={setVersionName}
                onSaveVersion={handleSaveVersion}
                onLoadVersion={handleLoadVersion}
                onDeleteVersion={handleDeleteVersion}
                disabled={!apiAvailable || !resumeData.resumeId}
              />
              <div className="max-h-[46vh] space-y-3 overflow-auto pr-2 scrollbar-thin">
                {orderedSections.map((section, index) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSectionId(section.id)}
                    className={`flex w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                      activeSectionId === section.id
                        ? "border-brand-500 bg-brand-50 text-brand-900 shadow-soft dark:bg-slate-900"
                        : "border-transparent bg-white/80 text-slate-700 shadow-insetSoft hover:border-brand-200 dark:bg-slate-900/70 dark:text-slate-300"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        {index + 1}. {section.label}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {section.description}
                      </p>
                    </div>
                    <span className="mt-1 text-xs font-semibold uppercase text-brand-500">
                      Edit
                    </span>
                  </button>
                ))}
              </div>

              <ReorderList
                sections={orderedSections}
                onReorder={handleReorder}
              />
            </div>

            <div className="flex h-full flex-col rounded-3xl border border-white/70 bg-white/90 p-5 shadow-insetSoft dark:border-slate-800 dark:bg-slate-900/90">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-brand-600 dark:text-brand-200">
                    {activeSection.label}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {activeSection.description}
                  </p>
                </div>
                <span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-600 dark:text-brand-200">
                  Live Form
                </span>
              </div>

              <div className="mt-4 flex-1 overflow-auto pr-2 scrollbar-thin">
                <SectionForm
                  sectionId={activeSection.id}
                  data={resumeData}
                  onSectionChange={handleSectionChange}
                />
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                <button
                  type="button"
                  onClick={goToPrevious}
                  disabled={activeIndex === 0}
                  className="rounded-full border border-slate-200 px-4 py-2 font-semibold text-slate-600 transition hover:border-brand-300 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Back
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Wizard Navigation
                  </span>
                  <div className="h-1.5 w-24 rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-1.5 rounded-full bg-brand-500"
                      style={{
                        width: `${((activeIndex + 1) / orderedSections.length) * 100}%`
                      }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={goToNext}
                  disabled={activeIndex === orderedSections.length - 1}
                  className="rounded-full bg-brand-500 px-5 py-2 font-semibold text-white shadow-soft transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </section>

        <ResumePanel
          data={resumeData}
          sectionOrder={sectionOrder}
          jobDescription={jobDescription}
          onJobDescriptionChange={setJobDescription}
          importState={importState}
          onImport={handleImport}
          onApplyImport={handleApplyImport}
          onApplySummary={handleApplySummary}
          onAddSkills={handleAddSkills}
          onReplaceBullets={handleReplaceBullets}
          coverLetters={coverLetters}
          activeCoverId={activeCoverId}
          coverDraft={coverDraft}
          onSelectCoverLetter={handleSelectCoverLetter}
          onChangeCoverDraft={(updates) =>
            setCoverDraft((prev) => ({ ...prev, ...updates }))
          }
          onNewCoverDraft={() => {
            setActiveCoverId("");
            setCoverDraft({ title: "", content: "" });
          }}
          onGenerateCoverDraft={handleGenerateCoverDraft}
          onSaveCoverDraft={handleSaveCoverDraft}
          onDeleteCoverDraft={handleDeleteCoverDraft}
          onExport={handleExport}
          exportState={exportState}
        />
      </main>
    </div>
  );
}
