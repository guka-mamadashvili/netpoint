"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, requireStaff } from "@/lib/admin-access";

const slugRule = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugSchema = z.string().trim().min(2).max(180).regex(slugRule);
const contentStatus = z.enum(["DRAFT", "PUBLISHED"]);

function value(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function checked(form: FormData, key: string) {
  return form.get(key) === "on" || form.get(key) === "true";
}

function slugify(text: string) {
  return text.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `record-${randomUUID().slice(0, 8)}`;
}

function adminLocale(form: FormData): "en" | "ka" | "ru" {
  const locale = value(form, "lang");
  return locale === "ka" || locale === "ru" ? locale : "en";
}

function adminRedirect(path: string, locale: "en" | "ka" | "ru", result: string): never {
  redirect(`${path}?lang=${locale}&${result}`);
}

function isUniqueConstraintError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "P2002";
}

function revalidateContent() {
  for (const path of ["/en", "/ka", "/ru", "/en/services", "/ka/services", "/ru/services", "/en/projects", "/ka/projects", "/ru/projects", "/en/partners", "/ka/partners", "/ru/partners", "/sitemap.xml"]) revalidatePath(path);
}

async function audit(actorId: string, action: string, entity: string, entityId?: string, metadata?: Record<string, string | boolean | number>) {
  await db.auditLog.create({ data: { actorId, action, entity, entityId, metadata } });
}

export async function saveService(form: FormData) {
  const session = await requireStaff();
  const id = value(form, "id") || undefined;
  const parsed = z.object({ title: z.string().trim().min(2).max(180), titleKa: z.string().trim().max(180), slug: slugSchema, excerpt: z.string().trim().min(8).max(400), excerptKa: z.string().trim().max(400), body: z.string().trim().min(20).max(12000), bodyKa: z.string().trim().max(12000), icon: z.string().trim().max(50), heroImage: z.string().trim().max(1000), imageAlt: z.string().trim().max(300), status: contentStatus, displayOrder: z.coerce.number().int().min(0).max(9999), capabilities: z.string().max(4000) }).safeParse({
    title: value(form, "title"), titleKa: value(form, "titleKa"), slug: value(form, "slug"), excerpt: value(form, "excerpt"), excerptKa: value(form, "excerptKa"), body: value(form, "body"), bodyKa: value(form, "bodyKa"), icon: value(form, "icon") || "network", heroImage: value(form, "heroImage"), imageAlt: value(form, "imageAlt"), status: value(form, "status"), displayOrder: value(form, "displayOrder") || "0", capabilities: value(form, "capabilities"),
  });
  if (!parsed.success) redirect("/admin/services?error=invalid");
  const data = parsed.data;
  const capabilities = data.capabilities.split(/\r?\n/).map((item) => item.trim()).filter(Boolean).slice(0, 30);
  let savedId = id;
  try {
    await db.$transaction(async (tx) => {
      const saved = id
        ? await tx.service.update({ where: { id }, data: { title: data.title, titleKa: data.titleKa || null, slug: data.slug, excerpt: data.excerpt, excerptKa: data.excerptKa || null, body: data.body, bodyKa: data.bodyKa || null, icon: data.icon, heroImage: data.heroImage || null, imageAlt: data.imageAlt || null, featured: checked(form, "featured"), status: data.status, displayOrder: data.displayOrder, publishedAt: data.status === "PUBLISHED" ? new Date() : null } })
        : await tx.service.create({ data: { title: data.title, titleKa: data.titleKa || null, slug: data.slug, excerpt: data.excerpt, excerptKa: data.excerptKa || null, body: data.body, bodyKa: data.bodyKa || null, icon: data.icon, heroImage: data.heroImage || null, imageAlt: data.imageAlt || null, featured: checked(form, "featured"), status: data.status, displayOrder: data.displayOrder, publishedAt: data.status === "PUBLISHED" ? new Date() : null } });
      savedId = saved.id;
      await tx.serviceCapability.deleteMany({ where: { serviceId: saved.id } });
      if (capabilities.length) await tx.serviceCapability.createMany({ data: capabilities.map((title, index) => ({ title, sortOrder: index, serviceId: saved.id! })) });
      await tx.auditLog.create({ data: { actorId: session.user.id, action: id ? "update" : "create", entity: "service", entityId: saved.id, metadata: { title: saved.title, status: saved.status } } });
    });
  } catch {
    redirect("/admin/services?error=save");
  }
  revalidateContent();
  if (savedId) revalidatePath(`/en/services/${data.slug}`);
  redirect("/admin/services?saved=1");
}

