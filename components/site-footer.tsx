import Link from "next/link";
import { ArrowUpRight, Instagram, Linkedin } from "lucide-react";
import { messages, type Locale } from "@/lib/i18n";
import { BrandLogo } from "@/components/brand-logo";

export function SiteFooter({ locale, contactEmail, linkedinUrl, instagramUrl, note }: { locale: Locale; contactEmail: string; linkedinUrl: string; instagramUrl: string; note: string }) {
  const t = messages(locale);
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-block">
          <Link className="brand" href={`/${locale}`} aria-label="NETPOINT home"><BrandLogo variant="footer" /></Link>
          <p>{note || t.footer.note}</p>
        </div>
        <div className="footer-links">
          <span className="eyebrow">Navigation</span>
          <div className="footer-link-grid">
            <Link href={`/${locale}/services`}>{t.nav.services}</Link><Link href={`/${locale}/projects`}>{t.nav.projects}</Link>
            <Link href={`/${locale}/partners`}>{t.nav.partners}</Link><Link href={`/${locale}/team`}>{t.nav.team}</Link>
            <Link href={`/${locale}/about`}>{t.nav.about}</Link><Link href={`/${locale}/contact`}>{t.nav.contact}</Link>
          </div>
        </div>
        <div className="footer-contact">
          <span className="eyebrow">Contact</span>
          {contactEmail ? <a href={`mailto:${contactEmail}`}>{contactEmail}<ArrowUpRight size={14} /></a> : <p>Contact details will be published here when configured.</p>}
          {(linkedinUrl || instagramUrl) && <div className="footer-socials" aria-label="Social media">
            {linkedinUrl && <a href={linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={15} /></a>}
            {instagramUrl && <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={15} /></a>}
          </div>}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} NETPOINT. {t.footer.rights}</span>
        <Link href={`/${locale}/privacy`}>{t.footer.privacy}</Link>
        <span>NETPOINT <span className="footer-dot">/</span> {locale.toUpperCase()}</span>
      </div>
    </footer>
  );
}
