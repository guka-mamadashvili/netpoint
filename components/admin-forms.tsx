import { savePartner, saveProject, saveService, saveTeamMember } from "@/app/admin/actions";
import type { Partner, PartnerCategory, Project, ProjectCategory, ProjectImage, Service, TeamMember } from "@prisma/client";
import { AdminSlugField } from "@/components/admin-slug-field";
import { PartnerCategoryMultiSelect } from "@/components/partner-category-multi-select";
import { R2ImageField, R2ImageGalleryField } from "@/components/r2-image-field";
import { isR2Configured } from "@/lib/r2-storage";
import { messages, type Locale } from "@/lib/i18n";

function StatusField({ value = "DRAFT" }: { value?: string }) {
  return <label>Publication status<select name="status" defaultValue={value}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select></label>;
}

function Field({ label, name, value = "", type = "text", required = false, hint }: { label: string; name: string; value?: string | number | null; type?: string; required?: boolean; hint?: string }) {
  return <label>{label}{required && <span className="required">*</span>}<input name={name} type={type} defaultValue={value || ""} required={required} />{hint && <small>{hint}</small>}</label>;
}

function TextField({ label, name, value = "", required = false, rows = 4 }: { label: string; name: string; value?: string | null; required?: boolean; rows?: number }) {
  return <label className="admin-field-wide">{label}{required && <span className="required">*</span>}<textarea name={name} defaultValue={value || ""} required={required} rows={rows} /></label>;
}

export function ServiceForm({ service, compact = false }: { service?: (Service & { capabilities?: { title: string }[] }) | null; compact?: boolean }) {
  const r2Configured = isR2Configured();
  return <form action={saveService} className="admin-form">
    <input type="hidden" name="id" value={service?.id || ""} />
    <div className="admin-form-grid">
      <Field label="Service title (English)" name="title" value={service?.title} required /><Field label="Service title (Georgian)" name="titleKa" value={service?.titleKa} />
      <AdminSlugField initialSlug={service?.slug} />
      <Field label="Icon key" name="icon" value={service?.icon || "network"} hint="network, server, shield, cable, camera, lock, wifi, ruler" />
      <TextField label="Short introduction (English)" name="excerpt" value={service?.excerpt} required rows={3} /><TextField label="Short introduction (Georgian)" name="excerptKa" value={service?.excerptKa} rows={3} />
      <TextField label="Service description (English)" name="body" value={service?.body} required rows={5} /><TextField label="Service description (Georgian)" name="bodyKa" value={service?.bodyKa} rows={5} />
      <R2ImageField label="Hero image" name="heroImage" value={service?.heroImage} configured={r2Configured} /><Field label="Image alt text" name="imageAlt" value={service?.imageAlt} />
      <TextField label="Capabilities (one per line)" name="capabilities" value={service?.capabilities?.map((item) => item.title).join("\n")} rows={4} />
      <Field label="Display order" name="displayOrder" type="number" value={service?.displayOrder ?? 0} />
      <StatusField value={service?.status} />
      <label className="admin-checkbox"><input type="checkbox" name="featured" defaultChecked={service?.featured} /> Feature on homepage</label>
    </div>
    <div className="admin-form-actions"><button className="admin-save-button">{service ? "Save service" : "Create service"}</button>{compact && service && <button className="admin-subtle-button" type="reset">Reset</button>}</div>
  </form>;
}

type EditableProject = Project & { images?: ProjectImage[]; services?: Service[] };

