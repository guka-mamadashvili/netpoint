"use client";

import { useMemo, useState } from "react";
import { partnerCategoryLabel } from "@/lib/partner-categories";
import type { Locale } from "@/lib/i18n";

type Category = { id: string; nameEn: string; nameKa: string; nameRu: string; isActive: boolean };

export function PartnerCategoryMultiSelect({
  categories,
  selectedIds,
  locale,
  label,
  searchLabel,
  inactiveLabel,
  removeLabel,
  emptyLabel,
}: {
  categories: Category[];
  selectedIds: string[];
  locale: Locale;
  label: string;
  searchLabel: string;
  inactiveLabel: string;
  removeLabel: string;
  emptyLabel: string;
}) {
  const [selected, setSelected] = useState(() => new Set(selectedIds));
  const [query, setQuery] = useState("");
  const visibleCategories = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase(locale);
    return normalizedQuery
      ? categories.filter((category) => partnerCategoryLabel(category, locale).toLocaleLowerCase(locale).includes(normalizedQuery))
      : categories;
  }, [categories, locale, query]);
  const selectedCategories = categories.filter((category) => selected.has(category.id));

  function toggleCategory(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return <fieldset className="partner-category-select admin-field-wide">
    <legend>{label}</legend>
    <input className="partner-category-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={searchLabel} aria-label={searchLabel} />
    {selectedCategories.length > 0 && <div className="partner-category-selected" aria-label={label}>
      {selectedCategories.map((category) => {
        const categoryName = partnerCategoryLabel(category, locale);
        return <button className="partner-category-tag" type="button" key={category.id} onClick={() => toggleCategory(category.id)} aria-label={`${removeLabel} ${categoryName}`}>
          {categoryName}<span aria-hidden="true">×</span>
        </button>;
      })}
    </div>}
    <div className="partner-category-options" role="group" aria-label={label}>
      {visibleCategories.map((category) => <button
        type="button"
        key={category.id}
        className={`partner-category-option${selected.has(category.id) ? " is-selected" : ""}`}
        aria-pressed={selected.has(category.id)}
        onClick={() => toggleCategory(category.id)}
      >
        <span>{partnerCategoryLabel(category, locale)}{!category.isActive && <small>{inactiveLabel}</small>}</span>
        <span aria-hidden="true">{selected.has(category.id) ? "✓" : "+"}</span>
      </button>)}
      {visibleCategories.length === 0 && <p className="partner-category-no-options">{emptyLabel}</p>}
    </div>
    {[...selected].map((id) => <input key={id} type="hidden" name="categoryIds" value={id} />)}
  </fieldset>;
}
