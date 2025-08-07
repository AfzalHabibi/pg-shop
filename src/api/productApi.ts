import api from "./axiosInstance";

/**
 * Increment view count for a specific product variant
 * @param variantId - The ID of the product variant
 * @returns Promise with the updated variant data
 */
export const incrementVariantViewCount = async (variantId: number) => {
  try {
    const response = await api.patch(`/product-variant/${variantId}/increment-view`);
    return response.data;
  } catch (error: any) {
    console.error('Error incrementing variant view count:', error);
    throw new Error(error.response?.data?.message || 'Failed to increment view count');
  }
};

/**
 * Increment view count for a specific product variant (silent - no error throwing)
 * @param variantId - The ID of the product variant
 */
export const incrementVariantViewCountSilent = async (variantId: number) => {
  try {
    await api.patch(`/product-variant/${variantId}/increment-view`);
  } catch (error) {
    // Silent fail - we don't want view count errors to affect user experience
    console.warn('Failed to increment view count for variant:', variantId, error);
  }
};
