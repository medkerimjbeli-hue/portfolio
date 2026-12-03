/**
 * Page transition: re-mounts on every navigation, so the CSS entrance replays.
 * Pure CSS (no JS gate): content is visible even before hydration, and the global
 * reduced-motion rule shortens it to an instant change.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
