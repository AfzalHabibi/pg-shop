import api from "./axiosInstance";

export interface CheckoutData {
  cartItems: any[];
  shippingData: any;
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  totalAmount: number;
  discountAmount?: number;
  couponId?: number;
}

export interface ShippingRateRequest {
  toAddress: {
    name: string;
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    phone?: string;
    email?: string;
    company?: string;
    isDefault?: boolean;
  };
  items: Array<{
    variantId: number;
    quantity: number;
  }>;
  fromAddressId?: number;
}

export interface OrderCreationResponse {
  success: boolean;
  data: {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    subtotal: number;
    taxAmount: number;
    shippingAmount: number;
    discountAmount?: number;
  };
}

export interface ShipmentCreationResponse {
  success: boolean;
  data: {
    id: string;
    status: string;
    trackingNumber?: string;
    labelUrl?: string;
  };
}

class CheckoutApiService {
  /**
   * Get shipping rates for checkout
   */
  async getShippingRates(request: ShippingRateRequest) {
    try {
      const response = await api.post("/shipping/rates/checkout", request);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to fetch shipping rates");
    }
  }

  /**
   * Create shipping address
   */
  async createShippingAddress(addressData: any) {
    try {
      const response = await api.post("/shipping/addresses", addressData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to create shipping address");
    }
  }

  /**
   * Create order
   */
  async createOrder(orderData: CheckoutData): Promise<OrderCreationResponse> {
    try {
      const response = await api.post("/order", {
        items: orderData.cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
          price: item.price,
          discount: item.discount || 0,
        })),
        shippingAddress: orderData.shippingData,
        billingAddress: orderData.shippingData,
        subtotal: orderData.subtotal,
        taxAmount: orderData.taxAmount,
        shippingAmount: orderData.shippingAmount,
        totalAmount: orderData.totalAmount,
        discountAmount: orderData.discountAmount,
        couponId: orderData.couponId,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to create order");
    }
  }

  /**
   * Create shipment
   */
  async createShipment(shipmentData: {
    orderId: string;
    toAddressId: string;
    items: any[];
    selectedOption: string;
  }): Promise<ShipmentCreationResponse> {
    try {
      const response = await api.post("/shipping/shipments", {
        orderId: shipmentData.orderId,
        toAddressId: shipmentData.toAddressId,
        items: shipmentData.items.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
        })),
        carrierAccounts: ["usps", "fedex"],
        serviceLevels: [shipmentData.selectedOption === "express" ? "usps_priority" : "fedex_ground"],
        async: false,
        metadata: `Order #${shipmentData.orderId}`,
        signatureConfirmation: true,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to create shipment");
    }
  }

  /**
   * Update order status
   */
  async updateOrderStatus(orderId: string, status: string, notes?: string) {
    try {
      const response = await api.patch(`/order/${orderId}/status`, { status, notes });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to update order status");
    }
  }

  /**
   * Update order with payment reference
   */
  async updateOrderWithPayment(orderId: string, paymentData: any) {
    try {
      const response = await api.patch(`/order/${orderId}`, paymentData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to update order with payment information");
    }
  }

  /**
   * Upload payment proof
   */
  async uploadPaymentProof(orderId: string, file: File) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post(`/order/${orderId}/payment-proof`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to upload payment proof");
    }
  }

  /**
   * Validate checkout prerequisites
   */
  async validateCheckoutState(cartItems: any[], userInfo: any) {
    const validationResults = {
      isValid: true,
      errors: [] as string[],
    };

    // Validate cart
    if (!cartItems || cartItems.length === 0) {
      validationResults.isValid = false;
      validationResults.errors.push("Cart is empty");
    }

    // Validate user authentication
    if (!userInfo || !userInfo.id) {
      validationResults.isValid = false;
      validationResults.errors.push("User authentication required");
    }

    // Validate cart items availability
    try {
      const unavailableItems = cartItems.filter(item => !item.inStock);
      if (unavailableItems.length > 0) {
        validationResults.isValid = false;
        validationResults.errors.push(
          `Some items are out of stock: ${unavailableItems.map(item => item.name).join(", ")}`
        );
      }
    } catch (error) {
      console.warn("Could not validate item availability:", error);
    }

    return validationResults;
  }

  /**
   * Calculate order totals
   */
  calculateOrderTotals(cartItems: any[], discountAmount: number = 0, shippingAmount: number = 0, taxRate: number = 0.15) {
    const subtotal = cartItems.reduce((total, item) => {
      return total + (item.price - (item.discount || 0)) * item.quantity;
    }, 0);

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const taxAmount = discountedSubtotal * taxRate;
    const totalAmount = discountedSubtotal + taxAmount + shippingAmount;

    return {
      subtotal,
      discountedSubtotal,
      taxAmount,
      shippingAmount,
      totalAmount,
      discountAmount,
    };
  }

  /**
   * Get order status for tracking
   */
  async getOrderStatus(orderId: string) {
    try {
      const response = await api.get(`/order/${orderId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to get order status");
    }
  }

  /**
   * Get shipping tracking information
   */
  async getShippingTracking(shipmentId: string) {
    try {
      const response = await api.get(`/shipping/shipments/${shipmentId}/tracking`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to get tracking information");
    }
  }
}

export default new CheckoutApiService();
