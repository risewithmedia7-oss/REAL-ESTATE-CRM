/**
 * LoadingSkeleton Component
 * Displays skeleton loaders for different UI states during data loading
 */

export function LoadingSkeletonTable() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="h-16 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded animate-pulse"
        />
      ))}
    </div>
  );
}

export function LoadingSkeletonCard({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="bg-white p-6 rounded-lg space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
          <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
          <div className="h-8 bg-gray-200 rounded animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function LoadingSkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2">
      {[...Array(lines)].map((_, i) => (
        <div
          key={i}
          className="h-4 bg-gray-200 rounded animate-pulse"
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}

export function LoadingSkeletonGrid({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="overflow-x-auto">
      <div className="bg-white/40 backdrop-blur-sm border border-white/60 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="grid gap-4 p-6 border-b border-[#2a1f1a]/10" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {[...Array(cols)].map((_, i) => (
            <div key={i} className="h-4 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
        {/* Rows */}
        {[...Array(rows)].map((_, rowIdx) => (
          <div key={rowIdx} className="grid gap-4 p-6 border-b border-[#2a1f1a]/5" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
            {[...Array(cols)].map((_, colIdx) => (
              <div key={colIdx} className="h-4 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function LoadingSkeletonChart() {
  return (
    <div className="admin-glass-card p-6">
      <div className="h-8 bg-gray-200 rounded w-1/3 mb-6 animate-pulse" />
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex gap-2">
            <div className="h-6 w-6 bg-gray-200 rounded animate-pulse" />
            <div className="flex-1 h-6 bg-gray-200 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function LoadingSkeletonDialog() {
  return (
    <div className="space-y-4">
      <div className="h-6 bg-gray-200 rounded w-1/2 animate-pulse" />
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse" />
            <div className="h-10 bg-gray-200 rounded animate-pulse" />
          </div>
        ))}
      </div>
      <div className="h-10 bg-gray-200 rounded animate-pulse" />
    </div>
  );
}

export function LoadingSkeletonStats() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="admin-glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-200 w-10 h-10 animate-pulse" />
            <div className="flex-1 space-y-1">
              <div className="h-3 bg-gray-200 rounded animate-pulse" />
              <div className="h-5 bg-gray-200 rounded w-2/3 animate-pulse" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
