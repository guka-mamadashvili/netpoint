import Link from "next/link";
import type { Locale } from "@/lib/i18n";

const locales: { value: Locale; label: string }[] = [
  { value: "en", label: "English" },
  { value: "ka", label: "ქართული" },
  { value: "ru", label: "Русский" },
];

export function AdminLocaleSwitcher({ pathname, locale, query = "", label = "Admin language" }: { pathname: string; locale: Locale; query?: string; label?: string }) {
  const suffix = query ? `&${query}` : "";
  return <nav className="admin-locale-switcher" aria-label={label}>
    {locales.map(({ value, label }) => <Link key={value} href={`${pathname}?lang=${value}${suffix}`} aria-current={locale === value ? "page" : undefined} className={locale === value ? "active" : ""}>{label}</Link>)}
  </nav>;
}
