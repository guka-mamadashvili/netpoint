import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/contact-form";
import { getSetting } from "@/lib/services";
import { isLocale, messages } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: messages(locale).pages.contact, alternates: { canonical: `/${locale}/contact` } } : {};
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [email, phone, address] = await Promise.all([
    getSetting<string>("contactEmail", ""), getSetting<string>("contactPhone", ""), getSetting<string>("contactAddress", ""),
  ]);
  return <div className="page-shell container contact-page">
    <div className="page-hero"><span className="eyebrow"><span className="eyebrow-line" />{messages(locale).labels.contact}</span><h1>{locale === "ka" ? "მოდით, თქვენს პროექტზე ვისაუბროთ." : "Let's talk about your project."}</h1><p>{messages(locale).contact.intro}</p><span className="page-index">06 / CONTACT</span></div>
    <div className="contact-layout"><div className="contact-aside"><span className="eyebrow">NETPOINT / CONTACT</span><h2>{locale === "ka" ? "მოთხოვნა გამოგვიგზავნეთ." : "Send an inquiry."}</h2><p>{locale === "ka" ? "მოგვაწოდეთ მოკლე ინფორმაცია თქვენი საჭიროების შესახებ და ჩვენი გუნდი დაგიკავშირდებათ." : "Share a little about what you need. Our team will follow up using the contact details you provide."}</p><div className="contact-details">{email ? <a href={`mailto:${email}`}><span><Mail size={16} /></span><div><small>EMAIL</small><strong>{email}</strong></div><ArrowUpRight size={14} /></a> : <div className="contact-detail-muted"><span><Mail size={16} /></span><div><small>EMAIL</small><strong>{locale === "ka" ? "ელფოსტა მალე განთავსდება" : "Email will be published here"}</strong></div></div>}{phone && <a href={`tel:${phone}`}><span><Phone size={16} /></span><div><small>PHONE</small><strong>{phone}</strong></div><ArrowUpRight size={14} /></a>}{address && <div className="contact-detail-muted"><span><MapPin size={16} /></span><div><small>{locale === "ka" ? "მისამართი" : "ADDRESS"}</small><strong>{address}</strong></div></div>}</div><div className="contact-aside-foot"><span className="mini-symbol" />{locale === "ka" ? "IT ინფრასტრუქტურა / საინჟინრო გადაწყვეტილებები" : "IT INFRASTRUCTURE / ENGINEERING SOLUTIONS"}</div></div><ContactForm locale={locale} /></div>
  </div>;
}