export async function deleteService(form: FormData) {
  const session = await requireStaff();
  const id = value(form, "id");
  if (!id) redirect("/admin/services?error=missing");
  try {
    const existing = await db.service.findUnique({ where: { id }, select: { title: true } });
    await db.service.delete({ where: { id } });
    await audit(session.user.id, "delete", "service", id, { title: existing?.title || "" });
  } catch { redirect("/admin/services?error=delete"); }
  revalidateContent();
  redirect("/admin/services?deleted=1");
}

export async function saveProject(form: FormData) {
  const session = await requireStaff();
  const id = value(form, "id") || undefined;
  const serviceIds = [...new Set(form.getAll("serviceIds").map((item) => String(item)))];
  const parsed = z.object({ title: z.string().trim().min(2).max(180), titleKa: z.string().trim().max(180), titleRu: z.string().trim().max(180), slug: slugSchema, summary: z.string().trim().min(10).max(1200), summaryKa: z.string().trim().max(1200), summaryRu: z.string().trim().max(1200), challenge: z.string().trim().max(5000), challengeKa: z.string().trim().max(5000), challengeRu: z.string().trim().max(5000), solution: z.string().trim().max(5000), solutionKa: z.string().trim().max(5000), solutionRu: z.string().trim().max(5000), scope: z.string().trim().max(5000), scopeKa: z.string().trim().max(5000), scopeRu: z.string().trim().max(5000), results: z.string().trim().max(5000), resultsKa: z.string().trim().max(5000), resultsRu: z.string().trim().max(5000), categoryId: z.string().min(1), clientName: z.string().trim().max(240), location: z.string().trim().max(240), completedAt: z.string(), coverImage: z.string().trim().max(1000), coverImageAlt: z.string().trim().max(300), coverImageAltKa: z.string().trim().max(300), coverImageAltRu: z.string().trim().max(300), galleryImages: z.string().max(12000), technologies: z.string().max(1200), serviceIds: z.array(z.string().min(1)).max(30), status: contentStatus, displayOrder: z.coerce.number().int().min(0).max(9999) }).safeParse({
    title: value(form, "title"), titleKa: value(form, "titleKa"), titleRu: value(form, "titleRu"), slug: value(form, "slug"), summary: value(form, "summary"), summaryKa: value(form, "summaryKa"), summaryRu: value(form, "summaryRu"), challenge: value(form, "challenge"), challengeKa: value(form, "challengeKa"), challengeRu: value(form, "challengeRu"), solution: value(form, "solution"), solutionKa: value(form, "solutionKa"), solutionRu: value(form, "solutionRu"), scope: value(form, "scope"), scopeKa: value(form, "scopeKa"), scopeRu: value(form, "scopeRu"), results: value(form, "results"), resultsKa: value(form, "resultsKa"), resultsRu: value(form, "resultsRu"), categoryId: value(form, "categoryId"), clientName: value(form, "clientName"), location: value(form, "location"), completedAt: value(form, "completedAt"), coverImage: value(form, "coverImage"), coverImageAlt: value(form, "coverImageAlt"), coverImageAltKa: value(form, "coverImageAltKa"), coverImageAltRu: value(form, "coverImageAltRu"), galleryImages: value(form, "galleryImages"), technologies: value(form, "technologies"), serviceIds, status: value(form, "status"), displayOrder: value(form, "displayOrder") || "0",
  });
  if (!parsed.success) redirect("/admin/projects?error=invalid");
  const data = parsed.data;
  const completedAt = data.completedAt ? new Date(`${data.completedAt}T00:00:00.000Z`) : null;
  if (completedAt && Number.isNaN(completedAt.getTime())) redirect("/admin/projects?error=date");
  const gallery = data.galleryImages.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [urlPart, ...altParts] = line.split("|");
    return { url: urlPart.trim(), alt: altParts.join("|").trim() };
  });
  const validImageUrl = (url: string) => url.startsWith("/images/") || (() => { try { return new URL(url).protocol === "https:"; } catch { return false; } })();
  if (gallery.length > 40 || gallery.some((item) => !item.alt || item.alt.length > 300 || !validImageUrl(item.url))) redirect("/admin/projects?error=gallery");
  if (data.coverImage && !validImageUrl(data.coverImage)) redirect("/admin/projects?error=image");
  const technologyList = data.technologies.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 40);
  try {
    await db.$transaction(async (tx) => {
      const common = { title: data.title, titleKa: data.titleKa || null, titleRu: data.titleRu || null, slug: data.slug, summary: data.summary, summaryKa: data.summaryKa || null, summaryRu: data.summaryRu || null, challenge: data.challenge || null, challengeKa: data.challengeKa || null, challengeRu: data.challengeRu || null, solution: data.solution || null, solutionKa: data.solutionKa || null, solutionRu: data.solutionRu || null, scope: data.scope || null, scopeKa: data.scopeKa || null, scopeRu: data.scopeRu || null, results: data.results || null, resultsKa: data.resultsKa || null, resultsRu: data.resultsRu || null, categoryId: data.categoryId, clientName: data.clientName || null, location: data.location || null, completedAt, coverImage: data.coverImage || null, coverImageAlt: data.coverImageAlt || null, coverImageAltKa: data.coverImageAltKa || null, coverImageAltRu: data.coverImageAltRu || null, technologies: technologyList, featured: checked(form, "featured"), status: data.status, displayOrder: data.displayOrder, publishedAt: data.status === "PUBLISHED" ? new Date() : null };
      const saved = id
        ? await tx.project.update({ where: { id }, data: { ...common, services: { set: serviceIds.map((serviceId) => ({ id: serviceId })) } } })
        : await tx.project.create({ data: { ...common, services: { connect: serviceIds.map((serviceId) => ({ id: serviceId })) } } });
      await tx.projectImage.deleteMany({ where: { projectId: saved.id } });
      if (gallery.length) await tx.projectImage.createMany({ data: gallery.map((item, sortOrder) => ({ ...item, projectId: saved.id, sortOrder })) });
      await tx.auditLog.create({ data: { actorId: session.user.id, action: id ? "update" : "create", entity: "project", entityId: saved.id, metadata: { title: saved.title, status: saved.status } } });
    });
  } catch { redirect("/admin/projects?error=save"); }
  revalidateContent();
  redirect("/admin/projects?saved=1");
}

