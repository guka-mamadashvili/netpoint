import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getSetting } from "@/lib/services";
import { isLocale, locales, type Locale } from "@/lib/i18n";

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const [titleEn, titleKa, descriptionEn, descriptionKa] = await Promise.all([
    getSetting<string>("seoTitle", "Infrastructure engineering"), getSetting<string>("seoTitleKa", "საინჟინრო ინფრასტრუქტურა"),
    getSetting<string>("seoDescription", "IT infrastructure and low-voltage engineering, from design to implementation."), getSetting<string>("seoDescriptionKa", "IT ინფრასტრუქტურა და დაბალდენიანი სისტემების ინჟინერია — პროექტირებიდან დანერგვამდე."),
  ]);
  const title = locale === "ka" ? titleKa : locale === "ru" ? "Инженерная инфраструктура" : titleEn;
  const description = locale === "ka" ? descriptionKa : locale === "ru" ? "ИТ-инфраструктура и слаботочные системы: от проектирования до внедрения." : descriptionEn;
  return {
    title,
    description,
    openGraph: { title, description, siteName: "NETPOINT", locale: locale === "ka" ? "ka_GE" : locale === "ru" ? "ru_RU" : "en_US", type: "website" },
    alternates: { canonical: `/${locale}`, languages: { en: "/en", ka: "/ka", ru: "/ru" } },
  };
}

export default async function LocaleLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale: Locale = localeParam;
  const [contactEmail, linkedinUrl, instagramUrl, noteEn, noteKa] = await Promise.all([
    getSetting<string>("contactEmail", ""), getSetting<string>("linkedinUrl", ""), getSetting<string>("instagramUrl", ""),
    getSetting<string>("footerNote", ""), getSetting<string>("footerNoteKa", ""),
  ]);

  return (
    <div lang={locale} className="site-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader locale={locale} />
      <main id="main">{children}</main>
      <SiteFooter locale={locale} contactEmail={contactEmail} linkedinUrl={linkedinUrl} instagramUrl={instagramUrl} note={locale === "ka" ? noteKa : noteEn} />
    </div>
  );
}
