/**
 * React Query Configuration & Utilities
 * Optimized for performance with intelligent caching
 */

import { QueryClient, DefaultOptions } from '@tanstack/react-query';

/**
 * Default query configuration with optimized cache settings
 */
const defaultOptions: DefaultOptions = {
  queries: {
    // Cache data for 5 minutes by default
    staleTime: 5 * 60 * 1000,
    
    // Keep data in cache for 30 minutes
    gcTime: 30 * 60 * 1000,
    
    // Retry failed requests up to 3 times
    retry: 3,
    
    // Exponential backoff on retries
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    
    // Don't refetch on window focus by default (can be enabled per-query)
    refetchOnWindowFocus: false,
    
    // Don't refetch when component remounts
    refetchOnMount: false,
    
    // Don't refetch on reconnect
    refetchOnReconnect: false,
  },
  mutations: {
    // Retry mutations up to 1 time on failure
    retry: 1,
    
    // Retry with exponential backoff
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  },
};

/**
 * Create and configure QueryClient instance
 */
export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions,
  });
};

/**
 * Query key factory for type-safe query keys
 */
export const queryKeys = {
  // Properties
  properties: {
    all: ['properties'] as const,
    lists: () => [...queryKeys.properties.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.properties.lists(), { ...filters }] as const,
    details: () => [...queryKeys.properties.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.properties.details(), id] as const,
  },

  // Bookings
  bookings: {
    all: ['bookings'] as const,
    lists: () => [...queryKeys.bookings.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.bookings.lists(), { ...filters }] as const,
    details: () => [...queryKeys.bookings.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.bookings.details(), id] as const,
  },

  // Leads (NEW)
  leads: {
    all: ['leads'] as const,
    lists: () => [...queryKeys.leads.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.leads.lists(), { ...filters }] as const,
    details: () => [...queryKeys.leads.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.leads.details(), id] as const,
    byStage: () => [...queryKeys.leads.all, 'byStage'] as const,
    topLeads: () => [...queryKeys.leads.all, 'topLeads'] as const,
  },

  // Deals
  deals: {
    all: ['deals'] as const,
    lists: () => [...queryKeys.deals.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.deals.lists(), { ...filters }] as const,
    details: () => [...queryKeys.deals.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.deals.details(), id] as const,
  },

  // Contacts
  contacts: {
    all: ['contacts'] as const,
    lists: () => [...queryKeys.contacts.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.contacts.lists(), { ...filters }] as const,
    details: () => [...queryKeys.contacts.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.contacts.details(), id] as const,
  },

  // Commissions
  commissions: {
    all: ['commissions'] as const,
    lists: () => [...queryKeys.commissions.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.commissions.lists(), { ...filters }] as const,
    details: () => [...queryKeys.commissions.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.commissions.details(), id] as const,
  },

  // Visits
  visits: {
    all: (companyId: string) => ['visits', { companyId }] as const,
    lists: () => [...queryKeys.visits.all(''), 'list'] as const,
    details: () => [...queryKeys.visits.all(''), 'detail'] as const,
    detail: (id: string) => [...queryKeys.visits.details(), id] as const,
  },

  // Analytics
  analytics: {
    all: ['analytics'] as const,
    overview: (range: any) => [...queryKeys.analytics.all, 'overview', { ...range }] as const,
    performance: () => [...queryKeys.analytics.all, 'performance'] as const,
    reports: (params: any) => [...queryKeys.analytics.all, 'reports', { ...params }] as const,
  },

  // Auth & User
  auth: {
    all: ['auth'] as const,
    profile: () => [...queryKeys.auth.all, 'profile'] as const,
  },
};

/**
 * Cache invalidation utility
 */
export const cacheInvalidation = {
  properties: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
  },
  bookings: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
  },
  deals: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
  },
  contacts: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.contacts.all });
  },
  commissions: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.commissions.all });
  },
  all: (queryClient: QueryClient) => {
    queryClient.invalidateQueries();
  },
};

export default createQueryClient;
