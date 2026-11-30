"use client";

import { useMemo, useState } from "react";
import { localized, type Locale } from "@/lib/i18n";
import { ProjectCard } from "@/components/project-card";

type Project = Parameters<typeof ProjectCard>[0]["project"] & { id: string; featured: boolean };
type Category = { id: string; slug: string; name: string; nameKa: string | null; nameRu: string | null };

export function ProjectDirectory({ projects, categories, locale }: { projects: Project[]; categories: Category[]; locale: Locale }) {
  const [selected, setSelected] = useState("all");
  const filtered = useMemo(() => selected === "all" ? projects : projects.filter((project) => project.category.slug === selected), [projects, selected]);
  const allLabel = locale === "ka" ? "ყველა პროექტი" : locale === "ru" ? "Все проекты" : "All projects";
  return <>
    <div className="project-filters" aria-label={locale === "ka" ? "პროექტების კატეგორიები" : locale === "ru" ? "Категории проектов" : "Project categories"}>
      <button className={selected === "all" ? "active" : ""} onClick={() => setSelected("all")}>{allLabel}<span>{projects.length.toString().padStart(2, "0")}</span></button>
      {categories.map((category) => <button className={selected === category.slug ? "active" : ""} key={category.id} onClick={() => setSelected(category.slug)}>{localized(category.name, category.nameKa, locale, category.nameRu)}<span>{projects.filter((project) => project.category.slug === category.slug).length.toString().padStart(2, "0")}</span></button>)}
    </div>
    <div className="project-directory-grid">{filtered.map((project, index) => <ProjectCard key={project.id} project={project} locale={locale} large={index === 0} />)}</div>
  </>;
}
