import Image from "next/image";

type LogoVariant = "public" | "footer" | "admin" | "login";

export function BrandLogo({ variant = "public" }: { variant?: LogoVariant }) {
  return <span className={`brand-logo-crop brand-logo-${variant}`} aria-hidden="true">
    <Image src="/images/netpoint-logo.webp" alt="" fill sizes="200px" />
  </span>;
}
