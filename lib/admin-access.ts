import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function requireStaff() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/admin/login");
  const role = (session.user as typeof session.user & { role?: string }).role;
  if (role !== "ADMIN" && role !== "EDITOR") redirect("/admin/login?error=access");
  return { ...session, user: { ...session.user, role: role as "ADMIN" | "EDITOR" } };
}

export async function requireAdmin() {
  const session = await requireStaff();
  if (session.user.role !== "ADMIN") redirect("/admin?error=admin");
  return session;
}
