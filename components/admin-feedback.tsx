export function AdminFeedback({ error, saved, deleted }: { error?: string; saved?: string; deleted?: string }) {
  if (error) {
    const message = error === "invalid" ? "Please review the required fields and values." : error === "save" ? "The change could not be saved. Check the slug and try again." : error === "delete" ? "This record could not be deleted." : error === "date" ? "Enter a valid completion date." : error === "image" ? "Upload a valid HTTPS image." : error === "gallery" ? "Check the gallery images and add alt text to each one." : "Something went wrong. Please try again.";
    return <p className="admin-feedback error" role="alert">{message}</p>;
  }
  if (saved) return <p className="admin-feedback success" role="status">Changes saved.</p>;
  if (deleted) return <p className="admin-feedback success" role="status">Record deleted.</p>;
  return null;
}
