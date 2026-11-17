import { AdminShell } from "@/components/admin-shell";
import { AdminFeedback } from "@/components/admin-feedback";
import { saveSiteSettings } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin-access";
import { db } from "@/lib/db";
import { R2ImageField } from "@/components/r2-image-field";
import { isR2Configured } from "@/lib/r2-storage";

export const dynamic = "force-dynamic";

function str(value: unknown) { return typeof value === "string" ? value : ""; }

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const session = await requireAdmin();
  const [{ error, saved }, settings] = await Promise.all([searchParams, db.siteSetting.findMany()]);
  const values = Object.fromEntries(settings.map((setting) => [setting.key, str(setting.value)]));
  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/settings">
    <div className="admin-page-heading"><div><span className="admin-kicker">CONFIGURATION / PUBLIC SITE</span><h1>Site settings</h1><p>Company contact details, homepage content, footer links and search appearance.</p></div></div>
    <AdminFeedback error={error} saved={saved} />
    <form action={saveSiteSettings} className="admin-panel admin-settings-form">
      <section><span className="admin-kicker">COMPANY DETAILS</span><div className="admin-form-grid">
        <label>Company name<input name="companyName" required maxLength={120} defaultValue={values.companyName || "NETPOINT"} /></label>
        <label>Contact email<input type="email" name="contactEmail" defaultValue={values.contactEmail} /></label>
        <label>Phone<input name="contactPhone" maxLength={80} defaultValue={values.contactPhone} /></label>
        <label>Address<input name="contactAddress" maxLength={400} defaultValue={values.contactAddress} /></label>
        <label>LinkedIn URL<input type="url" name="linkedinUrl" defaultValue={values.linkedinUrl} /></label>
        <label>Instagram URL<input type="url" name="instagramUrl" defaultValue={values.instagramUrl} /></label>
      </div></section>
      <section><span className="admin-kicker">HOMEPAGE HERO</span><div className="admin-form-grid">
        <label>Heading (English)<textarea name="heroHeading" rows={2} required defaultValue={values.heroHeading || "Engineering the infrastructure behind modern businesses."} /></label>
        <label>Heading (Georgian)<textarea name="heroHeadingKa" rows={2} defaultValue={values.heroHeadingKa} /></label>
        <label>Supporting text (English)<textarea name="heroText" rows={3} required defaultValue={values.heroText || "IT infrastructure and low-voltage engineering, from design to implementation."} /></label>
        <label>Supporting text (Georgian)<textarea name="heroTextKa" rows={3} defaultValue={values.heroTextKa} /></label>
        <R2ImageField label="Homepage hero image" name="heroImage" value={values.heroImage} configured={isR2Configured()} />
        <label>Contact CTA label<input name="contactCta" defaultValue={values.contactCta || "Get in touch"} /></label>
      </div></section>
      <section><span className="admin-kicker">FOOTER</span><div className="admin-form-grid">
        <label>Footer description (English)<textarea name="footerNote" rows={2} maxLength={500} defaultValue={values.footerNote} /></label>
        <label>Footer description (Georgian)<textarea name="footerNoteKa" rows={2} maxLength={500} defaultValue={values.footerNoteKa} /></label>
      </div></section>
      <section><span className="admin-kicker">SEARCH APPEARANCE</span><div className="admin-form-grid">
        <label>Default SEO title (English)<input name="seoTitle" maxLength={180} defaultValue={values.seoTitle || "Infrastructure engineering"} /></label>
        <label>Default SEO title (Georgian)<input name="seoTitleKa" maxLength={180} defaultValue={values.seoTitleKa} /></label>
        <label>Default SEO description (English)<textarea name="seoDescription" rows={3} maxLength={320} defaultValue={values.seoDescription || "IT infrastructure and low-voltage engineering, from design to implementation."} /></label>
        <label>Default SEO description (Georgian)<textarea name="seoDescriptionKa" rows={3} maxLength={320} defaultValue={values.seoDescriptionKa} /></label>
      </div></section>
      <div className="admin-form-actions"><button className="admin-save-button">Save settings</button></div>
    </form>
  </AdminShell>;
}
