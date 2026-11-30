"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { messages, type Locale } from "@/lib/i18n";
import { BrandLogo } from "@/components/brand-logo";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = messages(locale);
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);
  const links = [
    ["home", `/${locale}`], ["services", `/${locale}/services`], ["projects", `/${locale}/projects`],
    ["partners", `/${locale}/partners`], ["about", `/${locale}/about`],
  ] as const;
  const otherLocale = { en: "ka", ka: "ru", ru: "en" }[locale];
  const switchPath = pathname.replace(/^\/(en|ka|ru)(?=\/|$)/, `/${otherLocale}`);

  return (
    <header className="site-header">
      <div className="header-inner container">
        <Link className="brand" href={`/${locale}`} aria-label="NETPOINT home" onClick={() => setOpen(false)}>
          <BrandLogo />
        </Link>
        <nav className={`main-nav ${open ? "is-open" : ""}`} aria-label="Main navigation">
          {links.map(([key, href]) => <Link key={key} href={href} onClick={() => setOpen(false)}>{t.nav[key]}</Link>)}
          <Link className="mobile-nav-contact" href={`/${locale}/contact`} onClick={() => setOpen(false)}>{t.nav.contact}</Link>
        </nav>
        <div className="header-actions">
          <Link className="language-toggle" href={switchPath} hrefLang={otherLocale} aria-label={locale === "en" ? "ქართული ვერსია" : locale === "ka" ? "Русская версия" : "English version"}>{otherLocale.toUpperCase()}</Link>
          <Link className="header-contact" href={`/${locale}/contact`}>{t.nav.contact}<ArrowUpRight size={14} /></Link>
          <button className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  );
}
