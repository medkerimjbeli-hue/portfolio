/** Dashboard skeleton: shown while admin pages fetch from the database. */
export default function AdminLoading() {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">Loading…</span>
      <div className="h-3 w-20 animate-pulse rounded bg-elevated" />
      <div className="h-8 w-64 animate-pulse rounded-lg bg-elevated" />
      <div className="panel divide-y divide-line">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <div className="h-4 flex-1 animate-pulse rounded bg-elevated" />
            <div className="h-4 w-16 animate-pulse rounded bg-elevated" />
            <div className="h-8 w-28 animate-pulse rounded bg-elevated" />
          </div>
        ))}
      </div>
    </div>
  );
}
