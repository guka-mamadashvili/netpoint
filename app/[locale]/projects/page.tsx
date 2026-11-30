import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { ProjectDirectory } from "@/components/project-directory";
import { getProjects } from "@/lib/services";
import { isLocale, messages } from "@/lib/i18n";
import { db } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const description = locale === "ka"
    ? "NETPOINT-ის საინჟინრო პროექტები ინფრასტრუქტურისა და დაბალდენიანი სისტემების მიმართულებით."
    : locale === "ru"
      ? "Проекты NETPOINT в области ИТ-инфраструктуры и инженерных систем."
      : "Selected infrastructure and engineering projects by NETPOINT.";
  return {
    title: messages(locale).pages.projects,
    description,
    alternates: { canonical: `/${locale}/projects`, languages: { en: "/en/projects", ka: "/ka/projects", ru: "/ru/projects" } },
  };
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = messages(locale);
  const projects = await getProjects();
  let categories: { id: string; slug: string; name: string; nameKa: string | null; nameRu: string | null }[] = [];
  try {
    categories = await db.projectCategory.findMany({
      where: { projects: { some: { status: "PUBLISHED" } } },
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, name: true, nameKa: true, nameRu: true },
    });
  } catch {}
  const intro = locale === "ka"
    ? "შეარჩიეთ თქვენი გარემოსა და საინჟინრო ამოცანის შესაბამისი გადაწყვეტა."
    : locale === "ru"
      ? "Инфраструктурные проекты, сформированные с учётом задач и условий каждого объекта."
      : "Infrastructure work shaped by each site's operating requirements and engineering brief.";
  const emptyDetail = locale === "ka"
    ? "დამტკიცებული და გამოქვეყნებული პროექტები აქ გამოჩნდება."
    : locale === "ru"
      ? "Здесь появятся утверждённые и опубликованные проекты."
      : "Approved case studies will appear here when they are ready to publish.";
  return <div className="page-shell container">
    <div className="page-hero"><span className="eyebrow"><span className="eyebrow-line" />{t.labels.featured}</span><h1>{t.pages.projects}</h1><p>{intro}</p><span className="page-index">02 / PROJECTS</span></div>
    {projects.length ? <ProjectDirectory projects={projects} categories={categories} locale={locale} /> : <div className="projects-empty-wrap"><div className="empty-project-image"><span>PROJECT ARCHIVE / 00</span></div><EmptyState title={t.labels.noProjects} detail={emptyDetail} /></div>}
  </div>;
}
