import type { PartnerCategory } from "@prisma/client";
import { savePartnerCategory } from "@/app/admin/actions";
import { messages, type Locale } from "@/lib/i18n";

export function PartnerCategoryAdminForm({ category, locale }: { category?: PartnerCategory | null; locale: Locale }) {
  const t = messages(locale).admin;
  return <form action={savePartnerCategory} className="admin-form">
    <input type="hidden" name="id" value={category?.id || ""} />
    <input type="hidden" name="lang" value={locale} />
    <div className="admin-form-grid">
      <label>{t.categoryNameEn}<span className="required">*</span><input name="nameEn" defaultValue={category?.nameEn || ""} required maxLength={180} /></label>
      <label>{t.categoryNameKa}<span className="required">*</span><input name="nameKa" defaultValue={category?.nameKa || ""} required maxLength={180} /></label>
      <label>{t.categoryNameRu}<span className="required">*</span><input name="nameRu" defaultValue={category?.nameRu || ""} required maxLength={180} /></label>
      <label>{t.slug}<input name="slug" defaultValue={category?.slug || ""} maxLength={180} /><small>{t.slugHelp}</small></label>
      <label>{t.displayOrder}<input name="displayOrder" type="number" defaultValue={category?.displayOrder ?? 0} min={0} max={9999} required /></label>
      <label className="admin-checkbox"><input type="checkbox" name="isActive" defaultChecked={category?.isActive ?? true} /> {t.active}</label>
    </div>
    <div className="admin-form-actions"><button className="admin-save-button">{category ? t.saveCategory : t.createCategory}</button></div>
  </form>;
}
