import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, MoveRight } from "lucide-react";
import { ServiceCard } from "@/components/service-card";
import { ProjectCarousel } from "@/components/project-carousel";
import { EmptyState } from "@/components/empty-state";
import { getPartners, getProjects, getServices, getSetting } from "@/lib/services";
import { isLocale, messages, type Locale } from "@/lib/i18n";
import { notFound } from "next/navigation";

function HeroTitle({ text, locale }: { text: string; locale: Locale }) {
  const keyword = locale === "ka" ? "ინფრასტრუქტურა" : "infrastructure";
  const index = text.toLocaleLowerCase().indexOf(keyword.toLocaleLowerCase());
  if (index < 0) return <>{text}</>;
  return <>{text.slice(0, index)}<span>{text.slice(index, index + keyword.length)}</span>{text.slice(index + keyword.length)}</>;
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (!isLocale(value)) notFound();
  const locale: Locale = value;
  const t = messages(locale);
  const [services, projects, partners, headingEn, headingKa, summaryEn, summaryKa, heroImage, contactLabel] = await Promise.all([
    getServices({ featured: true }), getProjects(true), getPartners(),
    getSetting("heroHeading", t.hero.heading), getSetting("heroHeadingKa", t.hero.heading),
    getSetting("heroText", t.hero.summary), getSetting("heroTextKa", t.hero.summary),
    getSetting("heroImage", "/images/hero-datacenter.png"), getSetting("contactCta", t.actions.contact),
  ]);
  const feature = projects[0];
  const heading = locale === "ka" ? headingKa : headingEn;
  const heroSummary = locale === "ka" ? summaryKa : summaryEn;

  return (
    <>
      <section className="hero-section container">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="eyebrow-line" />{t.hero.eyebrow}</div>
            <h1 className={locale === "ka" ? "hero-title-georgian" : undefined}><HeroTitle text={heading} locale={locale} /></h1>
            <p className="hero-intro">{heroSummary}</p>
            <div className="hero-actions">
              <Link className="button button-primary" href={`/${locale}/services`}>{t.actions.services}<ArrowUpRight size={16} /></Link>
              <Link className="button button-outline" href={`/${locale}/projects`}>{t.actions.projects}<ArrowUpRight size={16} /></Link>
            </div>
            <div className="hero-index"><span>01</span><i /> <span>ENGINEERED FOR OPERATIONS</span></div>
          </div>
          <div className="hero-visual">
            <Image src={heroImage} alt={locale === "ka" ? "თანამედროვე მონაცემთა ცენტრის სერვერული კარადები" : "A modern data center corridor with server racks"} fill priority sizes="(max-width: 760px) 100vw, 62vw" className="hero-image" unoptimized={heroImage.startsWith("http")} />
            <div className="hero-image-shade" />
            <div className="hero-caption"><span className="caption-square" /><span>INFRASTRUCTURE / 01</span><span>NETWORKS · SYSTEMS · SECURITY</span></div>
            <div className="hero-vertical-label">NETPOINT ENGINEERING</div>
          </div>
          <div className="hero-side-note"><span>01 — 04</span><span>DESIGN / DEPLOY / SUPPORT</span></div>
        </div>
        <a href="#principles" className="scroll-cue" aria-label="Scroll to engineering principles"><ArrowDownRight size={17} /><span>SCROLL TO EXPLORE</span></a>
      </section>

      <section className="principles-band" id="principles">
        <div className="container principles-grid">
          <span className="principles-label"><span className="mini-symbol" />NETPOINT / METHOD</span>
          {t.philosophy.map((item, index) => <div className="principle" key={item}><span className="principle-index">0{index + 1}</span><span>{item}</span></div>)}
        </div>
      </section>

      <section className="section services-section container">
        <div className="section-heading services-heading">
          <div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.services}</span><h2>{t.services.heading}</h2></div>
          <div className="section-aside"><p>{t.services.intro}</p><Link className="text-link" href={`/${locale}/services`}>{t.labels.allServices}<ArrowUpRight size={15} /></Link></div>
        </div>
        <div className="services-grid">
          {services.slice(0, 4).map((service, index) => <ServiceCard key={service.slug} service={service} locale={locale} index={index} />)}
        </div>
      </section>

      <section className="feature-section">
        <div className="container feature-layout">
          <div className="feature-copy">
            <span className="eyebrow"><span className="eyebrow-line" />{t.labels.featured}</span>
            <h2>{t.project.heading}</h2>
            <p>{t.project.intro}</p>
            {feature ? <Link className="text-link" href={`/${locale}/projects/${feature.slug}`}>{locale === "ka" ? "პროექტის ნახვა" : "View project"}<ArrowUpRight size={15} /></Link> : <Link className="text-link" href={`/${locale}/projects`}>{t.actions.projects}<ArrowUpRight size={15} /></Link>}
            <div className="feature-count"><span>{feature ? "01" : "—"}</span><i />{feature ? `01 / ${String(projects.length).padStart(2, "0")}` : (locale === "ka" ? "გამოქვეყნებული პროექტი ჯერ არ არის" : "NO PUBLISHED PROJECTS YET")}</div>
          </div>
          <div className="feature-visual">
            {feature ? <ProjectCarousel projects={projects} locale={locale} /> : <div className="feature-empty"><div className="feature-empty-art"><Image src="/images/hero-datacenter.png" alt="" fill sizes="(max-width: 760px) 100vw, 55vw" /><span>PROJECT ARCHIVE / 00</span></div><EmptyState title={t.labels.noProjects} detail={locale === "ka" ? "აქ გამოჩნდება ადმინისტრატორის მიერ გამოქვეყნებული, დასამტკიცებელი პროექტები." : "Approved case studies will appear here when they are ready to publish."} /></div>}
          </div>
        </div>
      </section>

      <section className="partners-strip container">
        <div className="partners-strip-label"><span className="eyebrow">{t.labels.partners}</span><p>{locale === "ka" ? "მხოლოდ დადასტურებული და გამოქვეყნებული პარტნიორები." : "Only verified partners approved for publication."}</p></div>
        <div className="partner-logos">
          {partners.length ? partners.map((partner) => partner.logoUrl
            ? <Image className="partner-logo-image" src={partner.logoUrl} alt={`${partner.name} logo`} width={160} height={60} unoptimized={partner.logoUrl.startsWith("http")} key={partner.id} />
            : <span className="partner-wordmark" key={partner.id}>{partner.name}</span>)
            : <span className="partner-empty">{t.labels.noPartners}</span>}
        </div>
        <Link className="round-link" href={`/${locale}/partners`} aria-label={t.nav.partners}><MoveRight size={17} /></Link>
      </section>

      <section className="contact-cta-section container">
        <div className="contact-cta-image"><Image src="/images/hero-datacenter.png" alt="" fill sizes="100vw" /><div className="cta-image-overlay" /></div>
        <div className="contact-cta-content">
          <span className="eyebrow"><span className="eyebrow-line" />{t.labels.contact}</span>
          <h2>{t.contact.heading}</h2>
          <p>{t.contact.intro}</p>
          <Link className="button button-primary" href={`/${locale}/contact`}>{locale === "ka" ? t.actions.contact : contactLabel}<ArrowUpRight size={16} /></Link>
        </div>
        <div className="cta-coordinates"><span>NETPOINT</span><span>PLAN / INTEGRATE / SUPPORT</span></div>
      </section>
    </>
  );
}
