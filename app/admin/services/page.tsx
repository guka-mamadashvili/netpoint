import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { AdminFeedback } from "@/components/admin-feedback";
import { DeleteForm, ServiceForm } from "@/components/admin-forms";
import { deleteService } from "@/app/admin/actions";
import { requireStaff } from "@/lib/admin-access";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; deleted?: string }> }) {
  const session = await requireStaff();
  const [{ error, saved, deleted }, services] = await Promise.all([searchParams, db.service.findMany({ include: { capabilities: { orderBy: { sortOrder: "asc" } } }, orderBy: [{ displayOrder: "asc" }, { updatedAt: "desc" }] })]);
  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/services">
    <div className="admin-page-heading"><div><span className="admin-kicker">CONTENT / SERVICES</span><h1>Services</h1><p>Create and maintain the published infrastructure service directory.</p></div><a className="admin-view-site" href="/en/services" target="_blank">View public page <span>↗</span></a></div>
    <AdminFeedback error={error} saved={saved} deleted={deleted} />
    <section className="admin-panel admin-editor-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">NEW RECORD</span><h2><Plus size={17} /> Add a service</h2></div></div><ServiceForm /></section>
    <div className="admin-section-label"><span>EXISTING SERVICES</span><span>{services.length.toString().padStart(2, "0")} RECORDS</span></div>
    {services.length ? <div className="admin-record-list">{services.map((service) => <details className="admin-record" key={service.id}><summary><span className="record-order">{service.displayOrder.toString().padStart(2, "0")}</span><span className="record-main"><strong>{service.title}</strong><small>/{service.slug}</small></span><span className={`status-pill status-${service.status.toLowerCase()}`}>{service.status}</span><span className="record-featured">{service.featured ? "FEATURED" : ""}</span><span className="record-edit">Edit ↓</span></summary><div className="admin-record-body"><ServiceForm service={service} /><DeleteForm id={service.id} action={deleteService} label="Delete service" /></div></details>)}</div> : <div className="admin-empty"><p>No services have been created yet.</p></div>}
  </AdminShell>;
}
