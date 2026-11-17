"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import Image from "next/image";

const imageAccept = "image/png,image/jpeg,image/webp,image/avif,image/gif";

type UploadedImage = { url?: string; filename?: string; error?: string };
type GalleryImage = { url: string; alt: string };

async function uploadImage(file: File) {
  const body = new FormData();
  body.set("file", file);
  const response = await fetch("/api/admin/media", { method: "POST", body });
  const result = await response.json().catch(() => null) as UploadedImage | null;
  if (!response.ok || !result?.url) throw new Error(result?.error || "Image upload failed.");
  return result as { url: string; filename?: string };
}

function StatusMessage({ message, error = false }: { message: string; error?: boolean }) {
  return <p className={`r2-image-status${error ? " is-error" : ""}`} aria-live="polite">{message}</p>;
}

export function R2ImageField({ label, name, value, configured, minimumDimension }: { label: string; name: string; value?: string | null; configured: boolean; minimumDimension?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const uploadInProgress = useRef(false);
  const [url, setUrl] = useState(value || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const reset = () => { setUrl(value || ""); setMessage(""); setError(false); setDimensions(null); };
    const preventSubmitDuringUpload = (event: Event) => {
      if (!uploadInProgress.current) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setMessage("Wait for the image upload to finish before saving.");
    };
    form.addEventListener("reset", reset);
    form.addEventListener("submit", preventSubmitDuringUpload, true);
    return () => {
      form.removeEventListener("reset", reset);
      form.removeEventListener("submit", preventSubmitDuringUpload, true);
    };
  }, [value]);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const fileInput = event.currentTarget;
    const file = fileInput.files?.[0];
    if (!file) return;
    uploadInProgress.current = true;
    setBusy(true);
    setMessage("Uploading to Cloudflare R2…");
    setError(false);
    try {
      const uploaded = await uploadImage(file);
      setUrl(uploaded.url);
      setDimensions(null);
      setMessage("Image uploaded. Save the form to apply it.");
    } catch (uploadError) {
      setMessage(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
      setError(true);
    } finally {
      uploadInProgress.current = false;
      setBusy(false);
      fileInput.value = "";
    }
  }

  return <div className="r2-image-field">
    <span className="r2-image-label">{label}</span>
    <input type="hidden" name={name} value={url} />
    {url ? <div className="r2-image-current">
      <div className="r2-image-preview" role="img" aria-label={`${label} preview`}><Image src={url} alt="" fill sizes="72px" unoptimized onLoad={(event) => setDimensions({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} /></div>
      <span className="r2-image-current-label">Current image</span>
    </div> : null}
    {minimumDimension && dimensions && (dimensions.width < minimumDimension || dimensions.height < minimumDimension) ? <p className="r2-image-quality-warning" role="status">This image is {dimensions.width} × {dimensions.height} px and may look soft when enlarged. Upload one at least {minimumDimension} × {minimumDimension} px.</p> : null}
    <div className="r2-image-controls">
      <input ref={input} className="r2-image-file" type="file" accept={imageAccept} disabled={!configured || busy} onChange={(event) => void handleChange(event)} aria-label={`Upload ${label.toLowerCase()}`} />
      <button className="admin-subtle-button" type="button" onClick={() => input.current?.click()} disabled={!configured || busy}>
        <ImagePlus size={14} />{busy ? "Uploading…" : url ? "Replace image" : "Upload image"}
      </button>
      {url ? <button className="r2-image-clear" type="button" onClick={() => { setUrl(""); setMessage("Image removed from this form. Save to apply the change."); setError(false); setDimensions(null); }} disabled={busy} aria-label={`Remove ${label.toLowerCase()}`}><X size={14} />Remove</button> : null}
    </div>
    <StatusMessage message={message || (configured ? `PNG, JPEG, WebP, AVIF or GIF · 8 MB maximum${minimumDimension ? ` · Use at least ${minimumDimension} × ${minimumDimension} px` : ""}` : "Add the Cloudflare R2 values to your environment to enable uploads.")} error={error} />
  </div>;
}

function parseGallery(value: string): GalleryImage[] {
  return value.split(/\r?\n/).flatMap((line) => {
    const separator = line.indexOf(" | ");
    const url = (separator < 0 ? line : line.slice(0, separator)).trim();
    if (!url) return [];
    return [{ url, alt: separator < 0 ? "" : line.slice(separator + 3).trim() }];
  });
}

export function R2ImageGalleryField({ value = "", configured }: { value?: string | null; configured: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const uploadInProgress = useRef(false);
  const [images, setImages] = useState(() => parseGallery(value || ""));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const serialized = images.map((image) => `${image.url} | ${image.alt}`).join("\n");

  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const preventSubmitDuringUpload = (event: Event) => {
      if (!uploadInProgress.current) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setMessage("Wait for the image uploads to finish before saving.");
    };
    form.addEventListener("submit", preventSubmitDuringUpload, true);
    return () => form.removeEventListener("submit", preventSubmitDuringUpload, true);
  }, []);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.currentTarget.files || []);
    if (!selectedFiles.length) return;
    const fileInput = event.currentTarget;
    uploadInProgress.current = true;
    setBusy(true);
    setError(false);
    let uploadedCount = 0;
    const failures: string[] = [];

    for (const [index, file] of selectedFiles.entries()) {
      setMessage(`Uploading image ${index + 1} of ${selectedFiles.length} to Cloudflare R2…`);
      try {
        const uploaded = await uploadImage(file);
        const alt = file.name.replace(/\.[^.]+$/, "");
        setImages((current) => [...current, { url: uploaded.url, alt }]);
        uploadedCount += 1;
      } catch (uploadError) {
        failures.push(`${file.name}: ${uploadError instanceof Error ? uploadError.message : "Upload failed."}`);
      }
    }

    uploadInProgress.current = false;
    setBusy(false);
    fileInput.value = "";
    if (failures.length) {
      setMessage(`${uploadedCount} uploaded. ${failures.join(" ")}`);
      setError(true);
    } else {
      setMessage(`${uploadedCount} image${uploadedCount === 1 ? "" : "s"} uploaded. Save the form to apply them.`);
    }
  }

  return <div className="r2-gallery-field admin-field-wide">
    <span className="r2-image-label">Gallery images</span>
    <input type="hidden" name="galleryImages" value={serialized} />
    <input ref={input} className="r2-image-file" type="file" accept={imageAccept} multiple disabled={!configured || busy} onChange={(event) => void handleChange(event)} aria-label="Upload project gallery images" />
    <button className="admin-subtle-button" type="button" onClick={() => input.current?.click()} disabled={!configured || busy}>
      <ImagePlus size={14} />{busy ? "Uploading…" : "Upload gallery images"}
    </button>
    <StatusMessage message={message || (configured ? "Select one or more images. Add alt text to each image before saving." : "Add the Cloudflare R2 values to your environment to enable uploads.")} error={error} />
    {images.length > 0 ? <div className="r2-gallery-list">{images.map((image, index) => <div className="r2-gallery-item" key={`${image.url}-${index}`}>
      <div className="r2-image-preview" role="img" aria-label={`Gallery image ${index + 1} preview`} style={{ backgroundImage: `url("${image.url}")` }} />
      <label>Image {index + 1} alt text<input value={image.alt} maxLength={300} onChange={(event) => { const alt = event.currentTarget.value; setImages((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, alt } : item)); }} /></label>
      <button className="r2-image-clear" type="button" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} disabled={busy} aria-label={`Remove gallery image ${index + 1}`}><X size={14} /></button>
    </div>)}</div> : null}
  </div>;
}
