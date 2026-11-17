import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Cable, Camera, HardDrive, LockKeyhole, Network, Ruler, Server, ShieldCheck, Wifi } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { localized, messages, type Locale } from "@/lib/i18n";
import type { ServiceContent } from "@/lib/services";

const icons: Record<string, LucideIcon> = {
  network: Network, server: Server, shield: ShieldCheck, circuit: Cable, cable: Cable,
  camera: Camera, lock: LockKeyhole, wifi: Wifi, ruler: Ruler, drive: HardDrive,
};

export function ServiceCard({ service, locale, index = 0 }: { service: ServiceContent; locale: Locale; index?: number }) {
  const Icon = icons[service.icon] || Network;
  const t = messages(locale);
  return (
    <article className={`service-card service-card-${(index % 4) + 1}`}>
      <Link href={`/${locale}/services/${service.slug}`} className="service-card-link">
        <div className="service-image-wrap">
          {service.heroImage ? <Image src={service.heroImage} alt={localized(service.imageAlt, service.imageAlt, locale)} fill sizes="(max-width: 760px) 100vw, 44vw" className="service-image" unoptimized={service.heroImage.startsWith("http")} /> : <div className="service-image-placeholder"><span>NETPOINT / SYSTEMS</span></div>}
          <span className="service-image-index">0{index + 1}</span>
        </div>
        <div className="service-card-copy">
          <div className="service-icon"><Icon size={19} strokeWidth={1.5} /></div>
          <span className="service-card-arrow"><ArrowUpRight size={16} /></span>
          <h3>{localized(service.title, service.titleKa, locale)}</h3>
          <p>{localized(service.excerpt, service.excerptKa, locale)}</p>
          <span className="text-link">{t.actions.explore}<ArrowUpRight size={14} /></span>
        </div>
      </Link>
    </article>
  );
}
