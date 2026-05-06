/**
 * Loading States — Premium dark-mode CRM loading experiences
 */

import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Table loading skeleton
 */
export const LoadingSkeletonTable: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 5,
  cols = 6,
}) => (
  <div className="w-full">
    <table className="w-full">
      <thead>
        <tr>
          {Array(cols).fill(0).map((_, i) => (
            <th key={i} className="px-4 py-3">
              <Skeleton className="h-3 w-24 bg-[rgba(201,169,110,0.08)]" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array(rows).fill(0).map((_, rowIndex) => (
          <tr key={rowIndex} className="border-t border-[rgba(201,169,110,0.06)]">
            {Array(cols).fill(0).map((_, colIndex) => (
              <td key={colIndex} className="px-4 py-4">
                <Skeleton className="h-3 w-full bg-[rgba(201,169,110,0.08)]" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/**
 * Card/Metric skeleton
 */
export const LoadingSkeletonCard: React.FC = () => (
  <div className="metric-card space-y-4">
    <div className="flex justify-between items-start">
      <Skeleton className="h-3 w-24 bg-[rgba(201,169,110,0.08)]" />
      <Skeleton className="h-6 w-6 bg-[rgba(201,169,110,0.08)]" />
    </div>
    <Skeleton className="h-8 w-20 bg-[rgba(201,169,110,0.08)]" />
    <Skeleton className="h-[1px] w-full bg-[rgba(201,169,110,0.06)]" />
  </div>
);

/**
 * Dashboard skeleton (multiple cards)
 */
export const LoadingSkeletonDashboard: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    {Array(4).fill(0).map((_, i) => (
      <LoadingSkeletonCard key={i} />
    ))}
  </div>
);

/**
 * Kanban board skeleton
 */
export const LoadingSkeletonKanban: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    {Array(3).fill(0).map((_, colIndex) => (
      <div key={colIndex} className="space-y-3">
        <Skeleton className="h-10 w-full bg-[rgba(201,169,110,0.08)]" />
        {Array(4).fill(0).map((_, cardIndex) => (
          <Skeleton key={cardIndex} className="h-24 w-full bg-[rgba(201,169,110,0.06)]" />
        ))}
      </div>
    ))}
  </div>
);

/**
 * Calendar skeleton
 */
export const LoadingSkeletonCalendar: React.FC = () => (
  <div className="space-y-4">
    <Skeleton className="h-12 w-full bg-[rgba(201,169,110,0.08)]" />
    <div className="grid grid-cols-7 gap-2">
      {Array(35).fill(0).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full bg-[rgba(201,169,110,0.06)]" />
      ))}
    </div>
  </div>
);

/**
 * Detail panel skeleton
 */
export const LoadingSkeletonDetailPanel: React.FC = () => (
  <div className="space-y-6">
    <div className="space-y-2">
      <Skeleton className="h-3 w-20 bg-[rgba(201,169,110,0.08)]" />
      <Skeleton className="h-6 w-full bg-[rgba(201,169,110,0.06)]" />
    </div>
    {Array(4).fill(0).map((_, i) => (
      <div key={i} className="space-y-2">
        <Skeleton className="h-3 w-20 bg-[rgba(201,169,110,0.08)]" />
        <Skeleton className="h-5 w-full bg-[rgba(201,169,110,0.06)]" />
      </div>
    ))}
  </div>
);

/**
 * Chart skeleton
 */
export const LoadingSkeletonChart: React.FC = () => (
  <div className="metric-card p-6">
    <Skeleton className="h-5 w-32 bg-[rgba(201,169,110,0.08)] mb-4" />
    <div className="space-y-4">
      {Array(5).fill(0).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-8 flex-1 bg-[rgba(201,169,110,0.06)]" />
          <Skeleton className="h-6 w-12 bg-[rgba(201,169,110,0.08)]" />
        </div>
      ))}
    </div>
  </div>
);

/**
 * Page-level loading state
 */
export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="flex items-center justify-center py-12">
    <div className="text-center">
      <div className="w-8 h-8 border border-[#C9A96E] border-t-transparent animate-spin mx-auto mb-4" />
      <p className="font-body text-[12px] text-[#8A8578] uppercase tracking-[0.15em]">{message}</p>
    </div>
  </div>
);

/**
 * Empty state
 */
export const EmptyState: React.FC<{ 
  icon?: React.ReactNode;
  title: string;
  message?: string;
  action?: { label: string; onClick: () => void };
}> = ({ title, message, icon, action }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4">
    {icon && <div className="mb-4 text-[#8A8578]">{icon}</div>}
    <h3 className="font-display text-xl text-[#F5F0E8] mb-1">{title}</h3>
    {message && <p className="font-body text-sm text-[#8A8578] mb-6 max-w-md">{message}</p>}
    {action && (
      <button onClick={action.onClick} className="btn-secondary">
        {action.label}
      </button>
    )}
  </div>
);

export default {
  LoadingSkeletonTable,
  LoadingSkeletonCard,
  LoadingSkeletonDashboard,
  LoadingSkeletonKanban,
  LoadingSkeletonCalendar,
  LoadingSkeletonDetailPanel,
  LoadingSkeletonChart,
  LoadingState,
  EmptyState,
};
