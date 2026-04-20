/**
 * PAGINATION UTILITY
 * Used across all list endpoints
 * 
 * Usage:
 * const { data, pagination } = await getPaginatedResults(
 *   Model,
 *   query,
 *   page,
 *   limit, 
 *   sort
 * );
 */

export const getPaginatedResults = async (
  Model,
  query = {},
  page = 1,
  limit = 10,
  sort = '-createdAt'
) => {
  // Validate inputs
  page = Math.max(1, parseInt(page) || 1);
  limit = Math.min(Math.max(1, parseInt(limit) || 10), 100); // Max 100 per page

  // Calculate skip
  const skip = (page - 1) * limit;

  // Get total count
  const total = await Model.countDocuments(query);

  // Get data
  const data = await Model.find(query)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .lean(); // Use lean for better performance

  return {
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: page < Math.ceil(total / limit),
    },
  };
};

/**
 * BUILD MULTI-TENANT QUERY
 * All queries should include companyId filter
 */
export const buildMultiTenantQuery = (baseQuery = {}, companyId) => {
  if (!companyId) {
    throw new Error('Company ID required for multi-tenant query');
  }

  return {
    ...baseQuery,
    companyId,
  };
};

/**
 * SEARCH & FILTER HELPER
 * Create search query across multiple fields
 */
export const buildSearchQuery = (searchTerm, searchFields = []) => {
  if (!searchTerm || searchFields.length === 0) {
    return {};
  }

  const searchRegex = new RegExp(searchTerm, 'i');
  
  return {
    $or: searchFields.map(field => ({
      [field]: searchRegex,
    })),
  };
};

/**
 * SORT PARSER
 * Convert sort string to MongoDB format
 * 
 * Input: '-createdAt,name'
 * Output: { createdAt: -1, name: 1 }
 */
export const parseSortString = (sortString = '-createdAt') => {
  const sortObj = {};
  
  sortString.split(',').forEach(field => {
    if (field.startsWith('-')) {
      sortObj[field.substring(1)] = -1;
    } else {
      sortObj[field] = 1;
    }
  });

  return sortObj;
};

export default {
  getPaginatedResults,
  buildMultiTenantQuery,
  buildSearchQuery,
  parseSortString,
};
