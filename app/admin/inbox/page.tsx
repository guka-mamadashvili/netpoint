import { Search } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { AdminFeedback } from "@/components/admin-feedback";
import { addContactNote, updateInquiryStatus } from "@/app/admin/actions";
import { requireStaff } from "@/lib/admin-access";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const statuses = ["NEW", "IN_PROGRESS", "RESPONDED", "CLOSED"] as const;

export default async function AdminInboxPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; error?: string; saved?: string }> }) {
  const session = await requireStaff();
  const search = await searchParams;
  const selectedStatus = statuses.includes(search.status as (typeof statuses)[number]) ? search.status as (typeof statuses)[number] : undefined;
  const query = search.q?.trim().slice(0, 100) || "";
  const submissions = await db.contactSubmission.findMany({
    where: { ...(selectedStatus ? { status: selectedStatus } : {}), ...(query ? { OR: [{ fullName: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }, { companyName: { contains: query, mode: "insensitive" } }] } : {}) },
    include: { notes: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" } } },
    orderBy: { createdAt: "desc" }, take: 100,
  });
  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/inbox">
    <div className="admin-page-heading"><div><span className="admin-kicker">PRIVATE / CONTACT INBOX</span><h1>Inquiries</h1><p>Customer requests are visible only to authorized staff.</p></div><span className="admin-inbox-count">{submissions.length.toString().padStart(2, "0")} SHOWN</span></div>
    <AdminFeedback error={search.error} saved={search.saved} />
    <form className="inbox-toolbar" action="/admin/inbox"><label><Search size={16} /><input name="q" defaultValue={query} placeholder="Search name, company or email" /></label><select name="status" defaultValue={selectedStatus || ""}><option value="">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}</select><button>Filter inquiries</button></form>
    <div className="inbox-list">{submissions.map((submission, index) => <details className="inbox-record" key={submission.id} open={index === 0 && !!query}><summary><span className="record-order">{String(submissions.length - index).padStart(2, "0")}</span><span className="inbox-person"><strong>{submission.fullName}</strong><small>{submission.companyName || "Individual inquiry"} · {submission.email}</small></span><span className={`status-pill status-${submission.status.toLowerCase()}`}>{submission.status.replace("_", " ")}</span><time>{submission.createdAt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</time><span className="record-edit">Open ↓</span></summary><div className="inbox-record-body"><div className="inbox-message"><div className="inbox-fields"><div><small>EMAIL</small><a href={`mailto:${submission.email}`}>{submission.email}</a></div>{submission.phone && <div><small>PHONE</small><a href={`tel:${submission.phone}`}>{submission.phone}</a></div>}{submission.serviceInterest && <div><small>SERVICE OF INTEREST</small><span>{submission.serviceInterest}</span></div>}<div><small>CONSENT</small><span>{submission.privacyConsent ? "Provided" : "Not recorded"}</span></div></div><p>{submission.description}</p></div><div className="inbox-actions"><form action={updateInquiryStatus} className="inbox-status-form"><input type="hidden" name="id" value={submission.id} /><label>Change status<select name="status" defaultValue={submission.status}>{statuses.map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}</select></label><button className="admin-save-button">Update status</button></form><form action={addContactNote} className="inbox-note-form"><input type="hidden" name="id" value={submission.id} /><label>Internal note<textarea name="body" rows={3} maxLength={3000} placeholder="Visible to staff only" /></label><button className="admin-subtle-button">Add note</button></form></div>{submission.notes.length > 0 && <div className="inbox-notes"><span className="admin-kicker">INTERNAL NOTES</span>{submission.notes.map((note) => <article key={note.id}><p>{note.body}</p><small>{note.author?.name || "Former staff member"} · {note.createdAt.toLocaleString("en-GB")}</small></article>)}</div>}</div></details>)}{submissions.length === 0 && <div className="admin-empty"><p>No inquiries match this view.</p></div>}</div>
  </AdminShell>;
}