export async function deleteProject(form: FormData) {
  const session = await requireStaff();
  const id = value(form, "id");
  if (!id) redirect("/admin/projects?error=missing");
  try {
    const existing = await db.project.findUnique({ where: { id }, select: { title: true } });
    await db.project.delete({ where: { id } });
    await audit(session.user.id, "delete", "project", id, { title: existing?.title || "" });
  } catch { redirect("/admin/projects?error=delete"); }
  revalidateContent();
  redirect("/admin/projects?deleted=1");
}

export async function savePartner(form: FormData) {
  const session = await requireStaff();
  const locale = adminLocale(form);
  const id = value(form, "id") || undefined;
  const categoryIds = [...new Set(form.getAll("categoryIds").map((item) => String(item).trim()).filter(Boolean))];
  const parsed = z.object({ name: z.string().trim().min(2).max(240), slug: z.string().trim().max(180), description: z.string().trim().max(3000), descriptionKa: z.string().trim().max(3000), websiteUrl: z.union([z.url(), z.literal("")]), logoUrl: z.string().trim().max(1000), category: z.string().trim().max(160), displayOrder: z.coerce.number().int().min(0).max(9999), status: contentStatus, categoryIds: z.array(z.string().min(1)).max(50) }).safeParse({ name: value(form, "name"), slug: value(form, "slug"), description: value(form, "description"), descriptionKa: value(form, "descriptionKa"), websiteUrl: value(form, "websiteUrl"), logoUrl: value(form, "logoUrl"), category: value(form, "category"), displayOrder: value(form, "displayOrder") || "0", status: value(form, "status"), categoryIds });
  if (!parsed.success) adminRedirect("/admin/partners", locale, "error=invalid");
  const data = parsed.data;
  let categoryCount = 0;
  try { if (categoryIds.length) categoryCount = await db.partnerCategory.count({ where: { id: { in: categoryIds } } }); }
  catch { adminRedirect("/admin/partners", locale, "error=save"); }
  if (categoryCount !== categoryIds.length) adminRedirect("/admin/partners", locale, "error=invalid");

  try {
    await db.$transaction(async (tx) => {
      const slug = data.slug || `${slugify(data.name)}-${randomUUID().slice(0, 6)}`;
      const partnerData = { name: data.name, slug, description: data.description || null, descriptionKa: data.descriptionKa || null, websiteUrl: data.websiteUrl || null, logoUrl: data.logoUrl || null, category: data.category || null, displayOrder: data.displayOrder, status: data.status };
      const saved = id ? await tx.partner.update({ where: { id }, data: partnerData }) : await tx.partner.create({ data: partnerData });
      await tx.partnerCategoryAssignment.deleteMany({ where: { partnerId: saved.id } });
      if (categoryIds.length) await tx.partnerCategoryAssignment.createMany({ data: categoryIds.map((categoryId) => ({ partnerId: saved.id, categoryId })) });
      await tx.auditLog.create({ data: { actorId: session.user.id, action: id ? "update" : "create", entity: "partner", entityId: saved.id, metadata: { name: saved.name, status: saved.status, categoryCount: categoryIds.length } } });
    });
  } catch { adminRedirect("/admin/partners", locale, "error=save"); }
  revalidateContent();
  revalidatePath("/admin/partners");
  adminRedirect("/admin/partners", locale, "saved=1");
}

