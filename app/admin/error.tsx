"use client";

import Link from "next/link";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="admin-error-page"><span className="admin-kicker">CONTROL ROOM / ERROR</span><h1>This view could not load.</h1><p>Your data has not been changed. Try again, or return to the dashboard.</p><button className="admin-save-button" onClick={reset}>Try again</button><Link href="/admin">Dashboard</Link></div>;
}
