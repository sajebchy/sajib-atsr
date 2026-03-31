import React from "react";

export default function VersionManager({
  versions,
  selectedVersionId,
  onSelectVersion,
  versionName,
  onChangeVersionName,
  onSaveVersion,
  onLoadVersion,
  onDeleteVersion,
  disabled
}) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-insetSoft dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Version Manager
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Save snapshots and switch between resume versions.
          </p>
        </div>
        <span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-[11px] font-semibold text-brand-600 dark:text-brand-200">
          Offline
        </span>
      </div>

      <div className="mt-3 space-y-3">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Snapshot Name
          </span>
          <input
            type="text"
            value={versionName}
            onChange={(event) => onChangeVersionName(event.target.value)}
            placeholder="Snapshot name"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-insetSoft focus:border-brand-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onSaveVersion}
            disabled={disabled}
            className="rounded-full bg-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow-soft transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Save Snapshot
          </button>
          <button
            type="button"
            onClick={onLoadVersion}
            disabled={disabled || !selectedVersionId}
            className="rounded-full border border-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-brand-600 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Load Version
          </button>
          <button
            type="button"
            onClick={onDeleteVersion}
            disabled={disabled || !selectedVersionId}
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:border-brand-300 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Delete
          </button>
        </div>

        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Versions
          </span>
          <select
            value={selectedVersionId}
            onChange={(event) => onSelectVersion(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-insetSoft focus:border-brand-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Select a version</option>
            {versions.map((version) => (
              <option key={version.id} value={version.id}>
                {version.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
