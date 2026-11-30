import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { AdminFeedback } from "@/components/admin-feedback";
import { AdminLocaleSwitcher } from "@/components/admin-locale-switcher";
import { ConfirmDeleteForm } from "@/components/confirm-delete-form";
import { PartnerCategoryAdminForm } from "@/components/partner-category-admin-form";
import { deletePartnerCategory } from "@/app/admin/actions";
import { requireStaff } from "@/lib/admin-access";
import { db } from "@/lib/db";
import { isLocale, messages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminPartnerCategoriesPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; deleted?: string; lang?: string }> }) {
  const session = await requireStaff();
  const params = await searchParams;
  const localeParam = params.lang || "";
  const locale = isLocale(localeParam) ? localeParam : "en";
  const t = messages(locale).admin;
  const categories = await db.partnerCategory.findMany({
    include: { _count: { select: { assignments: true } } },
    orderBy: [{ displayOrder: "asc" }, { nameEn: "asc" }],
  });

  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/partners">
    <div className="admin-page-heading">
      <div><span className="admin-kicker">{t.contentLabel} / {t.partners}</span><h1>{t.partnerCategories}</h1><p>{t.categoryIntro}</p></div>
      <div className="admin-partner-heading-actions">
        <AdminLocaleSwitcher pathname="/admin/partners/categories" locale={locale} label={t.language} />
        <Link className="admin-view-site" href={`/admin/partners?lang=${locale}`}>{t.partners}</Link>
      </div>
    </div>
    <AdminFeedback error={params.error} saved={params.saved} deleted={params.deleted} locale={locale} deletedLabel={messages(locale).admin.feedback.categoryDeleted} />
    <section className="admin-panel admin-editor-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">{t.partnerCategories}</span><h2><Plus size={17} /> {t.addCategory}</h2></div></div><PartnerCategoryAdminForm locale={locale} /></section>
    <div className="admin-section-label"><span>{t.manageCategories}</span><span>{categories.length.toString().padStart(2, "0")} {t.categoriesCount}</span></div>
    {categories.length ? <div className="admin-record-list">{categories.map((category) => <details className="admin-record" key={category.id}>
      <summary className="partner-category-record-summary">
        <span className="record-order">{category.displayOrder.toString().padStart(2, "0")}</span>
        <span className="record-main"><strong>{category.nameEn}</strong><small>{category.nameKa} · {category.nameRu}</small></span>
        <span className={`status-pill ${category.isActive ? "status-published" : "status-draft"}`}>{category.isActive ? t.active : t.inactive}</span>
        <span className="partner-category-count">{category._count.assignments} {locale === "ru" ? russianPartnerCount(category._count.assignments, t.assignedPartner, t.assignedPartners) : category._count.assignments === 1 ? t.assignedPartner : t.assignedPartners}</span>
        <span className="record-edit">{t.editCategory}</span>
      </summary>
      <div className="admin-record-body">
        <PartnerCategoryAdminForm category={category} locale={locale} />
        <ConfirmDeleteForm id={category.id} action={deletePartnerCategory} label={t.deleteCategory} confirmation={t.confirmDeleteCategory} locale={locale} />
      </div>
    </details>)}</div> : <div className="admin-empty"><p>{t.noCategories}</p></div>}
  </AdminShell>;
}

function russianPartnerCount(count: number, singular: string, plural: string) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) return singular;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return "партнёра";
  return plural;
}
