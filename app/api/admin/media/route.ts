import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/admin-access";
import { deleteR2Object, getR2Config, isR2ObjectUrl, putR2Object } from "@/lib/r2-storage";

export const runtime = "nodejs";
const maxBytes = 8 * 1024 * 1024;

function originAllowed(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000").origin; }
  catch { return false; }
}

function detectImage(bytes: Uint8Array): { type: string; extension: string } | null {
  if (bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value)) return { type: "image/png", extension: "png" };
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return { type: "image/jpeg", extension: "jpg" };
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return { type: "image/webp", extension: "webp" };
  if (bytes.length >= 6 && ["GIF87a", "GIF89a"].includes(String.fromCharCode(...bytes.slice(0, 6)))) return { type: "image/gif", extension: "gif" };
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(4, 8)) === "ftyp" && ["avif", "avis"].includes(String.fromCharCode(...bytes.slice(8, 12)))) return { type: "image/avif", extension: "avif" };
  return null;
}

export async function POST(request: Request) {
  if (!originAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const session = await requireStaff();
  const config = getR2Config();
  if (!config) return NextResponse.json({ error: "Cloudflare R2 image storage is not configured." }, { status: 503 });
  let file: FormDataEntryValue | null;
  try { file = (await request.formData()).get("file"); }
  catch { return NextResponse.json({ error: "Invalid upload." }, { status: 400 }); }
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  if (file.size < 1 || file.size > maxBytes) return NextResponse.json({ error: "Images must be no larger than 8 MB." }, { status: 413 });
  const buffer = new Uint8Array(await file.arrayBuffer());
  const detected = detectImage(buffer);
  if (!detected) return NextResponse.json({ error: "Upload a valid PNG, JPEG, WebP, AVIF or GIF image." }, { status: 415 });
  const pathname = `netpoint/${randomUUID()}.${detected.extension}`;
  try {
    const url = await putR2Object(config, pathname, buffer, detected.type);
    const asset = await db.mediaAsset.create({ data: { url, pathname, filename: file.name.split(/[\\/]/).at(-1)?.slice(0, 240) || pathname, contentType: detected.type, size: file.size, createdById: session.user.id } });
    await db.auditLog.create({ data: { actorId: session.user.id, action: "upload", entity: "media_asset", entityId: asset.id, metadata: { filename: asset.filename, size: asset.size } } });
    return NextResponse.json({ id: asset.id, url: asset.url, filename: asset.filename, contentType: asset.contentType, size: asset.size }, { status: 201 });
  } catch (error) {
    console.error("Image upload failed.", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "The image could not be stored. Try again." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  if (!originAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const session = await requireStaff();
  const config = getR2Config();
  if (!config) return NextResponse.json({ error: "Cloudflare R2 image storage is not configured." }, { status: 503 });
  const body = await request.json().catch(() => null) as { id?: unknown } | null;
  if (!body || typeof body.id !== "string") return NextResponse.json({ error: "Select a media asset." }, { status: 400 });
  try {
    const asset = await db.mediaAsset.findUnique({ where: { id: body.id } });
    if (!asset) return NextResponse.json({ error: "This asset no longer exists." }, { status: 404 });
    const [services, projects, projectImages, partners, team, settings] = await Promise.all([
      db.service.count({ where: { heroImage: asset.url } }), db.project.count({ where: { coverImage: asset.url } }),
      db.projectImage.count({ where: { url: asset.url } }), db.partner.count({ where: { logoUrl: asset.url } }),
      db.teamMember.count({ where: { portraitUrl: asset.url } }), db.siteSetting.findMany(),
    ]);
    if (services + projects + projectImages + partners + team > 0 || settings.some((item) => JSON.stringify(item.value).includes(asset.url))) {
      return NextResponse.json({ error: "This image is in use. Replace or remove its content reference first." }, { status: 409 });
    }
    const remoteDeleted = isR2ObjectUrl(config, asset.pathname, asset.url);
    if (remoteDeleted) await deleteR2Object(config, asset.pathname);
    await db.mediaAsset.delete({ where: { id: asset.id } });
    await db.auditLog.create({ data: { actorId: session.user.id, action: "delete", entity: "media_asset", entityId: asset.id, metadata: { filename: asset.filename } } });
    return NextResponse.json({ ok: true, remoteDeleted });
  } catch (error) {
    console.error("Image deletion failed.", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "The image could not be deleted." }, { status: 503 });
  }
}