export async function savePartnerCategory(form: FormData) {
  const session = await requireStaff();
  const locale = adminLocale(form);
  const id = value(form, "id") || undefined;
  const parsed = z.object({
    nameEn: z.string().trim().min(2).max(180),
    nameKa: z.string().trim().min(2).max(180),
    nameRu: z.string().trim().min(2).max(180),
    slug: z.string().trim().max(180).refine((slug) => slug === "" || slugRule.test(slug)),
    displayOrder: z.coerce.number().int().min(0).max(9999),
  }).safeParse({
    nameEn: value(form, "nameEn"), nameKa: value(form, "nameKa"), nameRu: value(form, "nameRu"),
    slug: value(form, "slug"), displayOrder: value(form, "displayOrder") || "0",
  });
  if (!parsed.success) adminRedirect("/admin/partners/categories", locale, "error=invalid");
  const data = parsed.data;
  const automaticSlug = !data.slug;
  const slugBase = data.slug || slugify(data.nameEn);
  let slug = slugBase;
  let suffix = 2;
  let duplicateSlug = false;
  try {
    while (await db.partnerCategory.findFirst({ where: { slug, ...(id ? { id: { not: id } } : {}) }, select: { id: true } })) {
      if (!automaticSlug) { duplicateSlug = true; break; }
      slug = `${slugBase}-${suffix++}`;
    }
  } catch { adminRedirect("/admin/partners/categories", locale, "error=save"); }
  if (duplicateSlug) adminRedirect("/admin/partners/categories", locale, "error=duplicateSlug");

  try {
    await db.$transaction(async (tx) => {
      const categoryData = { ...data, slug, isActive: checked(form, "isActive") };
      const saved = id ? await tx.partnerCategory.update({ where: { id }, data: categoryData }) : await tx.partnerCategory.create({ data: categoryData });
      await tx.auditLog.create({ data: { actorId: session.user.id, action: id ? "update" : "create", entity: "partner_category", entityId: saved.id, metadata: { slug: saved.slug, isActive: saved.isActive } } });
    });
  } catch (error) {
    adminRedirect("/admin/partners/categories", locale, `error=${isUniqueConstraintError(error) ? "duplicateSlug" : "save"}`);
  }
  revalidateContent();
  revalidatePath("/admin/partners");
  revalidatePath("/admin/partners/categories");
  adminRedirect("/admin/partners/categories", locale, "saved=1");
}

