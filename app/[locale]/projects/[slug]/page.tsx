import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ProjectCard } from "@/components/project-card";
import { db } from "@/lib/db";
import { isLocale, localized, messages, type Locale } from "@/lib/i18n";

async function getProject(slug: string) {
  try { return await db.project.findFirst({ where: { slug, status: "PUBLISHED" }, include: { category: true, images: { orderBy: { sortOrder: "asc" } }, services: { select: { title: true, titleKa: true, slug: true } } } }); }
  catch { return null; }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: value, slug } = await params;
  if (!isLocale(value)) return {};
  const project = await getProject(slug);
  return project ? { title: localized(project.title, project.titleKa, value), description: localized(project.summary, project.summaryKa, value), alternates: { canonical: `/${value}/projects/${slug}` } } : {};
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: value, slug } = await params;
  if (!isLocale(value)) notFound();
  const locale: Locale = value;
  const project = await getProject(slug);
  if (!project) notFound();
  const t = messages(locale);
  const related = await db.project.findMany({ where: { status: "PUBLISHED", categoryId: project.categoryId, id: { not: project.id } }, include: { category: true }, orderBy: [{ featured: "desc" }, { displayOrder: "asc" }], take: 3 }).catch(() => []);
  const local = <T extends string | null>(en: T, ka: T) => localized(en, ka, locale);
  return <article className="detail-page container project-detail-page">
    <Link className="back-link" href={`/${locale}/projects`}><ArrowLeft size={14} />{t.actions.back} {t.nav.projects}</Link>
    <div className="project-detail-heading"><span className="eyebrow"><span className="eyebrow-line" />{localized(project.category.name, project.category.nameKa, locale)}</span><h1>{local(project.title, project.titleKa)}</h1><p>{local(project.summary, project.summaryKa)}</p></div>
    <div className="project-detail-image">{project.coverImage ? <Image src={project.coverImage} alt={project.coverImageAlt || local(project.title, project.titleKa)} fill priority sizes="100vw" unoptimized={project.coverImage.startsWith("http")} /> : <div className="detail-image-placeholder"><span>NETPOINT / CASE STUDY</span></div>}<span className="detail-image-tag">PROJECT / {project.completedAt?.getFullYear() || "—"}</span></div>
    <div className="project-meta-strip"><div><span className="eyebrow">{locale === "ka" ? "კატეგორია" : "Category"}</span><strong>{localized(project.category.name, project.category.nameKa, locale)}</strong></div>{project.location && <div><span className="eyebrow">{locale === "ka" ? "ლოკაცია" : "Location"}</span><strong>{project.location}</strong></div>}{project.completedAt && <div><span className="eyebrow">{locale === "ka" ? "დასრულდა" : "Completed"}</span><strong>{project.completedAt.toLocaleDateString(locale === "ka" ? "ka-GE" : "en-GB", { month: "long", year: "numeric" })}</strong></div>}{project.clientName && <div><span className="eyebrow">{locale === "ka" ? "კლიენტი" : "Client"}</span><strong>{project.clientName}</strong></div>}</div>
    <div className="project-content-grid"><div className="detail-sticky"><span className="eyebrow">NETPOINT / DELIVERY</span><span className="detail-rule" /></div><div className="project-sections">
      {project.challenge && <section><span className="eyebrow">01 / {locale === "ka" ? "ამოცანა" : "Challenge"}</span><h2>{locale === "ka" ? "საინჟინრო ამოცანა" : "The engineering challenge"}</h2><p>{local(project.challenge, project.challengeKa)}</p></section>}
      {project.solution && <section><span className="eyebrow">02 / {locale === "ka" ? "გადაწყვეტა" : "Solution"}</span><h2>{locale === "ka" ? "დანერგილი გადაწყვეტა" : "The implemented solution"}</h2><p>{local(project.solution, project.solutionKa)}</p></section>}
      {project.scope && <section><span className="eyebrow">03 / {locale === "ka" ? "სამუშაოების მოცულობა" : "Scope"}</span><h2>{locale === "ka" ? "სამუშაოების მოცულობა" : "Scope of work"}</h2><p>{local(project.scope, project.scopeKa)}</p></section>}
      {project.results && <section><span className="eyebrow">04 / {locale === "ka" ? "შედეგები" : "OUTCOMES"}</span><h2>{locale === "ka" ? "პროექტის შედეგები" : "Project outcomes"}</h2><p>{local(project.results, project.resultsKa)}</p></section>}
      {project.services.length > 0 && <section><span className="eyebrow">05 / {locale === "ka" ? "მიწოდებული სერვისები" : "SERVICES DELIVERED"}</span><h2>{locale === "ka" ? "საინჟინრო მიმართულებები" : "Engineering disciplines"}</h2><div className="related-list">{project.services.map((service) => <Link key={service.slug} href={`/${locale}/services/${service.slug}`}><span>↗</span><strong>{localized(service.title, service.titleKa, locale)}</strong><ArrowUpRight size={15} /></Link>)}</div></section>}
      {project.technologies.length > 0 && <section><span className="eyebrow">06 / TECHNOLOGY</span><h2>{locale === "ka" ? "ტექნოლოგიები" : "Technologies"}</h2><div className="technology-list">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div></section>}
    </div></div>
    {project.images.length > 0 && <div className="project-gallery">{project.images.map((image) => <figure key={image.id}><div className="gallery-image"> <Image src={image.url} alt={image.alt} fill sizes="(max-width: 760px) 100vw, 48vw" unoptimized={image.url.startsWith("http")} /></div><figcaption>{image.alt}</figcaption></figure>)}</div>}
    {related.length > 0 && <section className="related-projects"><div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.featured}</span><h2>{locale === "ka" ? "დაკავშირებული პროექტები" : "Related projects"}</h2></div><Link className="text-link" href={`/${locale}/projects`}>{t.nav.projects}<ArrowUpRight size={14} /></Link></div><div className="related-project-grid">{related.map((item) => <ProjectCard key={item.id} project={item} locale={locale} />)}</div></section>}
    <section className="detail-cta"><div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.contact}</span><h2>{t.contact.heading}</h2></div><Link className="button button-primary" href={`/${locale}/contact`}>{t.actions.contact}<ArrowUpRight size={15} /></Link></section>
  </article>;
}
