// Types based on Prisma schema
export interface User {
  id: number;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface Product {
  id: number;
  name: string;
}

export interface ProductVariant {
  id: number;
  name?: string;
  sku?: string;
  product: Product;
}

export interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  variant?: ProductVariant;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  user: User;
  items?: OrderItem[];
}

export interface ReturnItem {
  id: number;
  orderItemId: number;
  variantId?: number;
  quantity: number;
  reason?: string;
  condition?: string;
  requestedAction: 'REFUND' | 'EXCHANGE' | 'STORE_CREDIT';
  defectDescription?: string;
  photos?: string;
  orderItem?: OrderItem;
  variant?: ProductVariant;
}

export interface Return {
  id: number;
  returnNumber: string;
  orderId: number;
  userId: number;
  status: 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  returnType: 'REFUND' | 'EXCHANGE' | 'STORE_CREDIT';
  reason: string;
  customerReason?: string;
  internalReason?: string;
  returnShippingCost?: number;
  restockingFee?: number;
  returnTrackingNumber?: string;
  returnShippingMethod?: string;
  expectedReturnDate?: string;
  processedAt?: string;
  isAdvanceRefund: boolean;
  photos?: string;
  condition?: string;
  createdAt: string;
  updatedAt: string;
  user: User;
  order: Order;
  items: ReturnItem[];
  refunds?: Refund[];
}

export interface Refund {
  id: number;
  returnId: number;
  amount: number;
  method: 'ORIGINAL_PAYMENT' | 'BANK_TRANSFER' | 'STORE_CREDIT' | 'GIFT_CARD';
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  transactionId?: string;
  notes?: string;
  currency: string;
  processedAt?: string;
  processedBy?: number;
  originalPaymentId?: string;
  gatewayResponse?: string;
  refundFee?: number;
  netRefundAmount?: number;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
  return?: Return;
}

// API Request/Response types
export interface CreateReturnRequest {
  orderId: number;
  reason: string;
  customerReason?: string;
  returnType?: 'REFUND' | 'EXCHANGE' | 'STORE_CREDIT';
  returnShippingMethod?: string;
  photos?: string;
  condition?: string;
  items: {
    orderItemId: number;
    variantId?: number;
    quantity: number;
    reason?: string;
    condition?: string;
    requestedAction?: 'REFUND' | 'EXCHANGE' | 'STORE_CREDIT';
    defectDescription?: string;
    photos?: string;
  }[];
}

export interface CreateRefundRequest {
  returnId: number;
  amount: number;
  method: 'ORIGINAL_PAYMENT' | 'BANK_TRANSFER' | 'STORE_CREDIT' | 'GIFT_CARD';
  notes?: string;
  currency?: string;
  transactionId?: string;
  originalPaymentId?: string;
  refundFee?: number;
  netRefundAmount?: number;
}

export interface ReturnFilters {
  page?: number;
  limit?: number;
  status?: string;
  returnType?: string;
  orderId?: number;
  userId?: number;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface RefundFilters {
  page?: number;
  limit?: number;
  status?: string;
  returnId?: number;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ReturnStats {
  totalReturns: number;
  pendingReturns: number;
  approvedReturns: number;
  rejectedReturns: number;
  processingReturns: number;
  completedReturns: number;
}

export interface RefundStats {
  totalRefunds: number;
  pendingRefunds: number;
  completedRefunds: number;
  failedRefunds: number;
  totalAmount: number;
  totalNetAmount: number;
  totalFees: number;
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
