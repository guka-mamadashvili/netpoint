import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceCard } from "@/components/service-card";
import { getServices } from "@/lib/services";
import { isLocale, messages, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  if (!isLocale(value)) return {};
  return { title: messages(value).pages.services, description: messages(value).services.intro, alternates: { canonical: `/${value}/services`, languages: { en: "/en/services", ka: "/ka/services" } } };
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  if (!isLocale(value)) notFound();
  const locale: Locale = value;
  const t = messages(locale);
  const services = await getServices();
  return <div className="page-shell container">
    <div className="page-hero"><span className="eyebrow"><span className="eyebrow-line" />{t.labels.expertise}</span><h1>{t.services.heading}</h1><p>{t.services.intro}</p><span className="page-index">01 / SERVICES</span></div>
    <div className="services-directory-heading"><span>{locale === "ka" ? "ინფრასტრუქტურის სრული სპექტრი" : "A connected scope of infrastructure"}</span><span>{String(services.length).padStart(2, "0")} {locale === "ka" ? "მიმართულება" : "DISCIPLINES"}</span></div>
    <div className="services-grid services-directory">{services.map((service, index) => <ServiceCard key={service.slug} service={service} locale={locale} index={index} />)}</div>
  </div>;
}
