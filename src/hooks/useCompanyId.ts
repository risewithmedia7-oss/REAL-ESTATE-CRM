/**
 * Hook to safely get companyId from localStorage
 * This ensures all API calls include the company context
 */
export const useCompanyId = (): string => {
  const companyId = localStorage.getItem('companyId');
  if (!companyId) {
    console.warn('⚠️ No companyId found in localStorage. User may not be properly authenticated.');
    throw new Error('Company ID is required. Please log in again.');
  }
  return companyId;
};

/**
 * Safe version that returns null instead of throwing
 */
export const useCompanyIdSafe = (): string | null => {
  return localStorage.getItem('companyId');
};
