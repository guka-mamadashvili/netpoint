import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { localized, type Locale } from "@/lib/i18n";

type ProjectCardData = {
  slug: string; title: string; titleKa: string | null; summary: string; summaryKa: string | null;
  coverImage: string | null; coverImageAlt: string | null; category: { name: string; nameKa: string | null };
};

export function ProjectCard({ project, locale, large = false }: { project: ProjectCardData; locale: Locale; large?: boolean }) {
  return (
    <article className={`project-card ${large ? "project-card-large" : ""}`}>
      <Link href={`/${locale}/projects/${project.slug}`} className="project-card-link">
        <div className="project-card-image">
          {project.coverImage ? <Image src={project.coverImage} alt={project.coverImageAlt || localized(project.title, project.titleKa, locale)} fill sizes={large ? "70vw" : "40vw"} unoptimized={project.coverImage.startsWith("http")} /> : <div className="project-image-empty"><span>NETPOINT / CASE STUDY</span></div>}
          <span className="project-open"><ArrowUpRight size={18} /></span>
        </div>
        <div className="project-card-caption">
          <div><span className="eyebrow">{localized(project.category.name, project.category.nameKa, locale)}</span><h3>{localized(project.title, project.titleKa, locale)}</h3></div>
          <p>{localized(project.summary, project.summaryKa, locale)}</p>
        </div>
      </Link>
    </article>
  );
}
