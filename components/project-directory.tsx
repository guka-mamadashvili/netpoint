"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { ProjectCard } from "@/components/project-card";

type Project = Parameters<typeof ProjectCard>[0]["project"] & { id: string; featured: boolean };
type Category = { id: string; name: string; nameKa: string | null };

export function ProjectDirectory({ projects, categories, locale }: { projects: Project[]; categories: Category[]; locale: Locale }) {
  const [selected, setSelected] = useState("all");
  const filtered = useMemo(() => selected === "all" ? projects : projects.filter((project) => project.category.name === selected), [projects, selected]);
  return <>
    <div className="project-filters" aria-label={locale === "ka" ? "პროექტების კატეგორიები" : "Project categories"}>
      <button className={selected === "all" ? "active" : ""} onClick={() => setSelected("all")}>{locale === "ka" ? "ყველა" : "All projects"}<span>{projects.length.toString().padStart(2, "0")}</span></button>
      {categories.map((category) => <button className={selected === category.name ? "active" : ""} key={category.id} onClick={() => setSelected(category.name)}>{locale === "ka" ? category.nameKa || category.name : category.name}<span>{projects.filter((project) => project.category.name === category.name).length.toString().padStart(2, "0")}</span></button>)}
    </div>
    <div className="project-directory-grid">{filtered.map((project, index) => <ProjectCard key={project.id} project={project} locale={locale} large={index === 0} />)}</div>
  </>;
}
