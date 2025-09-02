import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import checkoutApi from "../api/checkoutApi";
import { Container, Row, Col, Card, Badge, Spinner, Alert } from "react-bootstrap";
import { Package, Truck, MapPin, Calendar, CheckCircle, Clock, AlertTriangle } from "lucide-react";

interface OrderStatusData {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount?: number;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
  shippingAddress: {
    firstName: string;
    lastName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  shipment?: {
    id: string;
    status: string;
    trackingNumber?: string;
    carrier?: string;
    service?: string;
    estimatedDelivery?: string;
    trackingEvents?: Array<{
      status: string;
      message: string;
      location: string;
      timestamp: string;
    }>;
  };
}

const OrderTracking: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState<OrderStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (orderId) {
      fetchOrderStatus();
    }
  }, [orderId]);

  const fetchOrderStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await checkoutApi.getOrderStatus(orderId!);
      setOrderData(response.data);
      
      // If order has shipment, also fetch tracking info
      if (response.data.shipment?.id) {
        try {
          const trackingResponse = await checkoutApi.getShippingTracking(response.data.shipment.id);
          setOrderData(prev => prev ? {
            ...prev,
            shipment: {
              ...prev.shipment!,
              ...trackingResponse.data
            }
          } : null);
        } catch (trackingError) {
          console.warn("Could not fetch tracking info:", trackingError);
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to load order information");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending": return "warning";
      case "processing": return "info";
      case "approved": return "success";
      case "shipped": return "primary";
      case "delivered": return "success";
      case "cancelled": return "danger";
      case "refunded": return "secondary";
      default: return "secondary";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending": return <Clock className="me-2" size={16} />;
      case "processing": return <Package className="me-2" size={16} />;
      case "shipped": return <Truck className="me-2" size={16} />;
      case "delivered": return <CheckCircle className="me-2" size={16} />;
      case "cancelled": return <AlertTriangle className="me-2" size={16} />;
      default: return <Package className="me-2" size={16} />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(amount);
  };

  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p>Loading order information...</p>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <AlertTriangle className="me-2" />
          {error}
        </Alert>
        <div className="text-center mt-3">
          <button className="btn-outline-primary btn" onClick={() => navigate("/")}>
            Return to Home
          </button>
        </div>
      </Container>
    );
  }

  if (!orderData) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          Order not found. Please check your order number and try again.
        </Alert>
        <div className="text-center mt-3">
          <button className="btn-outline-primary btn" onClick={() => navigate("/")}>
            Return to Home
          </button>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2>Order #{orderData.orderNumber}</h2>
              <p className="text-muted mb-0">
                Placed on {formatDate(orderData.createdAt)}
              </p>
            </div>
            <Badge 
              bg={getStatusBadgeVariant(orderData.status)} 
              className="fs-6 p-2"
            >
              {getStatusIcon(orderData.status)}
              {orderData.status.charAt(0).toUpperCase() + orderData.status.slice(1).toLowerCase()}
            </Badge>
          </div>
        </Col>
      </Row>

      <Row>
        {/* Order Items */}
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">
                <Package className="me-2" size={20} />
                Order Items
              </h5>
            </Card.Header>
            <Card.Body>
              {orderData.items.map((item) => (
                <div key={item.id} className="d-flex align-items-center mb-3 pb-3 border-bottom">
                  {item.image && (
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="me-3"
                      style={{ width: "60px", height: "60px", objectFit: "cover" }}
                    />
                  )}
                  <div className="flex-grow-1">
                    <h6 className="mb-1">{item.name}</h6>
                    <p className="text-muted mb-0">Quantity: {item.quantity}</p>
                  </div>
                  <div className="text-end">
                    <strong>{formatCurrency(item.price * item.quantity)}</strong>
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>

          {/* Shipping Tracking */}
          {orderData.shipment && (
            <Card className="mb-4">
              <Card.Header>
                <h5 className="mb-0">
                  <Truck className="me-2" size={20} />
                  Shipping & Tracking
                </h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-3">
                  <Col md={6}>
                    <p className="mb-1"><strong>Tracking Number:</strong></p>
                    <p className="text-primary">{orderData.shipment.trackingNumber || "Not assigned yet"}</p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-1"><strong>Carrier:</strong></p>
                    <p>{orderData.shipment.carrier || "TBD"} - {orderData.shipment.service || "Standard"}</p>
                  </Col>
                </Row>

                {orderData.shipment.estimatedDelivery && (
                  <Row className="mb-3">
                    <Col>
                      <p className="mb-1"><strong>Estimated Delivery:</strong></p>
                      <p className="text-success">
                        <Calendar className="me-1" size={16} />
                        {formatDate(orderData.shipment.estimatedDelivery)}
                      </p>
                    </Col>
                  </Row>
                )}

                {/* Tracking Timeline */}
                {orderData.shipment.trackingEvents && orderData.shipment.trackingEvents.length > 0 && (
                  <div className="tracking-timeline">
                    <h6 className="mb-3">Tracking History</h6>
                    {orderData.shipment.trackingEvents.map((event, index) => (
                      <div key={index} className="d-flex mb-3">
                        <div className="me-3">
                          <div 
                            className="rounded-circle d-flex align-items-center justify-content-center"
                            style={{ 
                              width: "40px", 
                              height: "40px", 
                              backgroundColor: index === 0 ? "#28a745" : "#dee2e6" 
                            }}
                          >
                            {getStatusIcon(event.status)}
                          </div>
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="mb-1">{event.message}</h6>
                          <p className="text-muted mb-1">
                            <MapPin className="me-1" size={14} />
                            {event.location}
                          </p>
                          <small className="text-muted">
                            {formatDate(event.timestamp)}
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card.Body>
            </Card>
          )}
        </Col>

        {/* Order Summary & Shipping Address */}
        <Col lg={4}>
          {/* Order Summary */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Order Summary</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal:</span>
                <span>{formatCurrency(orderData.subtotal)}</span>
              </div>
              
              {orderData.discountAmount && orderData.discountAmount > 0 && (
                <div className="d-flex justify-content-between mb-2 text-success">
                  <span>Discount:</span>
                  <span>-{formatCurrency(orderData.discountAmount)}</span>
                </div>
              )}
              
              <div className="d-flex justify-content-between mb-2">
                <span>Tax:</span>
                <span>{formatCurrency(orderData.taxAmount)}</span>
              </div>
              
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping:</span>
                <span>{formatCurrency(orderData.shippingAmount)}</span>
              </div>
              
              <hr />
              
              <div className="d-flex justify-content-between fw-bold">
                <span>Total:</span>
                <span>{formatCurrency(orderData.totalAmount)}</span>
              </div>
            </Card.Body>
          </Card>

          {/* Shipping Address */}
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <MapPin className="me-2" size={20} />
                Shipping Address
              </h5>
            </Card.Header>
            <Card.Body>
              <address className="mb-0">
                {orderData.shippingAddress.firstName} {orderData.shippingAddress.lastName}<br />
                {orderData.shippingAddress.addressLine1}<br />
                {orderData.shippingAddress.addressLine2 && (
                  <>{orderData.shippingAddress.addressLine2}<br /></>
                )}
                {orderData.shippingAddress.city}, {orderData.shippingAddress.state} {orderData.shippingAddress.postalCode}<br />
                {orderData.shippingAddress.country}
              </address>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Actions */}
      <Row className="mt-4">
        <Col className="text-center">
          <button 
            className="btn-outline-primary btn me-3" 
            onClick={() => navigate("/")}
          >
            Continue Shopping
          </button>
          <button 
            className="btn btn-outline-secondary" 
            onClick={() => window.print()}
          >
            Print Order Details
          </button>
        </Col>
      </Row>
    </Container>
  );
};

export default OrderTracking;
