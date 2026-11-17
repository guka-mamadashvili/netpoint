"use client";

export default function PublicError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="container error-page"><span className="eyebrow"><span className="eyebrow-line" />SYSTEM / TEMPORARY ISSUE</span><h1>This page needs<br /><em>another moment.</em></h1><p>The page could not be loaded. Try again in a moment.</p><button className="button button-primary" onClick={reset}>Try again <span>↗</span></button></div>;
}
