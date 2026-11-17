import type { Metadata } from "next";
import Image from "next/image";
import { Linkedin, Mail } from "lucide-react";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { getTeam } from "@/lib/services";
import { isLocale, messages } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: messages(locale).pages.team, alternates: { canonical: `/${locale}/team` } } : {};
}

export default async function TeamPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const people = await getTeam();
  return <div className="page-shell container">
    <div className="page-hero"><span className="eyebrow"><span className="eyebrow-line" />NETPOINT / PEOPLE</span><h1>{messages(locale).pages.team}</h1><p>{locale === "ka" ? "საინჟინრო გადაწყვეტილებები ადამიანების ცოდნითა და პასუხისმგებლობით იქმნება." : "Engineering decisions are shaped by the people who understand the systems and take responsibility for their delivery."}</p><span className="page-index">04 / TEAM</span></div>
    {people.length ? <div className="team-grid">{people.map((person, index) => <article className="team-card" key={person.id}><div className="team-photo">{person.portraitUrl ? <Image src={person.portraitUrl} alt={person.name} fill sizes="(max-width: 760px) 100vw, 30vw" unoptimized={person.portraitUrl.startsWith("http")} /> : <div className="team-photo-empty"><span>{person.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span></div>}<span className="team-number">0{index + 1}</span></div><div className="team-details"><div><h2>{person.name}</h2><span>{locale === "ka" ? person.jobTitleKa || person.jobTitle : person.jobTitle}</span></div><div className="team-socials">{person.linkedinUrl && <a href={person.linkedinUrl} target="_blank" rel="noreferrer" aria-label={`${person.name} LinkedIn`}><Linkedin size={15} /></a>}{person.email && <a href={`mailto:${person.email}`} aria-label={`Email ${person.name}`}><Mail size={15} /></a>}</div>{(person.biography || person.biographyKa) && <p>{locale === "ka" ? person.biographyKa || person.biography : person.biography}</p>}</div></article>)}</div> : <div className="page-empty"><EmptyState title={locale === "ka" ? "გუნდის პროფილები ჯერ არ არის გამოქვეყნებული" : "Team profiles are not published yet"} detail={messages(locale).labels.noTeam} /></div>}
  </div>;
}
