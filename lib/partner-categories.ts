import type { Locale } from "@/lib/i18n";

export function partnerCategoryLabel(category: { nameEn: string; nameKa: string; nameRu: string }, locale: Locale) {
  if (locale === "ka") return category.nameKa || category.nameEn;
  if (locale === "ru") return category.nameRu || category.nameEn;
  return category.nameEn;
}
