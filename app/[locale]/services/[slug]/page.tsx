import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { notFound } from "next/navigation";
import { getService, getServices } from "@/lib/services";
import { isLocale, localized, messages, type Locale } from "@/lib/i18n";
import { db } from "@/lib/db";
import { ProjectCard } from "@/components/project-card";

export async function generateStaticParams() {
  return (await getServices()).map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: value, slug } = await params;
  if (!isLocale(value)) return {};
  const service = await getService(slug);
  return service ? { title: localized(service.title, service.titleKa, value), description: localized(service.excerpt, service.excerptKa, value), alternates: { canonical: `/${value}/services/${slug}` } } : {};
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: value, slug } = await params;
  if (!isLocale(value)) notFound();
  const locale: Locale = value;
  const [service, all] = await Promise.all([getService(slug), getServices()]);
  if (!service) notFound();
  const relatedProjects = await db.project.findMany({ where: { status: "PUBLISHED", services: { some: { id: service.id } } }, include: { category: true }, orderBy: [{ featured: "desc" }, { displayOrder: "asc" }], take: 3 }).catch(() => []);
  const t = messages(locale);
  const title = localized(service.title, service.titleKa, locale);
  const excerpt = localized(service.excerpt, service.excerptKa, locale);
  const body = localized(service.body, service.bodyKa, locale);
  const related = all.filter((item) => item.slug !== service.slug).slice(0, 3);
  return <div className="detail-page container">
    <Link className="back-link" href={`/${locale}/services`}><ArrowLeft size={14} />{t.actions.back} {t.nav.services}</Link>
    <div className="detail-hero"><div className="detail-heading"><span className="eyebrow"><span className="eyebrow-line" />{t.labels.expertise}</span><h1>{title}</h1><p>{excerpt}</p></div><div className="detail-image">{service.heroImage ? <Image src={service.heroImage} alt={localized(service.imageAlt, service.imageAlt, locale)} fill priority sizes="60vw" unoptimized={service.heroImage.startsWith("http")} /> : <div className="detail-image-placeholder"><span>NETPOINT / SYSTEMS</span></div>}<span className="detail-image-tag">SERVICE / {service.displayOrder.toString().padStart(2, "0")}</span></div></div>
    <div className="detail-body-grid"><div className="detail-sticky"><span className="eyebrow">NETPOINT / ENGINEERING</span><span className="detail-rule" /><span className="detail-sticky-note">{locale === "ka" ? "პროექტირება · ინტეგრაცია · მხარდაჭერა" : "DESIGN · INTEGRATION · SUPPORT"}</span></div><div className="detail-rich"><h2>{locale === "ka" ? "მოთხოვნებიდან დანერგვამდე" : "From requirements to implementation"}</h2><p>{body}</p>{service.capabilities.length > 0 && <div className="capability-list">{service.capabilities.map((item) => <div className="capability-item" key={item.id}><span className="capability-check"><Check size={14} /></span><div><h3>{localized(item.title, item.titleKa, locale)}</h3>{(item.description || item.descriptionKa) && <p>{localized(item.description, item.descriptionKa, locale)}</p>}</div></div>)}</div>}</div></div>
    {related.length > 0 && <section className="related-services"><div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.services}</span><h2>{locale === "ka" ? "დაკავშირებული მიმართულებები" : "Related disciplines"}</h2></div><Link className="text-link" href={`/${locale}/services`}>{t.labels.allServices}<ArrowUpRight size={14} /></Link></div><div className="related-list">{related.map((item, index) => <Link key={item.slug} href={`/${locale}/services/${item.slug}`}><span>0{index + 1}</span><strong>{localized(item.title, item.titleKa, locale)}</strong><ArrowUpRight size={16} /></Link>)}</div></section>}
    {relatedProjects.length > 0 && <section className="related-projects"><div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.featured}</span><h2>{locale === "ka" ? "დაკავშირებული პროექტები" : "Related projects"}</h2></div><Link className="text-link" href={`/${locale}/projects`}>{t.nav.projects}<ArrowUpRight size={14} /></Link></div><div className="related-project-grid">{relatedProjects.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}</div></section>}
    <section className="detail-cta"><div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.contact}</span><h2>{t.contact.heading}</h2></div><Link className="button button-primary" href={`/${locale}/contact`}>{t.actions.contact}<ArrowUpRight size={15} /></Link></section>
  </div>;
}
