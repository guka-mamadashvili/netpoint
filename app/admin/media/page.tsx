import { AdminShell } from "@/components/admin-shell";
import { MediaLibrary } from "@/components/media-library";
import { requireStaff } from "@/lib/admin-access";
import { db } from "@/lib/db";
import { isR2Configured } from "@/lib/r2-storage";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await requireStaff();
  const assets = await db.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return <AdminShell name={session.user.name} role={session.user.role} pathname="/admin/media"><div className="admin-page-heading"><div><span className="admin-kicker">LIBRARY / PUBLIC IMAGES</span><h1>Media</h1><p>Upload and reuse approved public site imagery.</p></div><span className="admin-inbox-count">{assets.length.toString().padStart(2, "0")} ASSETS</span></div><MediaLibrary assets={assets.map((asset) => ({ ...asset, createdAt: asset.createdAt.toISOString() }))} configured={isR2Configured()} /></AdminShell>;
}
