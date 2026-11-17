import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { getPartners } from "@/lib/services";
import { isLocale, messages } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: messages(locale).pages.partners, alternates: { canonical: `/${locale}/partners` } } : {};
}

export default async function PartnersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const partners = await getPartners();
  return <div className="page-shell container">
    <div className="page-hero"><span className="eyebrow"><span className="eyebrow-line" />NETPOINT / PARTNERS</span><h1>{messages(locale).pages.partners}</h1><p>{locale === "ka" ? "ჩვენ ვმუშაობთ მომწოდებლებთან და ტექნოლოგიურ პარტნიორებთან, რომელთა გადაწყვეტებიც საინჟინრო ამოცანებს პასუხობს." : "Technology and delivery relationships are selected to fit the engineering requirements of each environment."}</p><span className="page-index">03 / PARTNERS</span></div>
    {partners.length ? <div className="partner-directory">{partners.map((partner) => <article className="service-card partner-card" key={partner.id}>
      <div className="service-image-wrap partner-card-logo">
        {partner.logoUrl ? <Image src={partner.logoUrl} alt={`${partner.name} logo`} fill sizes="(max-width: 760px) 40vw, (max-width: 1100px) 45vw, 30vw" className="partner-card-logo-image" unoptimized={partner.logoUrl.startsWith("http")} /> : <span className="partner-card-logo-fallback">{partner.name}</span>}
      </div>
      <div className="service-card-copy partner-card-copy">
        {partner.category && <span className="partner-category">{partner.category}</span>}
        <h3>{partner.name}</h3>
        {(locale === "ka" ? partner.descriptionKa || partner.description : partner.description) && <p>{locale === "ka" ? partner.descriptionKa || partner.description : partner.description}</p>}
        {partner.websiteUrl && <a className="text-link" href={partner.websiteUrl} target="_blank" rel="noreferrer" aria-label={`${partner.name} website`}><span>{messages(locale).actions.explore}</span><ArrowUpRight size={14} /></a>}
      </div>
    </article>)}</div> : <div className="page-empty"><EmptyState title={locale === "ka" ? "პარტნიორები ჯერ არ არის გამოქვეყნებული" : "No partners published yet"} detail={messages(locale).labels.noPartners} /></div>}
  </div>;
}
