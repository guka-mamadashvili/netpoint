import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { AdminFeedback } from "@/components/admin-feedback";
import { DeleteForm, ProjectForm } from "@/components/admin-forms";
import { deleteProject } from "@/app/admin/actions";
import { requireStaff } from "@/lib/admin-access";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; deleted?: string }> }) {
  const session = await requireStaff();
  const [{ error, saved, deleted }, projects, categories, services] = await Promise.all([searchParams, db.project.findMany({ include: { images: { orderBy: { sortOrder: "asc" } }, services: true }, orderBy: [{ displayOrder: "asc" }, { updatedAt: "desc" }] }), db.projectCategory.findMany({ orderBy: { sortOrder: "asc" } }), db.service.findMany({ orderBy: [{ displayOrder: "asc" }, { title: "asc" }] })]);
  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/projects">
    <div className="admin-page-heading"><div><span className="admin-kicker">CONTENT / PROJECT ARCHIVE</span><h1>Projects</h1><p>Manage case studies. Publish only work cleared for public reference.</p></div><a className="admin-view-site" href="/en/projects" target="_blank">View public page <span>↗</span></a></div>
    <AdminFeedback error={error} saved={saved} deleted={deleted} />
    {!categories.length && <p className="admin-feedback error">Create project categories before adding a project. Run the database seed to add the brief-defined categories.</p>}
    <section className="admin-panel admin-editor-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">NEW RECORD</span><h2><Plus size={17} /> Add a project</h2></div></div><ProjectForm categories={categories} services={services} /></section>
    <div className="admin-section-label"><span>PROJECT RECORDS</span><span>{projects.length.toString().padStart(2, "0")} RECORDS</span></div>
    {projects.length ? <div className="admin-record-list">{projects.map((project) => <details className="admin-record" key={project.id}><summary><span className="record-order">{project.displayOrder.toString().padStart(2, "0")}</span><span className="record-main"><strong>{project.title}</strong><small>/{project.slug}</small></span><span className={`status-pill status-${project.status.toLowerCase()}`}>{project.status}</span><span className="record-featured">{project.featured ? "FEATURED" : ""}</span><span className="record-edit">Edit ↓</span></summary><div className="admin-record-body"><ProjectForm project={project} categories={categories} services={services} /><DeleteForm id={project.id} action={deleteProject} label="Delete project" /></div></details>)}</div> : <div className="admin-empty"><p>No project records yet.</p><span>Add a case study only after its content and images have been approved for publication.</span></div>}
  </AdminShell>;
}
