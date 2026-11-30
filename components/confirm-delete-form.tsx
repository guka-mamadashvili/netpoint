"use client";

import type { Locale } from "@/lib/i18n";

export function ConfirmDeleteForm({ id, action, label, confirmation, locale }: {
  id: string;
  action: (form: FormData) => void | Promise<void>;
  label: string;
  confirmation: string;
  locale: Locale;
}) {
  return <form action={action} onSubmit={(event) => {
    if (!window.confirm(confirmation)) event.preventDefault();
  }}>
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="lang" value={locale} />
    <button className="admin-delete-button" type="submit">{label}</button>
  </form>;
}