export async function deletePartnerCategory(form: FormData) {
  const session = await requireStaff();
  const locale = adminLocale(form);
  const id = value(form, "id");
  if (!id) adminRedirect("/admin/partners/categories", locale, "error=invalid");
  try {
    await db.$transaction(async (tx) => {
      const category = await tx.partnerCategory.findUnique({ where: { id }, select: { slug: true } });
      if (!category) throw new Error("Category not found");
      await tx.partnerCategoryAssignment.deleteMany({ where: { categoryId: id } });
      await tx.partnerCategory.delete({ where: { id } });
      await tx.auditLog.create({ data: { actorId: session.user.id, action: "delete", entity: "partner_category", entityId: id, metadata: { slug: category.slug } } });
    });
  } catch { adminRedirect("/admin/partners/categories", locale, "error=delete"); }
  revalidateContent();
  revalidatePath("/admin/partners");
  revalidatePath("/admin/partners/categories");
  adminRedirect("/admin/partners/categories", locale, "deleted=1");
}

export async function deletePartner(form: FormData) {
  const session = await requireStaff();
  const locale = adminLocale(form);
  const id = value(form, "id");
  if (!id) adminRedirect("/admin/partners", locale, "error=invalid");
  try { const existing = await db.partner.findUnique({ where: { id }, select: { name: true } }); await db.partner.delete({ where: { id } }); await audit(session.user.id, "delete", "partner", id, { name: existing?.name || "" }); }
  catch { adminRedirect("/admin/partners", locale, "error=delete"); }
  revalidateContent();
  revalidatePath("/admin/partners");
  adminRedirect("/admin/partners", locale, "deleted=1");
}

