import { PrismaClient } from "@prisma/client";
import { serviceSeed } from "../lib/services";
import { defaultPartnerCategories } from "./partner-category-seed";

const db = new PrismaClient();

async function main() {
  for (const [displayOrder, category] of defaultPartnerCategories.entries()) {
    await db.partnerCategory.upsert({
      where: { slug: category.slug },
      create: { ...category, displayOrder },
      update: {},
    });
  }

  for (const service of serviceSeed) {
    await db.service.upsert({
      where: { slug: service.slug },
      create: {
        title: service.title,
        titleKa: service.titleKa,
        slug: service.slug,
        excerpt: service.excerpt,
        excerptKa: service.excerptKa,
        body: service.body,
        bodyKa: service.bodyKa,
        icon: service.icon,
        heroImage: service.heroImage,
        imageAlt: service.imageAlt || null,
        featured: service.featured,
        status: "PUBLISHED",
        displayOrder: service.displayOrder,
        publishedAt: new Date(),
      },
      update: {},
    });
  }

  const categories = [
    ["Enterprise networking", "კორპორაციული ქსელები", "enterprise-networking"],
    ["Security systems", "უსაფრთხოების სისტემები", "security-systems"],
    ["Data center infrastructure", "მონაცემთა ცენტრის ინფრასტრუქტურა", "data-center-infrastructure"],
    ["Low-voltage engineering", "დაბალდენიანი სისტემები", "low-voltage-engineering"],
    ["Structured cabling", "სტრუქტურირებული საკაბელო სისტემები", "structured-cabling"],
  ] as const;
  for (const [name, nameKa, slug] of categories) {
    await db.projectCategory.upsert({ where: { slug }, create: { name, nameKa, slug }, update: {} });
  }

  const settings = [
    ["companyName", "NETPOINT"],
    ["heroHeading", "Engineering the infrastructure behind modern businesses."],
    ["heroHeadingKa", "ინფრასტრუქტურა, რომელიც თანამედროვე ბიზნესს ამუშავებს."],
    ["heroText", "IT infrastructure and low-voltage engineering, from design to implementation."],
    ["heroTextKa", "IT ინფრასტრუქტურა და დაბალდენიანი სისტემების ინჟინერია — პროექტირებიდან დანერგვამდე."],
  ] as const;
  for (const [key, value] of settings) {
    await db.siteSetting.upsert({ where: { key }, create: { key, value }, update: {} });
  }

  console.info("Seeded default partner categories, brief-defined services, and site defaults. No project, partner, or staff records were fabricated.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => db.$disconnect());
