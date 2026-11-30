import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ProjectCard } from "@/components/project-card";
import { db } from "@/lib/db";
import { isLocale, localized, messages, type Locale } from "@/lib/i18n";

async function getProject(slug: string) {
  try {
    return await db.project.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: { category: true, images: { orderBy: { sortOrder: "asc" } }, services: { select: { title: true, titleKa: true, slug: true } } },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const project = await getProject(slug);
  return project ? {
    title: localized(project.title, project.titleKa, locale, project.titleRu),
    description: localized(project.summary, project.summaryKa, locale, project.summaryRu),
    alternates: { canonical: `/${locale}/projects/${slug}`, languages: { en: `/en/projects/${slug}`, ka: `/ka/projects/${slug}`, ru: `/ru/projects/${slug}` } },
  } : {};
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: value, slug } = await params;
  if (!isLocale(value)) notFound();
  const locale: Locale = value;
  const project = await getProject(slug);
  if (!project) notFound();
  const t = messages(locale);
  const related = await db.project.findMany({
    where: { status: "PUBLISHED", categoryId: project.categoryId, id: { not: project.id } },
    include: { category: true },
    orderBy: [{ featured: "desc" }, { displayOrder: "asc" }],
    take: 3,
  }).catch(() => []);
  const local = (en: string | null, ka: string | null, ru: string | null) => localized(en, ka, locale, ru);
  const ui = locale === "ka" ? {
    category: "კატეგორია", location: "ლოკაცია", completed: "დასრულდა", client: "კლიენტი", challenge: "ამოცანა", challengeHeading: "საინჟინრო ამოცანა",
    solution: "გადაწყვეტა", solutionHeading: "დანერგილი გადაწყვეტა", scope: "სამუშაოების მოცულობა", scopeHeading: "სამუშაოების მოცულობა",
    outcomes: "შედეგები", outcomesHeading: "პროექტის შედეგები", services: "მიწოდებული სერვისები", disciplines: "საინჟინრო მიმართულებები", technologies: "ტექნოლოგიები", related: "დაკავშირებული პროექტები",
  } : locale === "ru" ? {
    category: "Категория", location: "Местоположение", completed: "Завершён", client: "Клиент", challenge: "Задача", challengeHeading: "Инженерная задача",
    solution: "Решение", solutionHeading: "Реализованное решение", scope: "Объём работ", scopeHeading: "Объём работ",
    outcomes: "Результаты", outcomesHeading: "Результаты проекта", services: "Предоставленные услуги", disciplines: "Инженерные направления", technologies: "Технологии", related: "Похожие проекты",
  } : {
    category: "Category", location: "Location", completed: "Completed", client: "Client", challenge: "Challenge", challengeHeading: "The engineering challenge",
    solution: "Solution", solutionHeading: "The implemented solution", scope: "Scope", scopeHeading: "Scope of work",
    outcomes: "Outcomes", outcomesHeading: "Project outcomes", services: "Services delivered", disciplines: "Engineering disciplines", technologies: "Technologies", related: "Related projects",
  };
  const coverAlt = local(project.coverImageAlt, project.coverImageAltKa, project.coverImageAltRu) || local(project.title, project.titleKa, project.titleRu);
  const dateLocale = locale === "ka" ? "ka-GE" : locale === "ru" ? "ru-RU" : "en-GB";

  return <article className="detail-page container project-detail-page">
    <Link className="back-link" href={`/${locale}/projects`}><ArrowLeft size={14} />{t.actions.back} {t.nav.projects}</Link>
    <div className="project-detail-heading">
      <span className="eyebrow"><span className="eyebrow-line" />{local(project.category.name, project.category.nameKa, project.category.nameRu)}</span>
      <h1>{local(project.title, project.titleKa, project.titleRu)}</h1>
      <p>{local(project.summary, project.summaryKa, project.summaryRu)}</p>
    </div>
    <div className="project-detail-image">
      {project.coverImage ? <Image src={project.coverImage} alt={coverAlt} fill priority sizes="100vw" unoptimized={project.coverImage.startsWith("http")} /> : <div className="detail-image-placeholder"><span>NETPOINT / CASE STUDY</span></div>}
      <span className="detail-image-tag">PROJECT / {project.completedAt?.getFullYear() || "—"}</span>
    </div>
    <div className="project-meta-strip">
      <div><span className="eyebrow">{ui.category}</span><strong>{local(project.category.name, project.category.nameKa, project.category.nameRu)}</strong></div>
      {project.location && <div><span className="eyebrow">{ui.location}</span><strong>{project.location}</strong></div>}
      {project.completedAt && <div><span className="eyebrow">{ui.completed}</span><strong>{project.completedAt.toLocaleDateString(dateLocale, { month: "long", year: "numeric" })}</strong></div>}
      {project.clientName && <div><span className="eyebrow">{ui.client}</span><strong>{project.clientName}</strong></div>}
    </div>
    <div className="project-content-grid">
      <div className="detail-sticky"><span className="eyebrow">NETPOINT / DELIVERY</span><span className="detail-rule" /></div>
      <div className="project-sections">
        {project.challenge && <section><span className="eyebrow">01 / {ui.challenge}</span><h2>{ui.challengeHeading}</h2><p>{local(project.challenge, project.challengeKa, project.challengeRu)}</p></section>}
        {project.solution && <section><span className="eyebrow">02 / {ui.solution}</span><h2>{ui.solutionHeading}</h2><p>{local(project.solution, project.solutionKa, project.solutionRu)}</p></section>}
        {project.scope && <section><span className="eyebrow">03 / {ui.scope}</span><h2>{ui.scopeHeading}</h2><p>{local(project.scope, project.scopeKa, project.scopeRu)}</p></section>}
        {project.results && <section><span className="eyebrow">04 / {ui.outcomes}</span><h2>{ui.outcomesHeading}</h2><p>{local(project.results, project.resultsKa, project.resultsRu)}</p></section>}
        {project.services.length > 0 && <section><span className="eyebrow">05 / {ui.services}</span><h2>{ui.disciplines}</h2><div className="related-list">{project.services.map((service) => <Link key={service.slug} href={`/${locale}/services/${service.slug}`}><span>↗</span><strong>{localized(service.title, service.titleKa, locale)}</strong><ArrowUpRight size={15} /></Link>)}</div></section>}
        {project.technologies.length > 0 && <section><span className="eyebrow">06 / {ui.technologies}</span><h2>{ui.technologies}</h2><div className="technology-list">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div></section>}
      </div>
    </div>
    {project.images.length > 0 && <div className="project-gallery">{project.images.map((image) => <figure key={image.id}><div className="gallery-image"> <Image src={image.url} alt={image.alt} fill sizes="(max-width: 760px) 100vw, 48vw" unoptimized={image.url.startsWith("http")} /></div><figcaption>{image.alt}</figcaption></figure>)}</div>}
    {related.length > 0 && <section className="related-projects"><div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.featured}</span><h2>{ui.related}</h2></div><Link className="text-link" href={`/${locale}/projects`}>{t.nav.projects}<ArrowUpRight size={14} /></Link></div><div className="related-project-grid">{related.map((item) => <ProjectCard key={item.id} project={item} locale={locale} />)}</div></section>}
    <section className="detail-cta"><div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.contact}</span><h2>{t.contact.heading}</h2></div><Link className="button button-primary" href={`/${locale}/contact`}>{t.actions.contact}<ArrowUpRight size={15} /></Link></section>
  </article>;
}
