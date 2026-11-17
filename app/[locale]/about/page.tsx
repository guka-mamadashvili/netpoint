import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { notFound } from "next/navigation";
import { getTeam } from "@/lib/services";
import { isLocale, messages } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: messages(locale).pages.about, alternates: { canonical: `/${locale}/about` } } : {};
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = messages(locale);
  const team = await getTeam();
  const principles = locale === "ka"
    ? [["01", "გააზრებული პროექტირება", "სისტემების დაგეგმვა ობიექტის პირობებისა და ოპერაციული მოთხოვნების მიხედვით."], ["02", "შეთანხმებული საინჟინრო მიდგომა", "ქსელი, უსაფრთხოება და დაბალდენიანი სისტემები ერთიან საინჟინრო ხედვაში."], ["03", "მკაფიო ჩაბარება", "დოკუმენტაცია და სისტემის ჩაბარება, რომელიც გამჭვირვალე ოპერირებას უწყობს ხელს."]]
    : [["01", "Considered design", "Systems planned around site conditions and operational requirements."], ["02", "Coordinated engineering", "Networks, security and low-voltage systems brought together through one engineering view."], ["03", "Clear handover", "Documentation and system handover that support confident ongoing operation."]];
  return <div className="page-shell container about-page">
    <div className="page-hero"><span className="eyebrow"><span className="eyebrow-line" />{t.labels.about}</span><h1>{locale === "ka" ? <>ინფრასტრუქტურა იწყება <em>სწორი კითხვებით.</em></> : <>Infrastructure starts with <em>the right questions.</em></>}</h1><p>{locale === "ka" ? "NETPOINT ქმნის IT ინფრასტრუქტურისა და დაბალდენიანი სისტემების საინჟინრო გადაწყვეტებს — პროექტირებიდან დანერგვამდე." : "NETPOINT delivers IT infrastructure and low-voltage engineering, taking each brief from planning through implementation."}</p><span className="page-index">05 / ABOUT</span></div>
    <section className="about-statement"><div className="about-vertical">NETPOINT / ENGINEERING</div><div><span className="eyebrow"><span className="eyebrow-line" />{locale === "ka" ? "ჩვენი მიდგომა" : "OUR APPROACH"}</span><h2>{locale === "ka" ? "ტექნიკური სირთულე მკაფიო და გამართულ სისტემებად გარდაიქმნება." : "Technical complexity, shaped into clear and dependable systems."}</h2></div><p>{locale === "ka" ? "ჩვენ ვიწყებთ გარემოს, მოთხოვნებისა და არსებული შეზღუდვების გააზრებით. შემდეგ ვაერთიანებთ საინჟინრო დიზაინს, კოორდინაციასა და შესრულებას, რათა დანერგილი გადაწყვეტა ყოველდღიურ ოპერაციებს ემსახურებოდეს." : "We start by understanding the environment, requirements and constraints. Engineering design, coordination and implementation then come together to support the way the site operates every day."}</p></section>
    <section className="approach-section"><div className="approach-intro"><span className="eyebrow"><span className="eyebrow-line" />{locale === "ka" ? "მუშაობის პრინციპები" : "HOW WE WORK"}</span><h2>{locale === "ka" ? "დაგეგმილი. შეთანხმებული. მზად დანერგვისთვის." : "Planned. Coordinated. Ready to implement."}</h2></div><div className="approach-list">{principles.map(([number, title, body]) => <article key={number}><span className="approach-number">{number}</span><div><h3>{title}</h3><p>{body}</p></div><Check size={16} /></article>)}</div></section>
    <section className="expertise-band"><span className="eyebrow">{locale === "ka" ? "ძირითადი მიმართულებები" : "CORE EXPERTISE"}</span><div className="expertise-tags">{["IT Infrastructure", "Enterprise Networking", "Cybersecurity", "Low-Voltage Systems", "Data Center Infrastructure", "Engineering Design"].map((item) => <span key={item}>{item}</span>)}</div></section>
    {team.length > 0 && <section className="about-team"><div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.team}</span><h2>{locale === "ka" ? "ადამიანები საინჟინრო გამოცდილების უკან." : "The people behind the engineering."}</h2></div><Link className="text-link" href={`/${locale}/team`}>{t.nav.team}<ArrowUpRight size={15} /></Link></section>}
    <section className="detail-cta"><div><span className="eyebrow"><span className="eyebrow-line" />{t.labels.contact}</span><h2>{t.contact.heading}</h2></div><Link className="button button-primary" href={`/${locale}/contact`}>{t.actions.contact}<ArrowUpRight size={15} /></Link></section>
  </div>;
}
