import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, messages } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: messages(locale).pages.privacy, alternates: { canonical: `/${locale}/privacy` } } : {};
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ge = locale === "ka";
  return <div className="page-shell container privacy-page"><div className="page-hero"><span className="eyebrow"><span className="eyebrow-line" />NETPOINT / PRIVACY</span><h1>{messages(locale).pages.privacy}</h1><p>{ge ? "ინფორმაცია იმის შესახებ, თუ როგორ მუშავდება საკონტაქტო ფორმით მოწოდებული მონაცემები." : "How information submitted through the contact form is handled."}</p><span className="page-index">07 / PRIVACY</span></div><article className="privacy-copy"><section><h2>{ge ? "ინფორმაცია, რომელსაც აგროვებთ" : "Information submitted"}</h2><p>{ge ? "საკონტაქტო ფორმის გაგზავნისას NETPOINT იღებს თქვენს სახელს, სამუშაო ელფოსტას და იმ ინფორმაციას, რომლის გაზიარებაც თავად გადაწყვიტეთ, მათ შორის კომპანიის სახელს, ტელეფონის ნომერსა და პროექტის აღწერას." : "When you submit the contact form, NETPOINT receives your name, business email and the details you choose to provide, including company name, phone number and project description."}</p></section><section><h2>{ge ? "გამოყენების მიზანი" : "How it is used"}</h2><p>{ge ? "მონაცემები გამოიყენება მხოლოდ თქვენს მოთხოვნაზე პასუხის გასაცემად და მასთან დაკავშირებული კომუნიკაციისთვის. მოთხოვნები ინახება შეზღუდულ, ადმინისტრატორისთვის ხელმისაწვდომ სისტემაში." : "The information is used to respond to your inquiry and manage related communication. Submissions are stored in a restricted system available to authorized administrators."}</p></section><section><h2>{ge ? "კონფიდენციალურობა და შენახვა" : "Privacy and retention"}</h2><p>{ge ? "საკონტაქტო მოთხოვნები საჯაროდ არ ქვეყნდება. თუ გსურთ მონაცემებზე წვდომა, მათი განახლება ან წაშლა, გამოიყენეთ საკონტაქტო ფორმა და მიუთითეთ თქვენი მოთხოვნა." : "Contact inquiries are not published publicly. To request access, correction or deletion of information you submitted, contact NETPOINT through the inquiry form and include your request."}</p></section><p className="privacy-note">{ge ? "ეს გვერდი აღწერს ამ საიტზე ამჟამად გამოყენებულ საკონტაქტო ფორმას. საბოლოო სამართლებრივი ტექსტი პასუხისმგებელმა პირმა უნდა დაამტკიცოს." : "This page describes the contact form currently used on this site. Final legal wording should be reviewed and approved by the responsible company representative."}</p></article></div>;
}
