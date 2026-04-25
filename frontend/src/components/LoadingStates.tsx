/**
 * Enhanced Loading Skeletons & States
 * Professional loading experiences for all pages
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
          {Array(cols)
            .fill(0)
            .map((_, i) => (
              <th key={i} className="px-6 py-3">
                <Skeleton className="h-4 w-24" />
              </th>
            ))}
        </tr>
      </thead>
      <tbody>
        {Array(rows)
          .fill(0)
          .map((_, rowIndex) => (
            <tr key={rowIndex} className="border-t">
              {Array(cols)
                .fill(0)
                .map((_, colIndex) => (
                  <td key={colIndex} className="px-6 py-4">
                    <Skeleton className="h-4 w-full" />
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
  <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
    <div className="flex justify-between items-start">
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-8 w-8 rounded-full" />
    </div>
    <Skeleton className="h-10 w-24" />
    <Skeleton className="h-4 w-48" />
  </div>
);

/**
 * Dashboard skeleton (multiple cards)
 */
export const LoadingSkeletonDashboard: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {Array(4)
      .fill(0)
      .map((_, i) => (
        <LoadingSkeletonCard key={i} />
      ))}
  </div>
);

/**
 * Kanban board skeleton
 */
export const LoadingSkeletonKanban: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    {Array(3)
      .fill(0)
      .map((_, colIndex) => (
        <div key={colIndex} className="space-y-3">
          <Skeleton className="h-10 w-full" />
          {Array(4)
            .fill(0)
            .map((_, cardIndex) => (
              <Skeleton key={cardIndex} className="h-32 w-full rounded-lg" />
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
    <Skeleton className="h-12 w-full" />
    <div className="grid grid-cols-7 gap-2">
      {Array(35)
        .fill(0)
        .map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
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
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-full" />
    </div>
    {Array(4)
      .fill(0)
      .map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-6 w-full" />
        </div>
      ))}
  </div>
);

/**
 * Chart skeleton
 */
export const LoadingSkeletonChart: React.FC = () => (
  <div className="bg-white rounded-lg border border-gray-200 p-6">
    <Skeleton className="h-6 w-32 mb-4" />
    <div className="space-y-4">
      {Array(5)
        .fill(0)
        .map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
    </div>
  </div>
);

/**
 * page-level loading state
 */
export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="flex items-center justify-center py-12">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4" />
      <p className="text-gray-600">{message}</p>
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
    {icon && <div className="mb-4 text-gray-400">{icon}</div>}
    <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
    {message && <p className="text-gray-600 mb-6 max-w-md">{message}</p>}
    {action && (
      <button
        onClick={action.onClick}
        className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
      >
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
