"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import type { Locale } from "@/lib/i18n";

type ProjectData = Parameters<typeof ProjectCard>[0]["project"] & { id: string };

export function ProjectCarousel({ projects, locale }: { projects: ProjectData[]; locale: Locale }) {
  const [index, setIndex] = useState(0);
  if (!projects.length) return null;
  const current = projects[index];
  function move(direction: number) { setIndex((currentIndex) => (currentIndex + direction + projects.length) % projects.length); }
  return <div className="project-carousel">
    <ProjectCard project={current} locale={locale} large />
    <div className="carousel-controls"><span>{String(index + 1).padStart(2, "0")} <i /> {String(projects.length).padStart(2, "0")}</span><div><button onClick={() => move(-1)} aria-label="Previous project"><ArrowLeft size={16} /></button><button onClick={() => move(1)} aria-label="Next project"><ArrowRight size={16} /></button></div></div>
  </div>;
}
