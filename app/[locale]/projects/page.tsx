import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { ProjectDirectory } from "@/components/project-directory";
import { getProjects } from "@/lib/services";
import { isLocale, messages } from "@/lib/i18n";
import { db } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  if (!isLocale(value)) return {};
  return { title: messages(value).pages.projects, description: value === "ka" ? "NETPOINT-ის საინჟინრო პროექტები." : "Selected infrastructure and engineering projects by NETPOINT.", alternates: { canonical: `/${value}/projects`, languages: { en: "/en/projects", ka: "/ka/projects" } } };
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = messages(locale);
  const projects = await getProjects();
  let categories: { id: string; name: string; nameKa: string | null }[] = [];
  try { categories = await db.projectCategory.findMany({ where: { projects: { some: { status: "PUBLISHED" } } }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, nameKa: true } }); } catch {}
  return <div className="page-shell container">
    <div className="page-hero"><span className="eyebrow"><span className="eyebrow-line" />{t.labels.featured}</span><h1>{t.pages.projects}</h1><p>{locale === "ka" ? "შეარჩიეთ თქვენი გარემოსა და საინჟინრო ამოცანის შესაბამისი გადაწყვეტა." : "Infrastructure work shaped by each site's operating requirements and engineering brief."}</p><span className="page-index">02 / PROJECTS</span></div>
    {projects.length ? <ProjectDirectory projects={projects} categories={categories} locale={locale} /> : <div className="projects-empty-wrap"><div className="empty-project-image"><span>PROJECT ARCHIVE / 00</span></div><EmptyState title={t.labels.noProjects} detail={locale === "ka" ? "დამტკიცებული და გამოქვეყნებული შემთხვევების კვლევები აქ გამოჩნდება." : "Approved case studies will appear here when they are ready to publish."} /></div>}
  </div>;
}
