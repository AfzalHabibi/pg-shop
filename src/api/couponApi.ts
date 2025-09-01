import api from "./axiosInstance";

// Types for coupon functionality
export interface CouponValidationRequest {
  code: string;
  orderAmount: number;
  userId?: number;
  categoryIds?: number[];
  productIds?: number[];
}

export interface CouponValidationResponse {
  valid: boolean;
  message: string;
  coupon?: {
    id: number;
    code: string;
    type: string;
    value: number;
    description?: string;
    minimumAmount?: number;
    maximumDiscount?: number;
  };
  discount?: number; // Changed from discountAmount to discount to match backend
  freeShipping?: boolean;
}

export interface ApplyCouponRequest {
  orderId: string | number;
}

export interface ApplyCouponResponse {
  success: boolean;
  message: string;
  coupon?: CouponDetails;
  order?: {
    id: number;
    orderNumber: string;
    totalAmount: number;
    discountAmount?: number;
  };
}

export interface CouponDetails {
  id: number;
  code: string;
  type: "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SHIPPING";
  value: number;
  description?: string;
  status: "ACTIVE" | "INACTIVE" | "DELETED";
  startsAt?: string;
  expiresAt?: string;
  minimumAmount?: number;
  maximumDiscount?: number;
  usageLimit?: number;
  userUsageLimit?: number;
  currentUsage?: number;
  createdAt: string;
  updatedAt: string;
}

class CouponApi {
  /**
   * Validate a coupon code
   * @param data Coupon validation request
   * @returns Promise<CouponValidationResponse>
   */
  async validateCoupon(data: CouponValidationRequest): Promise<CouponValidationResponse> {
    try {
      const response = await api.post("/coupons/validate", data);
      return response.data.data || response.data;
    } catch (error: unknown) {
      console.error("Error validating coupon:", error);
      const err = error as { response?: { data?: { msg?: string } }; message?: string };
      throw new Error(err.response?.data?.msg || err.message || "Failed to validate coupon");
    }
  }

  /**
   * Get coupon details by code
   * @param code Coupon code
   * @returns Promise<CouponDetails>
   */
  async getCouponByCode(code: string): Promise<CouponDetails> {
    try {
      const response = await api.get(`/coupons/code/${code}`);
      return response.data.data || response.data;
    } catch (error: unknown) {
      console.error("Error getting coupon by code:", error);
      const err = error as { response?: { data?: { msg?: string } }; message?: string };
      throw new Error(err.response?.data?.msg || err.message || "Failed to get coupon");
    }
  }

  /**
   * Apply a coupon to an order
   * @param couponId Coupon ID
   * @param data Apply coupon request
   * @returns Promise<ApplyCouponResponse>
   */
  async applyCouponToOrder(couponId: number, data: ApplyCouponRequest): Promise<ApplyCouponResponse> {
    try {
      const response = await api.post(`/coupons/${couponId}/apply`, data);
      return response.data.data || response.data;
    } catch (error: unknown) {
      console.error("Error applying coupon:", error);
      const err = error as { response?: { data?: { msg?: string } }; message?: string };
      throw new Error(err.response?.data?.msg || err.message || "Failed to apply coupon");
    }
  }
}

export const couponApi = new CouponApi();
export default couponApi;
