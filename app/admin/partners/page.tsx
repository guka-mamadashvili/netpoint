import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { AdminFeedback } from "@/components/admin-feedback";
import { AdminLocaleSwitcher } from "@/components/admin-locale-switcher";
import { DeleteForm, PartnerForm } from "@/components/admin-forms";
import { deletePartner } from "@/app/admin/actions";
import { requireStaff } from "@/lib/admin-access";
import { db } from "@/lib/db";
import { isLocale, messages } from "@/lib/i18n";
import { partnerCategoryLabel } from "@/lib/partner-categories";

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; deleted?: string; categoryId?: string; lang?: string }> }) {
  const session = await requireStaff();
  const params = await searchParams;
  const localeParam = params.lang || "";
  const locale = isLocale(localeParam) ? localeParam : "en";
  const t = messages(locale).admin;
  const categoryId = params.categoryId || "";
  const partnerWhere = categoryId === "uncategorized"
    ? { categoryAssignments: { none: {} } }
    : categoryId
      ? { categoryAssignments: { some: { categoryId } } }
      : {};
  const [partners, categories] = await Promise.all([
    db.partner.findMany({
      where: partnerWhere,
      include: { categoryAssignments: { include: { category: true } } },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
    db.partnerCategory.findMany({ orderBy: [{ displayOrder: "asc" }, { nameEn: "asc" }] }),
  ]);

  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/partners">
    <div className="admin-page-heading">
      <div><span className="admin-kicker">CONTENT / PARTNERS</span><h1>{t.partners}</h1><p>Publish verified vendor relationships and approved logos.</p></div>
      <div className="admin-partner-heading-actions">
        <AdminLocaleSwitcher pathname="/admin/partners" locale={locale} query={categoryId ? `categoryId=${encodeURIComponent(categoryId)}` : ""} label={t.language} />
        <Link className="admin-view-site" href={`/admin/partners/categories?lang=${locale}`}>{t.manageCategories}</Link>
        <a className="admin-view-site" href={`/${locale}/partners`} target="_blank" rel="noreferrer">{t.publicPage} <span>↗</span></a>
      </div>
    </div>
    <AdminFeedback error={params.error} saved={params.saved} deleted={params.deleted} locale={locale} />
    <section className="admin-panel admin-editor-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">NEW RECORD</span><h2><Plus size={17} /> {t.addPartner}</h2></div></div><PartnerForm categories={categories} locale={locale} /></section>
    <div className="admin-partner-toolbar">
      <div className="admin-section-label"><span>{t.records}</span><span>{t.recordCount.replace("{count}", partners.length.toString().padStart(2, "0"))}</span></div>
      <form method="get" className="admin-category-filter">
        <input type="hidden" name="lang" value={locale} />
        <label>{t.filterCategories}<select name="categoryId" defaultValue={categoryId}>
          <option value="">{t.allPartners}</option>
          <option value="uncategorized">{t.uncategorized}</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{partnerCategoryLabel(category, locale)}{!category.isActive ? ` · ${t.inactive}` : ""}</option>)}
        </select></label>
        <button className="admin-subtle-button" type="submit">{t.filterButton}</button>
      </form>
    </div>
    {partners.length ? <div className="admin-record-list">{partners.map((partner) => {
      const assignments = partner.categoryAssignments.map(({ category }) => category);
      const summary = assignments.length ? assignments.map((category) => partnerCategoryLabel(category, locale)).join(" · ") : partner.category || t.uncategorized;
      return <details className="admin-record" key={partner.id}>
        <summary><span className="record-order">{partner.displayOrder.toString().padStart(2, "0")}</span><span className="record-main"><strong>{partner.name}</strong><small>{summary}</small></span><span className={`status-pill status-${partner.status.toLowerCase()}`}>{partner.status}</span><span className="record-edit">Edit ↓</span></summary>
        <div className="admin-record-body">
          <PartnerForm partner={partner} categories={categories} selectedCategoryIds={partner.categoryAssignments.map(({ categoryId }) => categoryId)} locale={locale} />
          <DeleteForm id={partner.id} action={deletePartner} label="Delete partner" locale={locale} />
        </div>
      </details>;
    })}</div> : <div className="admin-empty"><p>{t.noPartnerMatches}</p><span>{t.existingUnchanged}</span></div>}
  </AdminShell>;
}
