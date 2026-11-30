import type { MetadataRoute } from "next";
import { getServices, getProjects } from "@/lib/services";
import { locales } from "@/lib/i18n";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const fixed = ["", "/services", "/projects", "/partners", "/about", "/contact", "/privacy"];
  const paths = fixed.flatMap((path) => locales.map((locale) => ({ url: `${base}/${locale}${path}`, alternates: { languages: { en: `${base}/en${path}`, ka: `${base}/ka${path}`, ru: `${base}/ru${path}` } } })));
  const [services, projects] = await Promise.all([getServices(), getProjects()]);
  const dynamic = [
    ...services.flatMap((service) => locales.map((locale) => ({ url: `${base}/${locale}/services/${service.slug}` }))),
    ...projects.flatMap((project) => locales.map((locale) => ({ url: `${base}/${locale}/projects/${project.slug}` }))),
  ];
  return [...paths, ...dynamic];
}
