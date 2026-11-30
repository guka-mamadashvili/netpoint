import { messages, type Locale } from "@/lib/i18n";

export function AdminFeedback({ error, saved, deleted, locale = "en", deletedLabel }: { error?: string; saved?: string; deleted?: string; locale?: Locale; deletedLabel?: string }) {
  const feedback = messages(locale).admin.feedback;
  if (error) {
    const message = feedback[error as keyof typeof feedback] || feedback.other;
    return <p className="admin-feedback error" role="alert">{message}</p>;
  }
  if (saved) return <p className="admin-feedback success" role="status">{feedback.saved}</p>;
  if (deleted) return <p className="admin-feedback success" role="status">{deletedLabel || feedback.recordDeleted}</p>;
  return null;
}
