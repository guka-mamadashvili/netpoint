"use client";

import { useEffect, useRef } from "react";

function slugify(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function AdminSlugField({ initialSlug = "", titleField = "title", label = "URL slug" }: { initialSlug?: string | null; titleField?: string; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const form = input.current?.form;
    const title = form?.elements.namedItem(titleField);
    if (!(title instanceof HTMLInputElement) || !input.current || initialSlug) return;
    const update = () => { if (input.current && !input.current.dataset.manual) input.current.value = slugify(title.value); };
    const manual = () => { if (input.current) input.current.dataset.manual = "true"; };
    title.addEventListener("input", update);
    input.current.addEventListener("input", manual);
    return () => { title.removeEventListener("input", update); input.current?.removeEventListener("input", manual); };
  }, [initialSlug, titleField]);
  return <label>{label}<span className="required">*</span><input ref={input} name="slug" defaultValue={initialSlug || ""} required maxLength={180} /><small>Generated from the title. Edit it to use a custom URL.</small></label>;
}
