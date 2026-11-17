import { createStaffUser, deleteStaffUser, updateStaffRole } from "@/app/admin/actions";
import { AdminFeedback } from "@/components/admin-feedback";
import { AdminShell } from "@/components/admin-shell";
import { requireAdmin } from "@/lib/admin-access";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; deleted?: string }> }) {
  const session = await requireAdmin();
  const [{ error, saved, deleted }, users] = await Promise.all([searchParams, db.user.findMany({ orderBy: [{ role: "asc" }, { createdAt: "asc" }], select: { id: true, name: true, email: true, role: true, createdAt: true } })]);
  const errorText = error === "duplicate" ? "That email already has an account, or the account could not be created." : error === "self" ? "You cannot change or remove your own access here." : error === "invalid" ? "Please check the new staff details and password length." : error;
  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/users">
    <div className="admin-page-heading"><div><span className="admin-kicker">ACCESS / STAFF ACCOUNTS</span><h1>Staff access</h1><p>Create accounts and assign the minimum role needed for the work.</p></div></div>
    <AdminFeedback error={errorText} saved={saved} deleted={deleted} />
    <section className="admin-panel admin-editor-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">NEW ACCOUNT</span><h2>Add staff access</h2></div></div><form action={createStaffUser} className="admin-form"><div className="admin-form-grid"><label>Full name<input name="name" required minLength={2} maxLength={120} /></label><label>Email address<input name="email" type="email" required maxLength={254} /></label><label>Temporary password<input name="password" type="password" required minLength={12} maxLength={200} autoComplete="new-password" /><small>Share it securely and ask the person to change it after sign-in.</small></label><label>Role<select name="role" defaultValue="EDITOR"><option value="EDITOR">Editor — content management</option><option value="ADMIN">Admin — full access</option></select></label></div><div className="admin-form-actions"><button className="admin-save-button">Create account</button></div></form></section>
    <div className="admin-section-label"><span>AUTHORIZED STAFF</span><span>{users.length.toString().padStart(2, "0")} ACCOUNTS</span></div>
    <div className="admin-record-list">{users.map((user) => <article className="staff-record" key={user.id}><div className="staff-record-person"><span className="admin-avatar">{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div><span className={`status-pill ${user.role === "ADMIN" ? "status-published" : "status-in_progress"}`}>{user.role}</span><form action={updateStaffRole} className="staff-role-form"><input type="hidden" name="id" value={user.id} /><select name="role" defaultValue={user.role}><option value="EDITOR">Editor</option><option value="ADMIN">Admin</option></select><button className="admin-subtle-button">Update</button></form><form action={deleteStaffUser}><input type="hidden" name="id" value={user.id} /><button className="admin-delete-button">Remove</button></form><time>{user.createdAt.toLocaleDateString("en-GB")}</time></article>)}</div>
  </AdminShell>;
}
