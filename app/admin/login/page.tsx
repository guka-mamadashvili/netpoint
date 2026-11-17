import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin-login-form";
import { auth } from "@/lib/auth";
import { BrandLogo } from "@/components/brand-logo";

export default async function AdminLoginPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/admin");
  return <div className="admin-login-page"><div className="admin-login-visual"><Link href="/en" className="admin-login-brand" aria-label="NETPOINT home"><BrandLogo variant="login" /></Link><div><span className="eyebrow"><span className="eyebrow-line" />SECURE CONTENT SYSTEM</span><h1>Built for the work<br /><em>behind the work.</em></h1><p>NETPOINT content management / authorized personnel only</p></div><span className="login-visual-mark">NP / ADMIN</span></div><main className="admin-login-panel"><span className="eyebrow">ADMINISTRATION</span><h2>Sign in to continue.</h2><p>Use your administrator or editor credentials.</p><AdminLoginForm /><Link className="login-home-link" href="/en">← Return to public site</Link></main></div>;
}
