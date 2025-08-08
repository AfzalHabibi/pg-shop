import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchOrders, 
  fetchOrdersByUserId, 
  updateOrder, 
  deleteOrder 
} from '../redux/slices/orderSlice';
import { RootState } from '../redux/store';
import { useAuth } from '../context/AuthContext';

interface OrdersManagementProps {
  userOnly?: boolean; // If true, show only current user's orders
  showActions?: boolean; // Show action buttons
  pageSize?: number;
}

const OrdersManagement: React.FC<OrdersManagementProps> = ({
  userOnly = true,
  showActions = true,
  pageSize = 10
}) => {
  const dispatch = useDispatch();
  const { orders, loading, error } = useSelector((state: RootState) => state.orders);
  const { userInformation } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const user = userInformation() as any;

  useEffect(() => {
    if (userOnly && user?.id) {
      // @ts-ignore
      dispatch(fetchOrdersByUserId(user.id));
    } else {
      // @ts-ignore
      dispatch(fetchOrders());
    }
  }, [dispatch, userOnly, user?.id]);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      // @ts-ignore
      await dispatch(updateOrder({ id: orderId, status: newStatus }));
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };

  const handleDeleteOrder = async (orderId: number) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        // @ts-ignore
        await dispatch(deleteOrder(orderId));
      } catch (error) {
        console.error('Failed to delete order:', error);
      }
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesStatus = !statusFilter || order.status === statusFilter;
    const matchesSearch = !searchTerm || 
      order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user?.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  const getStatusBadgeClass = (status: string) => {
    const statusClasses: { [key: string]: string } = {
      'PENDING': 'bg-warning text-dark',
      'PROCESSING': 'bg-info',
      'APPROVED': 'bg-success',
      'REJECTED': 'bg-danger',
      'OUT_FOR_DELIVERY': 'custom-bg-primary',
      'DELIVERING': 'custom-bg-primary',
      'SHIPPED': 'custom-bg-primary',
      'DELIVERED': 'bg-success',
      'CANCELLED': 'bg-secondary',
      'RETURN_REQUESTED': 'bg-warning text-dark',
      'RETURNED': 'bg-warning text-dark',
      'REFUNDED': 'bg-info',
      'DELETED': 'bg-dark',
      'COMPLETED': 'bg-success'
    };
    
    return statusClasses[status] || 'bg-secondary';
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        Error loading orders: {error}
      </div>
    );
  }

  return (
    <div className="orders-management">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="mb-0">
          {userOnly ? 'My Orders' : 'All Orders'} ({filteredOrders.length})
        </h3>
      </div>

      {/* Filters */}
      <div className="row mb-3">
        <div className="col-md-6">
          <input
            type="text"
            className="custom-form-control"
            placeholder="Search by order number, user name, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <select
            className="custom-form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PROCESSING">Processing</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
            <option value="DELIVERING">Delivering</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="COMPLETED">Completed</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th>Order #</th>
              <th>Date</th>
              {!userOnly && <th>Customer</th>}
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Addresses</th>
              {showActions && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={userOnly ? 6 : 7} className="text-center py-4">
                  No orders found
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>{order.orderNumber}</strong>
                    <br />
                    <small className="custom-text-primary">ID: {order.id}</small>
                  </td>
                  <td>
                    {new Date(order.orderDate || order.createdAt).toLocaleDateString()}
                    <br />
                    <small className="custom-text-primary">
                      {new Date(order.orderDate || order.createdAt).toLocaleTimeString()}
                    </small>
                  </td>
                  {!userOnly && (
                    <td>
                      {order.user?.userName || 'N/A'}
                      <br />
                      <small className="custom-text-primary">{order.user?.email}</small>
                    </td>
                  )}
                  <td>
                    <div className="small">
                      {order.items.slice(0, 2).map((item, index) => (
                        <div key={item.id}>
                          {item.variant?.name} (x{item.quantity})
                          {item.variant?.sku && (
                            <span className="custom-text-primary"> - {item.variant.sku}</span>
                          )}
                        </div>
                      ))}
                      {order.items.length > 2 && (
                        <div className="custom-text-primary">
                          +{order.items.length - 2} more items
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <strong>${order.totalAmount.toFixed(2)}</strong>
                    <br />
                    <small className="custom-text-primary">
                      Subtotal: ${order.subtotal?.toFixed(2)}<br />
                      Tax: ${order.taxAmount?.toFixed(2)}<br />
                      Shipping: ${order.shippingAmount?.toFixed(2)}
                    </small>
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    {order.shippingAddress && (
                      <div className="small">
                        <strong>Shipping:</strong><br />
                        {order.shippingAddress.addressLine1}<br />
                        {order.shippingAddress.city}, {order.shippingAddress.state}<br />
                        {order.shippingAddress.country} {order.shippingAddress.postalCode}
                      </div>
                    )}
                  </td>
                  {showActions && (
                    <td>
                      <div className="btn-group-vertical btn-group-sm">
                        {!userOnly && (
                          <select
                            className="custom-form-select custom-form-select-sm mb-1"
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          >
                            <option value="PENDING">Pending</option>
                            <option value="PROCESSING">Processing</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REJECTED">Rejected</option>
                            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                            <option value="DELIVERING">Delivering</option>
                            <option value="SHIPPED">Shipped</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELLED">Cancelled</option>
                            <option value="COMPLETED">Completed</option>
                          </select>
                        )}
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteOrder(order.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Items Details Modal could be added here */}
    </div>
  );
};

export default OrdersManagement;
