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

// Helper function to create user-friendly messages
const createUserFriendlyMessage = (eligibilityData: any): string => {
  if (!eligibilityData.details) return eligibilityData.reason;
  
  const { details } = eligibilityData;
  
  if (details.syncIssue) {
    return `This payment has been fully refunded. There may be refunds processed outside the system. ` +
           `${details.otherReturnsCount} other return(s) exist for this order. ` +
           `Consider checking with support or creating a return for a different order.`;
  }
  
  if (details.otherReturnsCount > 0) {
    return `This payment has been fully refunded. There are ${details.otherReturnsCount} other return(s) for this order. ` +
           `You may want to check those returns or create a new return for a different order.`;
  }
  
  return eligibilityData.reason;
};

const returnRefundApi = {
  // Create a return request
  createReturn: async (data: CreateReturnRequest): Promise<ApiResponse<Return>> => {
    try {
      console.log('Creating return with data:', data);
      const response = await api.post(`/return`, data);
      console.log('Create return response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error creating return:', error);
      throw error;
    }
  },

  // Get all returns (with filters)
  getAllReturns: async (filters?: ReturnFilters): Promise<ApiResponse<Return[]>> => {
    try {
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
    } catch (error: any) {
      console.error('Error getting all returns:', error);
      throw error;
    }
  },

  // Get return by ID
  getReturnById: async (id: number): Promise<ApiResponse<Return>> => {
    try {
      const response = await api.get(`/return/${id}`);
      return response.data;
    } catch (error: any) {
      console.error(`Error getting return ${id}:`, error);
      throw error;
    }
  },

  // Get returns by order ID
  getReturnsByOrderId: async (orderId: number, filters?: ReturnFilters): Promise<ApiResponse<Return[]>> => {
    try {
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
    } catch (error: any) {
      console.error(`Error getting returns for order ${orderId}:`, error);
      throw error;
    }
  },

  // Get returns by user ID
  getReturnsByUserId: async (userId: number, filters?: ReturnFilters): Promise<ApiResponse<Return[]>> => {
    try {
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
    } catch (error: any) {
      console.error(`Error getting returns for user ${userId}:`, error);
      throw error;
    }
  },

  // Update return (admin only)
  updateReturn: async (id: number, data: Partial<Return>): Promise<ApiResponse<Return>> => {
    try {
      const response = await api.put(`/return/${id}`, data);
      return response.data;
    } catch (error: any) {
      console.error(`Error updating return ${id}:`, error);
      throw error;
    }
  },

  // Delete return (admin only)
  deleteReturn: async (id: number): Promise<ApiResponse<boolean>> => {
    try {
      const response = await api.delete(`/return/${id}`);
      return response.data;
    } catch (error: any) {
      console.error(`Error deleting return ${id}:`, error);
      throw error;
    }
  },

  // Get return statistics
  getReturnStats: async (): Promise<ApiResponse<ReturnStats>> => {
    try {
      const response = await api.get(`/return/stats/overview`);
      return response.data;
    } catch (error: any) {
      console.error('Error getting return stats:', error);
      throw error;
    }
  },

  // Square Refund Integration APIs with enhanced error handling
  processSquareRefund: async (returnId: number, amount?: number, reason?: string): Promise<ApiResponse<any>> => {
    try {
      console.log('🔄 Processing Square refund:', { returnId, amount, reason });
      
      // Validate inputs
      if (!returnId || returnId <= 0) {
        throw new Error('Valid return ID is required');
      }

      // If no amount provided, first check eligibility to get the available amount
      if (!amount || amount <= 0) {
        console.log('📋 No amount provided, checking eligibility first...');
        const eligibilityResult = await returnRefundApi.checkSquareRefundEligibility(returnId);
        
        if (!eligibilityResult.success || !eligibilityResult.data?.eligible) {
          throw new Error(eligibilityResult.data?.reason || 'Return is not eligible for Square refund');
        }
        
        // Use the available amount from eligibility check
        amount = eligibilityResult.data.amount;
        console.log(`✅ Using available refund amount: $${amount}`);
      }

      // Convert amount to ensure it's a number
      const numericAmount = Number(amount);
      if (isNaN(numericAmount)) {
        throw new Error('Refund amount must be a valid number');
      }

      const requestData = {
        amount: numericAmount,
        reason: reason || `Refund for return #${returnId}`
      };

      console.log('Square refund request data:', requestData);
      
      const response = await api.post(`/return/${returnId}/process-square-refund`, requestData);
      
      console.log('✅ Square refund response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Square refund API error:', error);
      
      // Enhanced error handling for Square API errors
      if (error.response?.data) {
        const errorData = error.response.data;
        console.error('Square refund error details:', errorData);
        
        // Extract specific error information
        const errorMessage = errorData.msg || errorData.message || 'Square refund failed';
        const isAmountExceededError = errorMessage.includes('exceeds available refund amount');
        
        // Return a structured error response
        throw {
          ...error,
          squareError: true,
          errorCode: errorData.code || (isAmountExceededError ? 'AMOUNT_EXCEEDS_AVAILABLE' : 'SQUARE_REFUND_ERROR'),
          message: errorMessage,
          details: errorData.data || errorData.details || {},
          httpStatus: error.response.status,
          isAmountError: isAmountExceededError,
          // Extract available amount from error message if present
          availableAmount: isAmountExceededError ? returnRefundApi.extractAvailableAmount(errorMessage) : null
        };
      }
      
      throw error;
    }
  },

  // Helper method to extract available amount from error message
  extractAvailableAmount: (errorMessage: string): number | null => {
    const match = errorMessage.match(/Maximum refundable: \$([0-9,.]+)/);
    if (match && match[1]) {
      return parseFloat(match[1].replace(',', ''));
    }
    return null;
  },

  checkSquareRefundEligibility: async (returnId: number): Promise<ApiResponse<any>> => {
    try {
      console.log('🔍 Checking Square refund eligibility for return:', returnId);
      
      if (!returnId || returnId <= 0) {
        return {
          success: false,
          data: { eligible: false, reason: 'Invalid return ID' },
          message: 'Invalid return ID provided'
        };
      }

      const response = await api.get(`/return/${returnId}/square-refund-eligibility`);
      console.log('Square eligibility response:', response.data);
      
      // Enhanced handling for fully refunded payments
      if (response.data.success && !response.data.data.eligible) {
        const eligibilityData = response.data.data;
        
        // Check if it's a fully refunded payment with helpful details
        if (eligibilityData.details && eligibilityData.details.syncIssue) {
          console.warn('🚨 Sync issue detected between database and Square:', {
            squareAmount: eligibilityData.details.refundedInSquare,
            databaseAmount: eligibilityData.details.refundedInDatabase,
            otherReturns: eligibilityData.details.otherReturnsCount
          });
        }
        
        // Enhance the response with user-friendly information
        return {
          ...response.data,
          data: {
            ...eligibilityData,
            userFriendlyMessage: createUserFriendlyMessage(eligibilityData),
            actionable: true
          }
        };
      }
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Square eligibility check error:', error);
      
      if (error.response?.data) {
        return {
          success: false,
          data: { 
            eligible: false, 
            reason: error.response.data.msg || 'Eligibility check failed',
            error: error.response.data
          },
          message: error.response.data.msg || 'Failed to check eligibility'
        };
      }
      
      // Return a safe default for network errors
      return {
        success: false,
        data: { 
          eligible: false, 
          reason: 'Network error - unable to check eligibility' 
        },
        message: 'Failed to check Square refund eligibility'
      };
    }
  },

  getSquareRefundDetails: async (returnId: number): Promise<ApiResponse<any>> => {
    try {
      console.log('Getting Square refund details for return:', returnId);
      
      const response = await api.get(`/return/${returnId}/square-refund-details`);
      console.log('Square refund details response:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('Error getting Square refund details:', error);
      
      if (error.response?.data) {
        return {
          success: false,
          data: {},
          message: error.response.data.msg || 'Failed to get refund details'
        };
      }
      
      throw error;
    }
  }
};

// Refund API services
export const refundApi = {
  // Create a refund
  createRefund: async (data: CreateRefundRequest): Promise<ApiResponse<Refund>> => {
    try {
      console.log('Creating refund with data:', data);
      const response = await api.post(`/refund`, data);
      return response.data;
    } catch (error: any) {
      console.error('Error creating refund:', error);
      throw error;
    }
  },

  // Get all refunds (with filters)
  getAllRefunds: async (filters?: RefundFilters): Promise<ApiResponse<Refund[]>> => {
    try {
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
    } catch (error: any) {
      console.error('Error getting all refunds:', error);
      throw error;
    }
  },

  // Get refund by ID
  getRefundById: async (id: number): Promise<ApiResponse<Refund>> => {
    try {
      const response = await api.get(`/refund/${id}`);
      return response.data;
    } catch (error: any) {
      console.error(`Error getting refund ${id}:`, error);
      throw error;
    }
  },

  // Update refund
  updateRefund: async (id: number, data: Partial<Refund>): Promise<ApiResponse<Refund>> => {
    try {
      const response = await api.put(`/refund/${id}`, data);
      return response.data;
    } catch (error: any) {
      console.error(`Error updating refund ${id}:`, error);
      throw error;
    }
  },

  // Process refund
  processRefund: async (id: number, transactionData: any): Promise<ApiResponse<Refund>> => {
    try {
      const response = await api.post(`/refund/${id}/process`, transactionData);
      return response.data;
    } catch (error: any) {
      console.error(`Error processing refund ${id}:`, error);
      throw error;
    }
  },

  // Get refund statistics
  getRefundStats: async (): Promise<ApiResponse<RefundStats>> => {
    try {
      const response = await api.get(`/refund/stats/overview`);
      return response.data;
    } catch (error: any) {
      console.error('Error getting refund stats:', error);
      throw error;
    }
  }
};

// Order API services (for getting user orders)
export const orderApi = {
  // Get user's orders for return/refund purposes
  getUserOrders: async (userId: number): Promise<ApiResponse<Order[]>> => {
    try {
      console.log('orderApi.getUserOrders called with userId:', userId);
      console.log('Making request to:', `/order/user/${userId}`);
      
      const response = await api.get(`/order/user/${userId}`);
      console.log('orderApi.getUserOrders response:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error(`Error getting orders for user ${userId}:`, error);
      throw error;
    }
  },

  // Get order by ID
  getOrderById: async (id: number): Promise<ApiResponse<Order>> => {
    try {
      const response = await api.get(`/order/${id}`);
      return response.data;
    } catch (error: any) {
      console.error(`Error getting order ${id}:`, error);
      throw error;
    }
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
    try {
      console.log('Processing Square refund via payment API:', data);
      
      // Validate required fields
      if (!data.paymentId) {
        throw new Error('Payment ID is required');
      }
      
      if (!data.amount || data.amount <= 0) {
        throw new Error('Valid amount is required');
      }

      const response = await api.post(`/payments/square/refund`, {
        paymentId: data.paymentId,
        amount: Number(data.amount),
        reason: data.reason || 'Customer requested refund',
        returnId: data.returnId,
        orderId: data.orderId
      });
      
      console.log('Square payment refund response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error processing Square payment refund:', error);
      throw error;
    }
  },

  // Get Square refund status for return
  getRefundForReturn: async (returnId: number): Promise<ApiResponse<any>> => {
    try {
      const response = await api.get(`/payments/square/refund/return/${returnId}`);
      return response.data;
    } catch (error: any) {
      console.error(`Error getting Square refund for return ${returnId}:`, error);
      if (error.response?.status === 404) {
        return {
          success: false,
          data: null,
          message: 'No Square refund found for this return'
        };
      }
      throw error;
    }
  },

  // Get all Square refunds for user
  getUserRefunds: async (userId: number, page: number = 1, limit: number = 10): Promise<ApiResponse<any>> => {
    try {
      const response = await api.get(`/payments/square/refunds/user/${userId}?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error: any) {
      console.error(`Error getting Square refunds for user ${userId}:`, error);
      throw error;
    }
  }
};

// Utility functions for Square refunds
export const squareRefundUtils = {
  // Validate refund amount
  validateRefundAmount: (amount: number, maxAmount: number): { valid: boolean; error?: string } => {
    if (!amount || amount <= 0) {
      return { valid: false, error: 'Refund amount must be greater than 0' };
    }
    
    if (amount > maxAmount) {
      return { valid: false, error: `Refund amount cannot exceed $${maxAmount}` };
    }
    
    return { valid: true };
  },

  // Format amount for display
  formatAmount: (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  },

  // Check if refund is eligible based on time
  isRefundEligible: (paymentDate: string, maxDays: number = 120): boolean => {
    const payment = new Date(paymentDate);
    const now = new Date();
    const daysDiff = (now.getTime() - payment.getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff <= maxDays;
  }
};

// Export the main API object
export { returnRefundApi };

// Export as returnApi for backward compatibility  
export { returnRefundApi as returnApi };

// Default export
export default returnRefundApi;