export async function saveTeamMember(form: FormData) {
  const session = await requireStaff();
  const id = value(form, "id") || undefined;
  const parsed = z.object({ name: z.string().trim().min(2).max(240), jobTitle: z.string().trim().min(2).max(180), jobTitleKa: z.string().trim().max(180), biography: z.string().trim().max(3000), biographyKa: z.string().trim().max(3000), portraitUrl: z.string().trim().max(1000), linkedinUrl: z.union([z.url(), z.literal("")]), email: z.union([z.email(), z.literal("")]), displayOrder: z.coerce.number().int().min(0).max(9999), status: contentStatus }).safeParse({ name: value(form, "name"), jobTitle: value(form, "jobTitle"), jobTitleKa: value(form, "jobTitleKa"), biography: value(form, "biography"), biographyKa: value(form, "biographyKa"), portraitUrl: value(form, "portraitUrl"), linkedinUrl: value(form, "linkedinUrl"), email: value(form, "email"), displayOrder: value(form, "displayOrder") || "0", status: value(form, "status") });
  if (!parsed.success) redirect("/admin/team?error=invalid");
  const data = parsed.data;
  try {
    const member = await db.$transaction(async (tx) => {
      const saved = id ? await tx.teamMember.update({ where: { id }, data: { name: data.name, jobTitle: data.jobTitle, jobTitleKa: data.jobTitleKa || null, biography: data.biography || null, biographyKa: data.biographyKa || null, portraitUrl: data.portraitUrl || null, linkedinUrl: data.linkedinUrl || null, email: data.email || null, displayOrder: data.displayOrder, status: data.status } }) : await tx.teamMember.create({ data: { name: data.name, jobTitle: data.jobTitle, jobTitleKa: data.jobTitleKa || null, biography: data.biography || null, biographyKa: data.biographyKa || null, portraitUrl: data.portraitUrl || null, linkedinUrl: data.linkedinUrl || null, email: data.email || null, displayOrder: data.displayOrder, status: data.status } });
      await tx.auditLog.create({ data: { actorId: session.user.id, action: id ? "update" : "create", entity: "team_member", entityId: saved.id, metadata: { name: saved.name, status: saved.status } } });
      return saved;
    });
    void member;
  } catch { redirect("/admin/team?error=save"); }
  revalidateContent();
  redirect("/admin/team?saved=1");
}

export async function deleteTeamMember(form: FormData) {
  const session = await requireStaff();
  const id = value(form, "id");
  if (!id) redirect("/admin/team?error=missing");
  try { const existing = await db.teamMember.findUnique({ where: { id }, select: { name: true } }); await db.teamMember.delete({ where: { id } }); await audit(session.user.id, "delete", "team_member", id, { name: existing?.name || "" }); }
  catch { redirect("/admin/team?error=delete"); }
  revalidateContent();
  redirect("/admin/team?deleted=1");
}

export async function updateInquiryStatus(form: FormData) {
  const session = await requireStaff();
  const id = value(form, "id");
  const status = z.enum(["NEW", "IN_PROGRESS", "RESPONDED", "CLOSED"]).safeParse(value(form, "status"));
  if (!id || !status.success) redirect("/admin/inbox?error=invalid");
  try { await db.contactSubmission.update({ where: { id }, data: { status: status.data } }); await audit(session.user.id, "status", "contact_submission", id, { status: status.data }); }
  catch { redirect("/admin/inbox?error=save"); }
  revalidatePath("/admin/inbox");
  redirect("/admin/inbox?saved=1");
}

export async function addContactNote(form: FormData) {
  const session = await requireStaff();
  const id = value(form, "id");
  const body = z.string().trim().min(2).max(3000).safeParse(value(form, "body"));
  if (!id || !body.success) redirect("/admin/inbox?error=invalid");
  try {
    const note = await db.contactNote.create({ data: { submissionId: id, authorId: session.user.id, body: body.data } });
    await audit(session.user.id, "note", "contact_submission", id, { noteId: note.id });
  } catch { redirect("/admin/inbox?error=save"); }
  revalidatePath("/admin/inbox");
  redirect("/admin/inbox?saved=1");
}

