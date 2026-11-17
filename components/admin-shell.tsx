import Link from "next/link";
import { ArrowUpRight, FileImage, Gauge, Globe2, Handshake, Inbox, Network, Settings2, Users, UserRoundCog } from "lucide-react";
import type { Role } from "@prisma/client";
import { AdminLogout } from "@/components/admin-logout";
import { BrandLogo } from "@/components/brand-logo";

const items = [
  ["Overview", "/admin", Gauge], ["Services", "/admin/services", Network], ["Projects", "/admin/projects", Globe2],
  ["Partners", "/admin/partners", Handshake], ["Team", "/admin/team", Users], ["Inquiries", "/admin/inbox", Inbox], ["Media", "/admin/media", FileImage],
] as const;

export function AdminShell({ children, name, role, pathname }: { children: React.ReactNode; name: string; role: Role; pathname: string }) {
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link href="/admin" className="admin-brand" aria-label="NETPOINT content management"><BrandLogo variant="admin" /><small>CONTROL ROOM</small></Link>
      <div className="admin-side-label">WORKSPACE</div>
      <nav className="admin-nav" aria-label="Admin navigation">
        {items.map(([label, href, Icon]) => <Link key={href} className={pathname === href ? "active" : ""} href={href}><Icon size={17} strokeWidth={1.7} /><span>{label}</span><ArrowUpRight className="admin-nav-arrow" size={13} /></Link>)}
        {role === "ADMIN" && <><Link className={pathname === "/admin/users" ? "active" : ""} href="/admin/users"><UserRoundCog size={17} strokeWidth={1.7} /><span>Staff access</span><ArrowUpRight className="admin-nav-arrow" size={13} /></Link><Link className={pathname === "/admin/settings" ? "active" : ""} href="/admin/settings"><Settings2 size={17} strokeWidth={1.7} /><span>Site settings</span><ArrowUpRight className="admin-nav-arrow" size={13} /></Link></>}
      </nav>
      <div className="admin-sidebar-bottom"><span className="admin-online-dot" />CMS / {role}<span>v1.0</span></div>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><div><span className="admin-mobile-brand">NETPOINT</span><span className="admin-top-context">CONTENT MANAGEMENT / {pathname.replace("/admin", "") || "OVERVIEW"}</span></div><div className="admin-account"><span className="admin-avatar">{name.trim().slice(0, 1).toUpperCase() || "N"}</span><span className="admin-account-name">{name}</span><AdminLogout /></div></header>
      <main className="admin-content">{children}</main>
    </div>
  </div>;
}
