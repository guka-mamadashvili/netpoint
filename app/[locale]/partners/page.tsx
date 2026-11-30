import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPartnerDirectory } from "@/lib/services";
import { isLocale, messages } from "@/lib/i18n";
import { PartnerDirectory } from "@/components/partner-directory";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: messages(locale).pages.partners, alternates: { canonical: `/${locale}/partners` } } : {};
}

export default async function PartnersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { partners, categories } = await getPartnerDirectory();
  const description = locale === "ka"
    ? "ჩვენ ვთანამშრომლობთ მომწოდებლებთან და ტექნოლოგიურ პარტნიორებთან, რომელთა გადაწყვეტილებები საინჟინრო ამოცანებს პასუხობს."
    : locale === "ru"
      ? "Мы сотрудничаем с поставщиками и технологическими партнёрами, чьи решения отвечают инженерным задачам."
      : "Technology and delivery relationships are selected to fit the engineering requirements of each environment.";

  return <div className="page-shell container">
    <div className="page-hero">
      <span className="eyebrow"><span className="eyebrow-line" />NETPOINT / PARTNERS</span>
      <h1>{messages(locale).pages.partners}</h1>
      <p>{description}</p>
      <span className="page-index">03 / PARTNERS</span>
    </div>
    <PartnerDirectory
      partners={partners}
      categories={categories}
      locale={locale}
      labels={messages(locale).partnerDirectory}
      emptyDetail={messages(locale).labels.noPartners}
    />
  </div>;
}
