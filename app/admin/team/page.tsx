import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { AdminFeedback } from "@/components/admin-feedback";
import { DeleteForm, TeamForm } from "@/components/admin-forms";
import { deleteTeamMember } from "@/app/admin/actions";
import { requireStaff } from "@/lib/admin-access";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; deleted?: string }> }) {
  const session = await requireStaff();
  const [{ error, saved, deleted }, members] = await Promise.all([searchParams, db.teamMember.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] })]);
  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/team">
    <div className="admin-page-heading"><div><span className="admin-kicker">CONTENT / PEOPLE</span><h1>Team</h1><p>Manage approved public profiles for NETPOINT team members.</p></div><a className="admin-view-site" href="/en/team" target="_blank">View public page <span>↗</span></a></div>
    <AdminFeedback error={error} saved={saved} deleted={deleted} />
    <section className="admin-panel admin-editor-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">NEW RECORD</span><h2><Plus size={17} /> Add a team member</h2></div></div><TeamForm /></section>
    <div className="admin-section-label"><span>TEAM RECORDS</span><span>{members.length.toString().padStart(2, "0")} RECORDS</span></div>
    {members.length ? <div className="admin-record-list">{members.map((member) => <details className="admin-record" key={member.id}><summary><span className="record-order">{member.displayOrder.toString().padStart(2, "0")}</span><span className="record-main"><strong>{member.name}</strong><small>{member.jobTitle}</small></span><span className={`status-pill status-${member.status.toLowerCase()}`}>{member.status}</span><span className="record-edit">Edit ↓</span></summary><div className="admin-record-body"><TeamForm member={member} /><DeleteForm id={member.id} action={deleteTeamMember} label="Delete team member" /></div></details>)}</div> : <div className="admin-empty"><p>No team profiles have been added yet.</p><span>Team identities are never generated automatically.</span></div>}
  </AdminShell>;
}
