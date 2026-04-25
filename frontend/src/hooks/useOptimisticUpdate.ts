/**
 * useOptimisticUpdate Hook
 * Provides immediate UI feedback for CREATE, UPDATE, DELETE operations
 * with automatic rollback on failure
 */

import { useState, useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';

interface OptimisticUpdateOptions<T> {
  /**
   * The current state/data
   */
  data: T | T[];

  /**
   * Function to update local state with optimistic data
   */
  onOptimisticUpdate?: (newData: T | T[]) => void;

  /**
   * Success message to show in toast
   */
  successMessage?: string;

  /**
   * Error message to show in toast
   */
  errorMessage?: string;

  /**
   * Callback when operation succeeds
   */
  onSuccess?: (result: any) => void;

  /**
   * Callback when operation fails
   */
  onError?: (error: Error) => void;

  /**
   * Whether to show toast notifications
   */
  showToasts?: boolean;

  /**
   * Custom toast duration (ms)
   */
  toastDuration?: number;
}

interface UseOptimisticUpdateResult {
  isLoading: boolean;
  error: Error | null;
  execute: (apiCall: () => Promise<any>) => Promise<any>;
}

/**
 * Hook for optimistic UI updates
 * Usage:
 * ```tsx
 * const { execute, isLoading } = useOptimisticUpdate({
 *   data: items,
 *   onOptimisticUpdate: setItems,
 *   successMessage: 'Item created successfully',
 *   errorMessage: 'Failed to create item'
 * });
 *
 * const handleCreate = async () => {
 *   const newItem = { id: 'temp-id', ...formData };
 *   await execute(() => {
 *     onOptimisticUpdate([...items, newItem]);
 *     return api.create(formData);
 *   });
 * };
 * ```
 */
export const useOptimisticUpdate = <T extends any>({
  data,
  onOptimisticUpdate,
  successMessage = 'Operation successful',
  errorMessage = 'Operation failed',
  onSuccess,
  onError,
  showToasts = true,
  toastDuration = 3000,
}: OptimisticUpdateOptions<T>): UseOptimisticUpdateResult => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(
    async (apiCall: () => Promise<any>) => {
      try {
        setIsLoading(true);
        setError(null);

        // Call the API with optimistic state already updated
        const result = await apiCall();

        // Success
        setIsLoading(false);
        setError(null);

        if (showToasts) {
          toast({
            title: 'Success',
            description: successMessage,
            duration: toastDuration,
          });
        }

        onSuccess?.(result);
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));

        setIsLoading(false);
        setError(error);

        if (showToasts) {
          toast({
            title: 'Error',
            description: errorMessage,
            variant: 'destructive',
            duration: toastDuration,
          });
        }

        onError?.(error);
        throw error;
      }
    },
    [showToasts, successMessage, errorMessage, toastDuration, toast, onSuccess, onError]
  );

  return {
    execute,
    isLoading,
    error,
  };
};

/**
 * Specialized hook for optimistic CREATE operations
 */
export const useOptimisticCreate = <T extends { id?: string; _id?: string }>(options: {
  items: T[];
  setItems: (items: T[]) => void;
  getId?: (item: T) => string;
}) => {
  const { items, setItems, getId = (item) => item.id || item._id || '' } = options;

  return useOptimisticUpdate<T>({
    data: items,
    successMessage: 'Item created successfully',
    errorMessage: 'Failed to create item',
  });
};

/**
 * Specialized hook for optimistic UPDATE operations
 */
export const useOptimisticUpdateItem = <T extends { id?: string; _id?: string }>(options: {
  items: T[];
  setItems: (items: T[]) => void;
  getId?: (item: T) => string;
}) => {
  const { items, setItems, getId = (item) => item.id || item._id || '' } = options;

  const performUpdate = useCallback(
    async (
      itemId: string,
      updates: Partial<T>,
      apiCall: () => Promise<any>
    ) => {
      // Save original state for rollback
      const originalItems = items;
      const itemIndex = items.findIndex((item) => getId(item) === itemId);

      if (itemIndex === -1) {
        throw new Error('Item not found');
      }

      // Optimistic update
      const updatedItems = [...items];
      updatedItems[itemIndex] = { ...updatedItems[itemIndex], ...updates };
      setItems(updatedItems);

      try {
        // Perform API call
        const result = await apiCall();

        toast({
          title: 'Success',
          description: 'Item updated successfully',
          duration: 3000,
        });

        return result;
      } catch (error) {
        // Rollback on error
        setItems(originalItems);

        toast({
          title: 'Error',
          description: 'Failed to update item',
          variant: 'destructive',
        });

        throw error;
      }
    },
    [items, setItems, getId]
  );

  const { toast } = useToast();

  return { performUpdate };
};

/**
 * Specialized hook for optimistic DELETE operations
 */
export const useOptimisticDelete = <T extends { id?: string; _id?: string }>(options: {
  items: T[];
  setItems: (items: T[]) => void;
  getId?: (item: T) => string;
}) => {
  const { items, setItems, getId = (item) => item.id || item._id || '' } = options;
  const { toast } = useToast();

  const performDelete = useCallback(
    async (itemId: string, apiCall: () => Promise<any>) => {
      // Save original state for rollback
      const originalItems = items;
      const itemIndex = items.findIndex((item) => getId(item) === itemId);

      if (itemIndex === -1) {
        throw new Error('Item not found');
      }

      // Optimistic delete
      const updatedItems = items.filter((_, index) => index !== itemIndex);
      setItems(updatedItems);

      try {
        // Perform API call
        await apiCall();

        toast({
          title: 'Success',
          description: 'Item deleted successfully',
          duration: 3000,
        });
      } catch (error) {
        // Rollback on error
        setItems(originalItems);

        toast({
          title: 'Error',
          description: 'Failed to delete item',
          variant: 'destructive',
        });

        throw error;
      }
    },
    [items, setItems, getId, toast]
  );

  return { performDelete };
};

/**
 * Optimistic status update hook
 * For operations like marking as read, approving, rejecting, etc.
 */
export const useOptimisticStatusUpdate = <
  T extends { id?: string; _id?: string; status?: string }
>(options: {
  items: T[];
  setItems: (items: T[]) => void;
  statusKey?: keyof T;
  getId?: (item: T) => string;
}) => {
  const {
    items,
    setItems,
    statusKey = 'status' as keyof T,
    getId = (item) => item.id || item._id || '',
  } = options;
  const { toast } = useToast();

  const updateStatus = useCallback(
    async (itemId: string, newStatus: any, apiCall: () => Promise<any>) => {
      const originalItems = items;
      const itemIndex = items.findIndex((item) => getId(item) === itemId);

      if (itemIndex === -1) {
        throw new Error('Item not found');
      }

      // Optimistic status update
      const updatedItems = [...items];
      updatedItems[itemIndex] = {
        ...updatedItems[itemIndex],
        [statusKey]: newStatus,
      };
      setItems(updatedItems);

      try {
        const result = await apiCall();

        toast({
          title: 'Success',
          description: 'Status updated successfully',
          duration: 3000,
        });

        return result;
      } catch (error) {
        setItems(originalItems);

        toast({
          title: 'Error',
          description: 'Failed to update status',
          variant: 'destructive',
        });

        throw error;
      }
    },
    [items, setItems, statusKey, getId, toast]
  );

  return { updateStatus };
};

export default useOptimisticUpdate;
