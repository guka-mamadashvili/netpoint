import Link from "next/link";

export default function NotFound() {
  return <div className="not-found container"><span className="eyebrow"><span className="eyebrow-line" />404 / NOT FOUND</span><h1>This page is<br /><em>off the map.</em></h1><p>The page may have moved or is no longer available.</p><Link className="button button-primary" href="/en">Return home <span>↗</span></Link></div>;
}
