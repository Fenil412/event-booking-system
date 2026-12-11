import { Card } from '@/components/ui/Card.jsx';
import Skeleton from '@/components/ui/Skeleton.jsx';

export function EventSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="overflow-hidden">
          <div className="relative">
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <Skeleton className="absolute left-3 top-3 h-5 w-20 rounded-full" />
          </div>
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex gap-2 border-t border-surface-border pt-3">
              <Skeleton className="h-9 flex-1" />
              <Skeleton className="h-9 flex-1" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default EventSkeletonGrid;
