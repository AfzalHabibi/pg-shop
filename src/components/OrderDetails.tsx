import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axiosInstance';

interface OrderDetailsProps {
  orderId?: number;
  onClose?: () => void;
}

const OrderDetails: React.FC<OrderDetailsProps> = ({ orderId, onClose }) => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const orderIdToUse = orderId || parseInt(id || '0');

  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!orderIdToUse) return;
      
      setLoading(true);
      try {
        const response = await api.get(`/order/${orderIdToUse}`);
        if (response.data.success) {
          setOrder(response.data.data);
        } else {
          setError('Failed to load order details');
        }
      } catch (error: any) {
        setError(error.response?.data?.message || 'Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderIdToUse]);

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
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="alert alert-warning" role="alert">
        Order not found
      </div>
    );
  }

  return (
    <div className="order-details">
      {onClose && (
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="mb-0">Order Details</h3>
          <button className="btn btn-outline-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      )}

      <div className="row">
        {/* Order Summary */}
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="card-title mb-0">Order Summary</h5>
            </div>
            <div className="card-body">
              <dl className="row">
                <dt className="col-sm-4">Order Number:</dt>
                <dd className="col-sm-8">{order.orderNumber}</dd>
                
                <dt className="col-sm-4">Date:</dt>
                <dd className="col-sm-8">
                  {new Date(order.orderDate || order.createdAt).toLocaleDateString()}
                </dd>
                
                <dt className="col-sm-4">Status:</dt>
                <dd className="col-sm-8">
                  <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                    {order.status}
                  </span>
                </dd>
                
                <dt className="col-sm-4">Customer:</dt>
                <dd className="col-sm-8">
                  {order.user?.userName || 'N/A'}
                  <br />
                  <small className="custom-text-primary">{order.user?.email}</small>
                </dd>
              </dl>
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="card-title mb-0">Financial Summary</h5>
            </div>
            <div className="card-body">
              <dl className="row">
                <dt className="col-sm-6">Subtotal:</dt>
                <dd className="col-sm-6">${order.subtotal?.toFixed(2)}</dd>
                
                <dt className="col-sm-6">Tax:</dt>
                <dd className="col-sm-6">${order.taxAmount?.toFixed(2)}</dd>
                
                <dt className="col-sm-6">Shipping:</dt>
                <dd className="col-sm-6">${order.shippingAmount?.toFixed(2)}</dd>
                
                <dt className="col-sm-6">Discount:</dt>
                <dd className="col-sm-6">-${order.discountAmount?.toFixed(2)}</dd>
                
                <dt className="col-sm-6"><strong>Total:</strong></dt>
                <dd className="col-sm-6"><strong>${order.totalAmount?.toFixed(2)}</strong></dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Shipping Address */}
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="card-title mb-0">Shipping Address</h5>
            </div>
            <div className="card-body">
              {order.shippingAddress ? (
                <>
                  <p className="mb-1">{order.shippingAddress.addressLine1}</p>
                  {order.shippingAddress.addressLine2 && (
                    <p className="mb-1">{order.shippingAddress.addressLine2}</p>
                  )}
                  <p className="mb-1">
                    {order.shippingAddress.city}, {order.shippingAddress.state}
                  </p>
                  <p className="mb-1">
                    {order.shippingAddress.country} {order.shippingAddress.postalCode}
                  </p>
                  {order.shippingAddress.phoneNumber && (
                    <p className="mb-0">
                      <strong>Phone:</strong> {order.shippingAddress.phoneNumber}
                    </p>
                  )}
                </>
              ) : (
                <p className="custom-text-primary">No shipping address provided</p>
              )}
            </div>
          </div>
        </div>

        {/* Billing Address */}
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="card-title mb-0">Billing Address</h5>
            </div>
            <div className="card-body">
              {order.billingAddress ? (
                <>
                  <p className="mb-1">{order.billingAddress.addressLine1}</p>
                  {order.billingAddress.addressLine2 && (
                    <p className="mb-1">{order.billingAddress.addressLine2}</p>
                  )}
                  <p className="mb-1">
                    {order.billingAddress.city}, {order.billingAddress.state}
                  </p>
                  <p className="mb-1">
                    {order.billingAddress.country} {order.billingAddress.postalCode}
                  </p>
                  {order.billingAddress.phoneNumber && (
                    <p className="mb-0">
                      <strong>Phone:</strong> {order.billingAddress.phoneNumber}
                    </p>
                  )}
                </>
              ) : (
                <p className="custom-text-primary">Same as shipping address</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="card-title mb-0">Order Items</h5>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Discount</th>
                  <th>Tax</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item: any) => (
                  <tr key={item.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        {item.variant?.variantImages?.[0]?.url && (
                          <img 
                            src={item.variant.variantImages[0].url} 
                            alt={item.variant.name}
                            className="me-2"
                            style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                          />
                        )}
                        <div>
                          <div>{item.variant?.name}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <small className="custom-text-primary">{item.variant?.sku}</small>
                    </td>
                    <td>${item.price.toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td>-${item.discount?.toFixed(2)}</td>
                    <td>${item.tax?.toFixed(2)}</td>
                    <td>
                      <strong>
                        ${((item.price - (item.discount || 0)) * item.quantity + (item.tax || 0)).toFixed(2)}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Order Status History */}
      {order.statusHistory && order.statusHistory.length > 0 && (
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="card-title mb-0">Status History</h5>
          </div>
          <div className="card-body">
            <div className="timeline">
              {order.statusHistory.map((history: any, index: number) => (
                <div key={history.id} className="timeline-item">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <span className={`badge ${getStatusBadgeClass(history.status)} me-2`}>
                        {history.status}
                      </span>
                      {history.notes && (
                        <span className="custom-text-primary">{history.notes}</span>
                      )}
                    </div>
                    <small className="custom-text-primary">
                      {new Date(history.createdAt).toLocaleDateString()} {' '}
                      {new Date(history.createdAt).toLocaleTimeString()}
                    </small>
                  </div>
                  {index < order.statusHistory.length - 1 && <hr />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
