import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { AdminFeedback } from "@/components/admin-feedback";
import { DeleteForm, PartnerForm } from "@/components/admin-forms";
import { deletePartner } from "@/app/admin/actions";
import { requireStaff } from "@/lib/admin-access";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; deleted?: string }> }) {
  const session = await requireStaff();
  const [{ error, saved, deleted }, partners] = await Promise.all([searchParams, db.partner.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] })]);
  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/partners">
    <div className="admin-page-heading"><div><span className="admin-kicker">CONTENT / PARTNERS</span><h1>Partners</h1><p>Publish verified vendor relationships and approved logos.</p></div><a className="admin-view-site" href="/en/partners" target="_blank">View public page <span>↗</span></a></div>
    <AdminFeedback error={error} saved={saved} deleted={deleted} />
    <section className="admin-panel admin-editor-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">NEW RECORD</span><h2><Plus size={17} /> Add a partner</h2></div></div><PartnerForm /></section>
    <div className="admin-section-label"><span>PARTNER RECORDS</span><span>{partners.length.toString().padStart(2, "0")} RECORDS</span></div>
    {partners.length ? <div className="admin-record-list">{partners.map((partner) => <details className="admin-record" key={partner.id}><summary><span className="record-order">{partner.displayOrder.toString().padStart(2, "0")}</span><span className="record-main"><strong>{partner.name}</strong><small>{partner.category || "Technology partner"}</small></span><span className={`status-pill status-${partner.status.toLowerCase()}`}>{partner.status}</span><span className="record-edit">Edit ↓</span></summary><div className="admin-record-body"><PartnerForm partner={partner} /><DeleteForm id={partner.id} action={deletePartner} label="Delete partner" /></div></details>)}</div> : <div className="admin-empty"><p>No partner records yet.</p><span>Do not add partner names or logos without approval.</span></div>}
  </AdminShell>;
}
