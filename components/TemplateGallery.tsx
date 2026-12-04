"use client";

import { useState } from "react";
import { CATEGORIES, TEMPLATES, type Category } from "@/lib/templates";
import TemplateCard from "./TemplateCard";

export default function TemplateGallery() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("All");
  const list = TEMPLATES.filter((t) => cat === "All" || t.category === (cat as Category));
  return (
    <>
      <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Template categories">
        {CATEGORIES.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
            className={`px-4 py-2 rounded-full font-label-lg text-label-lg transition-colors ${cat === c ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface-variant hover:text-on-surface"}`}>
            {c}
          </button>
        ))}
      </div>
      {list.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {list.map((t) => <TemplateCard key={t.id} t={t} index={TEMPLATES.indexOf(t)} />)}
        </div>
      ) : (
        <p className="text-on-surface-variant">No templates in this category yet.</p>
      )}
    </>
  );
}