export async function saveSiteSettings(form: FormData) {
  const session = await requireAdmin();
  const parsed = z.object({ companyName: z.string().trim().min(2).max(120), contactEmail: z.union([z.email(), z.literal("")]), contactPhone: z.string().trim().max(80), contactAddress: z.string().trim().max(400), heroHeading: z.string().trim().min(10).max(240), heroHeadingKa: z.string().trim().max(240), heroText: z.string().trim().min(10).max(500), heroTextKa: z.string().trim().max(500), heroImage: z.string().trim().max(1000), contactCta: z.string().trim().max(100), footerNote: z.string().trim().max(500), footerNoteKa: z.string().trim().max(500), seoTitle: z.string().trim().max(180), seoTitleKa: z.string().trim().max(180), seoDescription: z.string().trim().max(320), seoDescriptionKa: z.string().trim().max(320), linkedinUrl: z.union([z.url(), z.literal("")]), instagramUrl: z.union([z.url(), z.literal("")]) }).safeParse({ companyName: value(form, "companyName"), contactEmail: value(form, "contactEmail"), contactPhone: value(form, "contactPhone"), contactAddress: value(form, "contactAddress"), heroHeading: value(form, "heroHeading"), heroHeadingKa: value(form, "heroHeadingKa"), heroText: value(form, "heroText"), heroTextKa: value(form, "heroTextKa"), heroImage: value(form, "heroImage"), contactCta: value(form, "contactCta"), footerNote: value(form, "footerNote"), footerNoteKa: value(form, "footerNoteKa"), seoTitle: value(form, "seoTitle"), seoTitleKa: value(form, "seoTitleKa"), seoDescription: value(form, "seoDescription"), seoDescriptionKa: value(form, "seoDescriptionKa"), linkedinUrl: value(form, "linkedinUrl"), instagramUrl: value(form, "instagramUrl") });
  if (!parsed.success) redirect("/admin/settings?error=invalid");
  const settings = Object.entries(parsed.data);
  try {
    await db.$transaction(settings.map(([key, value]) => db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } })));
    await audit(session.user.id, "update", "site_settings", undefined, { keys: settings.length });
  } catch { redirect("/admin/settings?error=save"); }
  revalidateContent();
  revalidatePath("/en/contact");
  revalidatePath("/ka/contact");
  redirect("/admin/settings?saved=1");
}

export async function createStaffUser(form: FormData) {
  const session = await requireAdmin();
  const parsed = z.object({ name: z.string().trim().min(2).max(120), email: z.email().max(254), password: z.string().min(12).max(200), role: z.enum(["ADMIN", "EDITOR"]) }).safeParse({ name: value(form, "name"), email: value(form, "email").toLowerCase(), password: String(form.get("password") ?? ""), role: value(form, "role") });
  if (!parsed.success) redirect("/admin/users?error=invalid");
  const data = parsed.data;
  try {
    const userId = randomUUID();
    const passwordHash = await hashPassword(data.password);
    await db.$transaction([
      db.user.create({ data: { id: userId, name: data.name, email: data.email, emailVerified: true, role: data.role } }),
      db.account.create({ data: { id: randomUUID(), accountId: userId, providerId: "credential", userId, password: passwordHash } }),
    ]);
    await audit(session.user.id, "create", "staff_user", userId, { email: data.email, role: data.role });
  } catch { redirect("/admin/users?error=duplicate"); }
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function updateStaffRole(form: FormData) {
  const session = await requireAdmin();
  const id = value(form, "id");
  const role = z.enum(["ADMIN", "EDITOR"]).safeParse(value(form, "role"));
  if (!id || !role.success) redirect("/admin/users?error=invalid");
  if (id === session.user.id) redirect("/admin/users?error=self");
  try {
    const user = await db.$transaction(async (tx) => {
      const updated = await tx.user.update({ where: { id }, data: { role: role.data }, select: { email: true } });
      await tx.session.deleteMany({ where: { userId: id } });
      return updated;
    });
    await audit(session.user.id, "role", "staff_user", id, { email: user.email, role: role.data });
  } catch { redirect("/admin/users?error=save"); }
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function deleteStaffUser(form: FormData) {
  const session = await requireAdmin();
  const id = value(form, "id");
  if (!id) redirect("/admin/users?error=invalid");
  if (id === session.user.id) redirect("/admin/users?error=self");
  try {
    const user = await db.user.findUnique({ where: { id }, select: { email: true } });
    await db.user.delete({ where: { id } });
    await audit(session.user.id, "delete", "staff_user", id, { email: user?.email || "" });
  } catch { redirect("/admin/users?error=delete"); }
  revalidatePath("/admin/users");
  redirect("/admin/users?deleted=1");
}
