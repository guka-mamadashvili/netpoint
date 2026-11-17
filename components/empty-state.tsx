export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-state"><span className="empty-mark" aria-hidden="true">+</span><div><h3>{title}</h3><p>{detail}</p></div></div>;
}