export function ProjectForm({ project, categories, services }: { project?: EditableProject | null; categories: ProjectCategory[]; services: Service[] }) {
  const r2Configured = isR2Configured();
  return <form action={saveProject} className="admin-form">
    <input type="hidden" name="id" value={project?.id || ""} />
    <div className="admin-form-grid">
      <Field label="Project title (English)" name="title" value={project?.title} required /><Field label="Project title (Georgian)" name="titleKa" value={project?.titleKa} /><Field label="Project title (Russian)" name="titleRu" value={project?.titleRu} />
      <AdminSlugField initialSlug={project?.slug} />
      <label>Category<span className="required">*</span><select name="categoryId" required defaultValue={project?.categoryId || ""}><option value="">Choose a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <TextField label="Summary (English)" name="summary" value={project?.summary} required rows={3} /><TextField label="Summary (Georgian)" name="summaryKa" value={project?.summaryKa} rows={3} /><TextField label="Summary (Russian)" name="summaryRu" value={project?.summaryRu} rows={3} />
      <TextField label="Engineering challenge (English)" name="challenge" value={project?.challenge} rows={4} /><TextField label="Engineering challenge (Georgian)" name="challengeKa" value={project?.challengeKa} rows={4} /><TextField label="Engineering challenge (Russian)" name="challengeRu" value={project?.challengeRu} rows={4} />
      <TextField label="Implemented solution (English)" name="solution" value={project?.solution} rows={4} /><TextField label="Implemented solution (Georgian)" name="solutionKa" value={project?.solutionKa} rows={4} /><TextField label="Implemented solution (Russian)" name="solutionRu" value={project?.solutionRu} rows={4} />
      <TextField label="Scope of work (English)" name="scope" value={project?.scope} rows={4} /><TextField label="Scope of work (Georgian)" name="scopeKa" value={project?.scopeKa} rows={4} /><TextField label="Scope of work (Russian)" name="scopeRu" value={project?.scopeRu} rows={4} />
      <TextField label="Project outcomes (English)" name="results" value={project?.results} rows={3} /><TextField label="Project outcomes (Georgian)" name="resultsKa" value={project?.resultsKa} rows={3} /><TextField label="Project outcomes (Russian)" name="resultsRu" value={project?.resultsRu} rows={3} />
      <Field label="Client name (optional)" name="clientName" value={project?.clientName} /><Field label="Location (optional)" name="location" value={project?.location} />
      <Field label="Completion date" name="completedAt" type="date" value={project?.completedAt?.toISOString().slice(0, 10)} /><Field label="Technologies (comma-separated)" name="technologies" value={project?.technologies.join(", ")} />
      <R2ImageField label="Cover image" name="coverImage" value={project?.coverImage} configured={r2Configured} /><Field label="Cover image alt text (English)" name="coverImageAlt" value={project?.coverImageAlt} /><Field label="Cover image alt text (Georgian)" name="coverImageAltKa" value={project?.coverImageAltKa} /><Field label="Cover image alt text (Russian)" name="coverImageAltRu" value={project?.coverImageAltRu} />
      <R2ImageGalleryField value={project?.images?.map((image) => `${image.url} | ${image.alt}`).join("\n")} configured={r2Configured} />
      <label className="admin-field-wide">Services delivered<select name="serviceIds" multiple size={Math.min(services.length || 2, 7)} defaultValue={project?.services?.map((service) => service.id) || []}>{services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}</select><small>Hold Ctrl or Command to select multiple services.</small></label>
      <Field label="Display order" name="displayOrder" type="number" value={project?.displayOrder ?? 0} /><StatusField value={project?.status} />
      <label className="admin-checkbox"><input type="checkbox" name="featured" defaultChecked={project?.featured} /> Feature on homepage</label>
    </div>
    <div className="admin-form-actions"><button className="admin-save-button">{project ? "Save project" : "Create project"}</button></div>
  </form>;
}

export function PartnerForm({ partner, categories, selectedCategoryIds = [], locale = "en" }: { partner?: Partner | null; categories: PartnerCategory[]; selectedCategoryIds?: string[]; locale?: Locale }) {
  const r2Configured = isR2Configured();
  const t = messages(locale).admin;
  return <form action={savePartner} className="admin-form">
    <input type="hidden" name="id" value={partner?.id || ""} />
    <input type="hidden" name="lang" value={locale} />
    <div className="admin-form-grid">
      <Field label="Partner name" name="name" value={partner?.name} required /><AdminSlugField initialSlug={partner?.slug} titleField="name" label="Slug (optional)" />
      <TextField label="Description (English)" name="description" value={partner?.description} rows={3} /><TextField label="Description (Georgian)" name="descriptionKa" value={partner?.descriptionKa} rows={3} />
      <Field label="Website URL" name="websiteUrl" type="url" value={partner?.websiteUrl} /><R2ImageField label="Partner logo" name="logoUrl" value={partner?.logoUrl} configured={r2Configured} />
      <PartnerCategoryMultiSelect categories={categories} selectedIds={selectedCategoryIds} locale={locale} label={t.selectCategories} searchLabel={t.searchCategories} inactiveLabel={t.inactive} removeLabel={t.removeCategory} emptyLabel={t.noCategories} />
      <Field label={t.legacyCategory} name="category" value={partner?.category} /><Field label={t.displayOrder} name="displayOrder" type="number" value={partner?.displayOrder ?? 0} />
      <StatusField value={partner?.status} />
    </div>
    <div className="admin-form-actions"><button className="admin-save-button">{partner ? "Save partner" : "Add partner"}</button></div>
  </form>;
}

export function TeamForm({ member }: { member?: TeamMember | null }) {
  const r2Configured = isR2Configured();
  return <form action={saveTeamMember} className="admin-form">
    <input type="hidden" name="id" value={member?.id || ""} />
    <div className="admin-form-grid">
      <Field label="Full name" name="name" value={member?.name} required /><Field label="Job title (English)" name="jobTitle" value={member?.jobTitle} required />
      <Field label="Job title (Georgian)" name="jobTitleKa" value={member?.jobTitleKa} />
      <TextField label="Biography (English)" name="biography" value={member?.biography} rows={4} /><TextField label="Biography (Georgian)" name="biographyKa" value={member?.biographyKa} rows={4} />
      <R2ImageField label="Portrait" name="portraitUrl" value={member?.portraitUrl} configured={r2Configured} minimumDimension={800} /><Field label="LinkedIn URL" name="linkedinUrl" type="url" value={member?.linkedinUrl} />
      <Field label="Email (optional)" name="email" type="email" value={member?.email} /><Field label="Display order" name="displayOrder" type="number" value={member?.displayOrder ?? 0} />
      <StatusField value={member?.status} />
    </div>
    <div className="admin-form-actions"><button className="admin-save-button">{member ? "Save team member" : "Add team member"}</button></div>
  </form>;
}

export function DeleteForm({ id, action, label, locale }: { id: string; action: (form: FormData) => void | Promise<void>; label: string; locale?: Locale }) {
  return <form action={action}><input type="hidden" name="id" value={id} />{locale && <input type="hidden" name="lang" value={locale} />}<button className="admin-delete-button" type="submit">{label}</button></form>;
}
