import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

export const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || '';

  return (
    <div className="order-success-page">
      <div className="success-card">
        <div className="success-checkmark-wrapper">
          <div className="success-checkmark">✔</div>
        </div>
        <h1>Thank You For Your Order!</h1>
        <p className="success-subtitle">
          Your order has been placed successfully. We are preparing it for delivery.
        </p>

        {orderId && (
          <div className="success-order-box">
            <span className="order-box-label">Order Reference ID:</span>
            <code className="order-box-id">{orderId}</code>
          </div>
        )}

        <div className="success-info-notice">
          <p>
            We will call/email you once your items ship. Standard Cash on Delivery is applicable upon doorstep delivery.
          </p>
        </div>

        <div className="success-actions">
          <Link to="/orders" className="btn-primary">
            View My Orders
          </Link>
          <Link to="/" className="btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};
