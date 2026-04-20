/**
 * React Query Hooks for Common Data Operations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  propertyAPI,
  bookingAPI,
  dealAPI,
  contactAPI,
  commissionAPI,
  analyticsAPI,
} from '@/lib/api';
import { queryKeys, cacheInvalidation } from '@/utils/queryConfig';

/**
 * Properties Hooks
 */
export const useProperties = () => {
  return useQuery({
    queryKey: queryKeys.properties.lists(),
    queryFn: async () => {
      const response = await propertyAPI.getAll();
      return response.data;
    },
  });
};

export const useProperty = (id: string) => {
  return useQuery({
    queryKey: queryKeys.properties.detail(id),
    queryFn: async () => {
      const response = await propertyAPI.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateProperty = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => propertyAPI.create(data),
    onSuccess: () => {
      cacheInvalidation.properties(queryClient);
    },
  });
};

export const useUpdateProperty = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      propertyAPI.update(id, data),
    onSuccess: () => {
      cacheInvalidation.properties(queryClient);
    },
  });
};

export const useDeleteProperty = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => propertyAPI.delete(id),
    onSuccess: () => {
      cacheInvalidation.properties(queryClient);
    },
  });
};

/**
 * Bookings Hooks
 */
export const useBookings = () => {
  return useQuery({
    queryKey: queryKeys.bookings.lists(),
    queryFn: async () => {
      const response = await bookingAPI.getAll();
      return response.data;
    },
  });
};

export const useBooking = (id: string) => {
  return useQuery({
    queryKey: queryKeys.bookings.detail(id),
    queryFn: async () => {
      const response = await bookingAPI.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: string; notes: string }) =>
      bookingAPI.updateStatus(id, status, notes),
    onSuccess: () => {
      cacheInvalidation.bookings(queryClient);
    },
  });
};

/**
 * Deals Hooks
 */
export const useDeals = () => {
  return useQuery({
    queryKey: queryKeys.deals.lists(),
    queryFn: async () => {
      const response = await dealAPI.getAll();
      return response.data;
    },
  });
};

export const useDeal = (id: string) => {
  return useQuery({
    queryKey: queryKeys.deals.detail(id),
    queryFn: async () => {
      const response = await dealAPI.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateDeal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => dealAPI.create(data),
    onSuccess: () => {
      cacheInvalidation.deals(queryClient);
    },
  });
};

export const useUpdateDealStage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) =>
      dealAPI.updateStage(id, stage),
    onSuccess: () => {
      cacheInvalidation.deals(queryClient);
    },
  });
};

/**
 * Contacts Hooks
 */
export const useContacts = () => {
  return useQuery({
    queryKey: queryKeys.contacts.lists(),
    queryFn: async () => {
      const response = await contactAPI.getAll();
      return response.data;
    },
  });
};

export const useContact = (id: string) => {
  return useQuery({
    queryKey: queryKeys.contacts.detail(id),
    queryFn: async () => {
      const response = await contactAPI.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateContact = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => contactAPI.create(data),
    onSuccess: () => {
      cacheInvalidation.contacts(queryClient);
    },
  });
};

export const useDeleteContact = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => contactAPI.delete(id),
    onSuccess: () => {
      cacheInvalidation.contacts(queryClient);
    },
  });
};

/**
 * Commissions Hooks
 */
export const useCommissions = () => {
  return useQuery({
    queryKey: queryKeys.commissions.lists(),
    queryFn: async () => {
      const response = await commissionAPI.getAll();
      return response.data;
    },
  });
};

export const useCommission = (id: string) => {
  return useQuery({
    queryKey: queryKeys.commissions.detail(id),
    queryFn: async () => {
      const response = await commissionAPI.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useUpdateCommissionStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, data }: { id: string; status: string; data?: any }) =>
      commissionAPI.updateStatus(id, status, data),
    onSuccess: () => {
      cacheInvalidation.commissions(queryClient);
    },
  });
};

/**
 * Analytics Hooks
 */
export const useAnalyticsOverview = (startDate?: string, endDate?: string) => {
  return useQuery({
    queryKey: queryKeys.analytics.overview({ startDate, endDate }),
    queryFn: async () => {
      const response = await analyticsAPI.getAdminOverview(startDate || '', endDate || '');
      return response.data;
    },
    staleTime: 10 * 60 * 1000, // Cache analytics for 10 minutes
  });
};

export const useEmployeePerformance = () => {
  return useQuery({
    queryKey: queryKeys.analytics.performance(),
    queryFn: async () => {
      const response = await analyticsAPI.getEmployeePerformance();
      return response.data;
    },
    staleTime: 10 * 60 * 1000,
  });
};
