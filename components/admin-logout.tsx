"use client";

import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function AdminLogout() {
  return <button className="admin-logout" onClick={async () => { await authClient.signOut(); window.location.href = "/admin/login"; }} aria-label="Sign out"><LogOut size={15} /><span>Sign out</span></button>;
}
