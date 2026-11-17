"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, FileImage, Trash2, Upload } from "lucide-react";

type Asset = { id: string; url: string; pathname: string; filename: string; contentType: string; size: number; alt: string | null; createdAt: string };

export function MediaLibrary({ assets, configured }: { assets: Asset[]; configured: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState("");

  async function upload() {
    const file = input.current?.files?.[0];
    if (!file) return;
    setBusy(true); setMessage("");
    const data = new FormData(); data.set("file", file);
    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      setMessage("Image uploaded to Cloudflare R2.");
      if (input.current) input.current.value = "";
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Upload failed."); }
    finally { setBusy(false); }
  }

  async function remove(asset: Asset) {
    if (!window.confirm(`Delete ${asset.filename}?`)) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/media", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: asset.id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Delete failed.");
      setMessage(result.remoteDeleted === false ? "Removed from the library. Its original external file remains in that storage account." : "Image deleted."); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Delete failed."); }
    finally { setBusy(false); }
  }

  async function copy(url: string) {
    try { await navigator.clipboard.writeText(url); setCopied(url); window.setTimeout(() => setCopied(""), 1500); }
    catch { setMessage("Clipboard access is unavailable. Select the URL to copy it."); }
  }

  return <>
    <div className="media-upload-panel"><div className="media-upload-icon"><Upload size={18} /></div><div><strong>Upload an image</strong><p>PNG, JPEG, WebP, AVIF or GIF · 8 MB maximum</p></div><input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" disabled={!configured || busy} onChange={() => void upload()} /><button className="admin-save-button" type="button" disabled={!configured || busy} onClick={() => input.current?.click()}>{busy ? "Working…" : "Choose image"}</button></div>
    {!configured && <p className="admin-feedback error">Set CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME and R2_PUBLIC_URL to enable uploads.</p>}
    <p className="media-live-status" role="status" aria-live="polite">{message}</p>
    {assets.length ? <div className="media-grid">{assets.map((asset) => <article className="media-asset" key={asset.id}><div className="media-preview" role="img" aria-label={asset.alt || asset.filename} style={{ backgroundImage: `url("${asset.url}")` }}><span>{asset.contentType}</span></div><div className="media-asset-info"><strong title={asset.filename}>{asset.filename}</strong><small>{(asset.size / 1024).toFixed(0)} KB · {new Date(asset.createdAt).toLocaleDateString("en-GB")}</small><div className="media-asset-actions"><button onClick={() => void copy(asset.url)} disabled={busy}>{copied === asset.url ? <Check size={14} /> : <Copy size={14} />}{copied === asset.url ? "Copied" : "Copy URL"}</button><button onClick={() => void remove(asset)} disabled={busy} aria-label={`Delete ${asset.filename}`}><Trash2 size={14} /></button></div></div></article>)}</div> : <div className="admin-empty"><FileImage size={20} /><p>No media assets yet.</p><span>Uploaded images will appear here with reusable URLs.</span></div>}
  </>;
}
