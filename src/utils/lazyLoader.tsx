/**
 * Lazy Loading Utilities
 * Code-split pages for better performance
 */

import { lazy, Suspense, ReactNode } from 'react';
import { LoadingState } from '@/components/LoadingStates';

/**
 * Lazy load a component with fallback loading state
 */
export const lazyWithFallback = (importFunc: () => Promise<{ default: any }>) => {
  const Component = lazy(importFunc);

  return {
    Component,
    Wrapper: ({ children }: { children?: ReactNode }) => (
      <Suspense fallback={<LoadingState message="Loading page..." />}>
        <Component />
      </Suspense>
    ),
  };
};

/**
 * Simpler lazy component wrapper
 */
export const LazyRoute = lazy;

/**
 * Suspense boundary for lazy-loaded routes
 */
export const RouteLoadingSuspense = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<LoadingState message="Loading page..." />}>
    {children}
  </Suspense>
);

export default lazyWithFallback;
