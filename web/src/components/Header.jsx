import React from "react";

export default function Header({ appName, darkMode, onToggleDarkMode, onSave }) {
  return (
    <header className="sticky top-0 z-20 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-4 py-4">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500 text-sm font-semibold uppercase tracking-wider text-white shadow-soft">
            Sajib
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              Sajib ATS
            </p>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {appName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleDarkMode}
            role="switch"
            aria-checked={darkMode}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-insetSoft transition hover:border-brand-300 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
            {darkMode ? "Dark" : "Light"} Mode
          </button>

          <button
            type="button"
            className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-600"
            onClick={onSave}
          >
            Save
          </button>
        </div>
      </div>
    </header>
  );
}
