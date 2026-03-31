import React, { useState } from "react";

export default function ReorderList({ sections, onReorder }) {
  const [draggingId, setDraggingId] = useState(null);
  const [overId, setOverId] = useState(null);

  const handleDragStart = (event, id) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", id);
    setDraggingId(id);
  };

  const handleDragOver = (event, id) => {
    event.preventDefault();
    setOverId(id);
  };

  const handleDrop = (event, id) => {
    event.preventDefault();
    const draggedId = event.dataTransfer.getData("text/plain");
    if (draggedId && draggedId !== id) {
      onReorder(draggedId, id);
    }
    setDraggingId(null);
    setOverId(null);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setOverId(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-insetSoft dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Drag & Drop Order
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Reorder sections to match your resume flow.
          </p>
        </div>
        <span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-[11px] font-semibold text-brand-600 dark:text-brand-200">
          Active
        </span>
      </div>

      <ul className="mt-3 space-y-2">
        {sections.map((section) => (
          <li
            key={section.id}
            draggable
            onDragStart={(event) => handleDragStart(event, section.id)}
            onDragOver={(event) => handleDragOver(event, section.id)}
            onDrop={(event) => handleDrop(event, section.id)}
            onDragEnd={handleDragEnd}
            className={`flex items-center justify-between rounded-xl border px-3 py-2 text-sm transition ${
              draggingId === section.id
                ? "border-brand-400 bg-brand-50 text-brand-700"
                : "border-transparent bg-slate-50/80 text-slate-600 hover:border-brand-200 dark:bg-slate-800/70 dark:text-slate-200"
            } ${overId === section.id && draggingId !== section.id ? "border-brand-300" : ""}`}
          >
            <span className="font-semibold">{section.label}</span>
            <span className="text-xs uppercase text-slate-400">Drag</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
