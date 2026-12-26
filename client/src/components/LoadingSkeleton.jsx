export function StatsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="h-28 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="h-3.5 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-4 h-7 w-16 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-3 h-2.5 w-32 rounded bg-zinc-100 dark:bg-zinc-800/70" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="border-b border-zinc-100 px-5 py-3.5 dark:border-zinc-800">
        <div className="h-3.5 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 px-5 py-4">
            <div className="h-4 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 flex-1 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="hidden h-5 w-20 animate-pulse rounded-full bg-zinc-200 sm:block dark:bg-zinc-800" />
            <div className="hidden h-5 w-20 animate-pulse rounded-full bg-zinc-100 md:block dark:bg-zinc-800/70" />
          </div>
        ))}
      </div>
    </div>
  );
}

