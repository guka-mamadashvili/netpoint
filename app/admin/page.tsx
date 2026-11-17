import Link from "next/link";
import { ArrowUpRight, FileText, FolderKanban, Handshake, Network, Users } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { requireStaff } from "@/lib/admin-access";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const session = await requireStaff();
  const [projects, services, partners, team, recent, drafts] = await Promise.all([
    db.project.count({ where: { status: "PUBLISHED" } }), db.service.count({ where: { status: "PUBLISHED" } }),
    db.partner.count({ where: { status: "PUBLISHED" } }), db.teamMember.count({ where: { status: "PUBLISHED" } }),
    db.contactSubmission.findMany({ take: 5, orderBy: { createdAt: "desc" }, select: { id: true, fullName: true, companyName: true, email: true, createdAt: true, status: true } }),
    Promise.all([db.project.count({ where: { status: "DRAFT" } }), db.service.count({ where: { status: "DRAFT" } }), db.partner.count({ where: { status: "DRAFT" } }), db.teamMember.count({ where: { status: "DRAFT" } })]),
  ]);
  const cards = [["Published projects", projects, FolderKanban, "/admin/projects"], ["Published services", services, Network, "/admin/services"], ["Published partners", partners, Handshake, "/admin/partners"], ["Published team", team, Users, "/admin/team"]] as const;
  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin">
    <div className="admin-page-heading"><div><span className="admin-kicker">TUESDAY / CONTENT OPERATIONS</span><h1>Good to have you back.</h1><p>Current content and incoming project inquiries.</p></div><Link className="admin-view-site" href="/en" target="_blank">View public site<ArrowUpRight size={14} /></Link></div>
    <section className="admin-stat-grid">{cards.map(([label, count, Icon, href]) => <Link href={href} key={label} className="admin-stat-card"><div><span>{label}</span><Icon size={17} /></div><strong>{count.toString().padStart(2, "0")}</strong><span className="admin-stat-foot">Published records <ArrowUpRight size={13} /></span></Link>)}</section>
    <div className="admin-overview-grid"><section className="admin-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">INBOX / LATEST</span><h2>Recent inquiries</h2></div><Link href="/admin/inbox">View inbox <ArrowUpRight size={13} /></Link></div>{recent.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Contact</th><th>Company</th><th>Received</th><th>Status</th></tr></thead><tbody>{recent.map((item) => <tr key={item.id}><td><strong>{item.fullName}</strong><small>{item.email}</small></td><td>{item.companyName || "—"}</td><td>{item.createdAt.toLocaleDateString("en-GB")}</td><td><span className={`status-pill status-${item.status.toLowerCase()}`}>{item.status.replace("_", " ")}</span></td></tr>)}</tbody></table></div> : <div className="admin-empty"><FileText size={19} /><p>No contact inquiries have arrived yet.</p><span>New submissions will appear here.</span></div>}</section>
    <section className="admin-panel draft-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">CONTENT / WORK QUEUE</span><h2>Drafts</h2></div><span className="draft-total">{drafts.reduce((sum, count) => sum + count, 0).toString().padStart(2, "0")}</span></div><div className="draft-list"><Link href="/admin/projects"><span>Projects</span><strong>{drafts[0]}</strong><ArrowUpRight size={13} /></Link><Link href="/admin/services"><span>Services</span><strong>{drafts[1]}</strong><ArrowUpRight size={13} /></Link><Link href="/admin/partners"><span>Partners</span><strong>{drafts[2]}</strong><ArrowUpRight size={13} /></Link><Link href="/admin/team"><span>Team profiles</span><strong>{drafts[3]}</strong><ArrowUpRight size={13} /></Link></div></section></div>
  </AdminShell>;
}
