"use client";

import { useState, type FormEvent } from "react";
import { messages, type Locale } from "@/lib/i18n";

export function ContactForm({ locale }: { locale: Locale }) {
  const t = messages(locale);
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    setMessage("");
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to send your inquiry.");
      form.reset();
      setState("success");
      setMessage(locale === "ka" ? "გმადლობთ. თქვენი მოთხოვნა მიღებულია." : "Thank you. Your inquiry has been received.");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Please try again.");
    }
  }

  const fields = locale === "ka" ? {
    name: "სრული სახელი", company: "კომპანია", email: "სამუშაო ელფოსტა", phone: "ტელეფონი", service: "საინტერესო სერვისი", description: "პროექტის აღწერა", consent: "ვეთანხმები ჩემი მონაცემების დამუშავებას მოთხოვნაზე პასუხის გასაცემად.", required: "სავალდებულო ველი", choose: "აირჩიეთ სერვისი", namePh: "თქვენი სახელი", companyPh: "კომპანიის სახელი", descriptionPh: "მოკლედ აღწერეთ თქვენი პროექტი და საჭიროებები.",
  } : {
    name: "Full name", company: "Company name", email: "Business email", phone: "Phone number", service: "Service of interest", description: "Project description", consent: "I agree to the processing of my details so NETPOINT can respond to this inquiry.", required: "Required", choose: "Select a service", namePh: "Your name", companyPh: "Company name", descriptionPh: "Briefly describe your project and requirements.",
  };

  return (
    <form className="contact-form" onSubmit={submit}>
      <input type="hidden" name="locale" value={locale} />
      <div className="form-grid">
        <label>{fields.name}<span className="required">*</span><input name="fullName" autoComplete="name" required maxLength={120} placeholder={fields.namePh} /></label>
        <label>{fields.company}<input name="companyName" autoComplete="organization" maxLength={160} placeholder={fields.companyPh} /></label>
        <label>{fields.email}<span className="required">*</span><input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="name@company.com" /></label>
        <label>{fields.phone}<input name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder={locale === "ka" ? "ტელეფონის ნომერი" : "Phone number"} /></label>
        <label className="form-wide">{fields.service}<select name="serviceInterest" defaultValue=""><option value="">{fields.choose}</option>{["IT Infrastructure", "Enterprise Networking", "Cybersecurity", "Low-Voltage Engineering", "Structured Cabling", "Data Center Solutions", "CCTV & Physical Security", "Access Control Systems", "Wireless Infrastructure", "IT Consulting & Engineering Design", "Other"].map((service) => <option key={service}>{service}</option>)}</select></label>
        <label className="form-wide">{fields.description}<span className="required">*</span><textarea name="description" required minLength={20} maxLength={5000} rows={5} placeholder={fields.descriptionPh} /></label>
      </div>
      <label className="consent"><input name="privacyConsent" type="checkbox" value="true" required /><span>{fields.consent} <a href={`/${locale}/privacy`}>{t.footer.privacy}</a></span></label>
      <div className="honeypot" aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="form-submit-row">
        <button className="button button-primary" type="submit" disabled={state === "sending"}>{state === "sending" ? t.actions.sending : t.actions.send}<span aria-hidden="true">↗</span></button>
        <p className={`form-status ${state}`} role="status" aria-live="polite">{message}</p>
      </div>
    </form>
  );
}
