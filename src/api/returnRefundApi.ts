import api from './axiosInstance';
import {
  Return,
  Refund,
  CreateReturnRequest,
  CreateRefundRequest,
  ReturnFilters,
  RefundFilters,
  ReturnStats,
  RefundStats,
  ApiResponse,
  Order
} from '../types/returnRefund';

// Return API services
export const returnApi = {
  // Create a return request
  createReturn: async (data: CreateReturnRequest): Promise<ApiResponse<Return>> => {
    const response = await api.post(`/return`, data);
    return response.data;
  },

  // Get all returns (with filters)
  getAllReturns: async (filters?: ReturnFilters): Promise<ApiResponse<Return[]>> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    const response = await api.get(`/return?${params.toString()}`);
    return response.data;
  },

  // Get return by ID
  getReturnById: async (id: number): Promise<ApiResponse<Return>> => {
    const response = await api.get(`/return/${id}`);
    return response.data;
  },

  // Get returns by order ID
  getReturnsByOrderId: async (orderId: number, filters?: ReturnFilters): Promise<ApiResponse<Return[]>> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    const response = await api.get(`/return/order/${orderId}?${params.toString()}`);
    return response.data;
  },

  // Get returns by user ID
  getReturnsByUserId: async (userId: number, filters?: ReturnFilters): Promise<ApiResponse<Return[]>> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    const response = await api.get(`/return/user/${userId}?${params.toString()}`);
    return response.data;
  },

  // Update return (admin only)
  updateReturn: async (id: number, data: Partial<Return>): Promise<ApiResponse<Return>> => {
    const response = await api.put(`/return/${id}`, data);
    return response.data;
  },

  // Delete return (admin only)
  deleteReturn: async (id: number): Promise<ApiResponse<boolean>> => {
    const response = await api.delete(`/return/${id}`);
    return response.data;
  },

  // Get return statistics
  getReturnStats: async (): Promise<ApiResponse<ReturnStats>> => {
    const response = await api.get(`/return/stats/overview`);
    return response.data;
  },

  // Square Refund Integration APIs
  processSquareRefund: async (returnId: number, amount: number, reason?: string): Promise<ApiResponse<any>> => {
    const response = await api.post(`/return/${returnId}/process-square-refund`, {
      amount,
      reason
    });
    return response.data;
  },

  checkSquareRefundEligibility: async (returnId: number): Promise<ApiResponse<any>> => {
    const response = await api.get(`/return/${returnId}/square-refund-eligibility`);
    return response.data;
  },

  getSquareRefundDetails: async (returnId: number): Promise<ApiResponse<any>> => {
    const response = await api.get(`/return/${returnId}/square-refund-details`);
    return response.data;
  }
};

// Refund API services
export const refundApi = {
  // Create a refund
  createRefund: async (data: CreateRefundRequest): Promise<ApiResponse<Refund>> => {
    const response = await api.post(`/refund`, data);
    return response.data;
  },

  // Get all refunds (with filters)
  getAllRefunds: async (filters?: RefundFilters): Promise<ApiResponse<Refund[]>> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    const response = await api.get(`/refund?${params.toString()}`);
    return response.data;
  },

  // Get refund by ID
  getRefundById: async (id: number): Promise<ApiResponse<Refund>> => {
    const response = await api.get(`/refund/${id}`);
    return response.data;
  },

  // Update refund
  updateRefund: async (id: number, data: Partial<Refund>): Promise<ApiResponse<Refund>> => {
    const response = await api.put(`/refund/${id}`, data);
    return response.data;
  },

  // Process refund
  processRefund: async (id: number, transactionData: any): Promise<ApiResponse<Refund>> => {
    const response = await api.post(`/refund/${id}/process`, transactionData);
    return response.data;
  },

  // Get refund statistics
  getRefundStats: async (): Promise<ApiResponse<RefundStats>> => {
    const response = await api.get(`/refund/stats/overview`);
    return response.data;
  }
};

// Order API services (for getting user orders)
export const orderApi = {
  // Get user's orders for return/refund purposes
  getUserOrders: async (userId: number): Promise<ApiResponse<Order[]>> => {
    console.log('orderApi.getUserOrders called with userId:', userId);
    console.log('Making request to:', `/order/user/${userId}`);
    const response = await api.get(`/order/user/${userId}`);
    console.log('orderApi.getUserOrders response:', response.data);
    return response.data;
  },

  // Get order by ID
  getOrderById: async (id: number): Promise<ApiResponse<Order>> => {
    const response = await api.get(`/order/${id}`);
    return response.data;
  }
};

// Square Payment Refund API services
export const squareRefundApi = {
  // Process Square refund for return
  processRefund: async (data: {
    paymentId: string;
    amount: number;
    reason?: string;
    returnId?: number;
    orderId?: number;
  }): Promise<ApiResponse<any>> => {
    const response = await api.post(`/payments/square/refund`, data);
    return response.data;
  },

  // Get Square refund status for return
  getRefundForReturn: async (returnId: number): Promise<ApiResponse<any>> => {
    const response = await api.get(`/payments/square/refund/return/${returnId}`);
    return response.data;
  },

  // Get all Square refunds for user
  getUserRefunds: async (userId: number, page: number = 1, limit: number = 10): Promise<ApiResponse<any>> => {
    const response = await api.get(`/payments/square/refunds/user/${userId}?page=${page}&limit=${limit}`);
    return response.data;
  }
};
