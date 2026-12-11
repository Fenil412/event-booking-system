import { cn } from '@/utils/cn.js';

export function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'skeleton-shimmer relative overflow-hidden rounded-xl bg-surface-muted/85',
        className
      )}
    />
  );
}

export function StatGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-surface-border bg-surface-card p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-9 w-9 rounded-xl" />
          </div>
          <Skeleton className="h-7 w-20" />
          <Skeleton className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="rounded-2xl border border-surface-border bg-surface-card p-4 space-y-3">
      <div className="flex items-center gap-4 border-b border-surface-border pb-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-24 hidden sm:block" />
        <Skeleton className="ml-auto h-4 w-16" />
      </div>
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4 py-2">
          <Skeleton className="h-10 w-14 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48 max-w-full" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full hidden sm:block" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ className }) {
  return (
    <div
      className={cn(
        'flex h-80 flex-col justify-between rounded-2xl border border-surface-border bg-surface-card p-5',
        className
      )}
    >
      <div className="space-y-2">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-3.5 w-64 max-w-full" />
      </div>
      <div className="flex h-48 items-end gap-3 pt-4">
        <Skeleton className="h-24 flex-1 rounded-t-lg" />
        <Skeleton className="h-36 flex-1 rounded-t-lg" />
        <Skeleton className="h-44 flex-1 rounded-t-lg" />
        <Skeleton className="h-32 flex-1 rounded-t-lg" />
        <Skeleton className="h-40 flex-1 rounded-t-lg" />
        <Skeleton className="h-28 flex-1 rounded-t-lg hidden sm:block" />
      </div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 lg:px-8">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

export default Skeleton;
