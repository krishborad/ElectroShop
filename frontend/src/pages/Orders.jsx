import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const Orders = () => {
  const { token } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('http://localhost:5000/api/orders/my-orders', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!response.ok) {
          throw new Error('Failed to fetch order history');
        }
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token]);

  const getStatusClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'status-delivered';
      case 'Shipped':
        return 'status-shipped';
      default:
        return 'status-pending';
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-error">Error: {error}</div>;
  }

  return (
    <div className="orders-page">
      <h1 className="orders-title">Your Order History</h1>

      {orders.length === 0 ? (
        <div className="empty-orders-card">
          <span>📦</span>
          <h3>No Orders Placed Yet</h3>
          <p>You haven't ordered anything yet. Browse our products catalog and check out some items!</p>
          <Link to="/" className="btn-primary">Browse Catalog</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-item-card">
              {/* Order Header Info */}
              <div className="order-item-header">
                <div className="header-meta-group">
                  <span className="meta-label">ORDER ID</span>
                  <span className="meta-value font-mono">{order._id}</span>
                </div>
                <div className="header-meta-group">
                  <span className="meta-label">DATE PLACED</span>
                  <span className="meta-value">{formatDate(order.createdAt)}</span>
                </div>
                <div className="header-meta-group">
                  <span className="meta-label">TOTAL PAID</span>
                  <span className="meta-value total-paid">${order.totalAmount.toFixed(2)}</span>
                </div>
                <div className="header-meta-group">
                  <span className="meta-label">STATUS</span>
                  <span className={`status-badge ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order Details Body */}
              <div className="order-item-body">
                <div className="order-products-list">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="order-product-row">
                      <div className="product-row-info">
                        <strong>{item.title}</strong>
                        <span className="product-qty-tag">Qty: {item.quantity}</span>
                      </div>
                      <span className="product-price-tag">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="order-shipping-summary">
                  <h4>Delivery Address</h4>
                  <p>{order.shippingAddress.address}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.zipCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                  <div className="payment-tag">
                    Method: <strong>{order.paymentMethod}</strong>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
