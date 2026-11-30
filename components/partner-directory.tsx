"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { partnerCategoryLabel } from "@/lib/partner-categories";
import type { Locale } from "@/lib/i18n";

type Category = { id: string; slug: string; nameEn: string; nameKa: string; nameRu: string };
type Partner = {
  id: string;
  name: string;
  description: string | null;
  descriptionKa: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  category: string | null;
  categoryAssignments: { category: Category }[];
};

export function PartnerDirectory({
  partners,
  categories,
  locale,
  labels,
  emptyDetail,
}: {
  partners: Partner[];
  categories: Category[];
  locale: Locale;
  labels: { allPartners: string; filters: string; noPartnersFound: string };
  emptyDetail: string;
}) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const uniquePartners = useMemo(() => [...new Map(partners.map((partner) => [partner.id, partner])).values()], [partners]);
  const visiblePartners = useMemo(() => selectedCategoryId
    ? uniquePartners.filter((partner) => partner.categoryAssignments.some(({ category }) => category.id === selectedCategoryId))
    : uniquePartners, [selectedCategoryId, uniquePartners]);

  return <>
    <nav className="partner-filters" aria-label={labels.filters}>
      <button type="button" className={`partner-filter${selectedCategoryId === null ? " active" : ""}`} aria-pressed={selectedCategoryId === null} onClick={() => setSelectedCategoryId(null)}>{labels.allPartners}</button>
      {categories.map((category) => <button
        type="button"
        className={`partner-filter${selectedCategoryId === category.id ? " active" : ""}`}
        aria-pressed={selectedCategoryId === category.id}
        key={category.id}
        onClick={() => setSelectedCategoryId(category.id)}
      >{partnerCategoryLabel(category, locale)}</button>)}
    </nav>

    {visiblePartners.length ? <div className="partner-directory">
      {visiblePartners.map((partner) => {
        const description = locale === "ka" ? partner.descriptionKa || partner.description : partner.description;
        const assignedCategories = partner.categoryAssignments.map(({ category }) => category);
        return <article className="service-card partner-card" key={partner.id}>
          <div className="service-image-wrap partner-card-logo">
            {partner.logoUrl ? <Image src={partner.logoUrl} alt={`${partner.name} logo`} fill sizes="(max-width: 760px) 40vw, (max-width: 1100px) 45vw, 30vw" className="partner-card-logo-image" unoptimized={partner.logoUrl.startsWith("http")} /> : <span className="partner-card-logo-fallback">{partner.name}</span>}
          </div>
          <div className="service-card-copy partner-card-copy">
            {assignedCategories.length ? <div className="partner-category-list">{assignedCategories.map((category) => <span className="partner-category" key={category.id}>{partnerCategoryLabel(category, locale)}</span>)}</div> : partner.category && <span className="partner-category">{partner.category}</span>}
            <h3>{partner.name}</h3>
            {description && <p>{description}</p>}
            {partner.websiteUrl && <a className="text-link" href={partner.websiteUrl} target="_blank" rel="noreferrer" aria-label={`${partner.name} website`}><span>{messagesForExplore(locale)}</span><ArrowUpRight size={14} /></a>}
          </div>
        </article>;
      })}
    </div> : <div className="page-empty"><EmptyState title={labels.noPartnersFound} detail={emptyDetail} /></div>}
  </>;
}

function messagesForExplore(locale: Locale) {
  if (locale === "ka") return "პარტნიორის ნახვა";
  if (locale === "ru") return "Сайт партнёра";
  return "Explore partner";
}
