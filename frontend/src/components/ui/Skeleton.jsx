import { cn } from '@/utils/cn.js';

export function Skeleton({ className }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-xl bg-surface-muted',
        className
      )}
    />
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
