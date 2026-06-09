import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

export const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useContext(CartContext);
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  // Checkout address state
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('');
  
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const handleQtyChange = (productId, currentQty, stock, operation) => {
    if (operation === 'inc') {
      if (currentQty < stock) {
        updateQuantity(productId, currentQty + 1);
      }
    } else {
      if (currentQty > 1) {
        updateQuantity(productId, currentQty - 1);
      }
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!token) {
      navigate('/login');
      return;
    }

    if (!address || !city || !zipCode || !country) {
      setCheckoutError('Please fill out all shipping address fields');
      return;
    }

    setCheckingOut(true);
    setCheckoutError('');

    try {
      // Structure checkout payload
      const orderPayload = {
        items: cartItems.map(item => ({
          product: item.product._id,
          quantity: item.quantity
        })),
        shippingAddress: {
          address,
          city,
          zipCode,
          country
        },
        paymentMethod: 'Cash on Delivery'
      };

      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to place order');
      }

      // Order placement succeeds: clear context cart, redirect to order success
      await clearCart();
      navigate(`/order-success?orderId=${data._id}`);
    } catch (err) {
      setCheckoutError(err.message);
    } finally {
      setCheckingOut(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="empty-cart-page">
        <div className="empty-cart-card">
          <span className="empty-cart-logo">🛒</span>
          <h2>Your Shopping Cart is Empty</h2>
          <p>Explore our wide selection of electronics, fashion, and home goods to add items to your cart!</p>
          <Link to="/" className="btn-primary">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1 className="cart-page-title">Shopping Cart</h1>

      <div className="cart-grid">
        {/* Cart Items List */}
        <div className="cart-items-section">
          {cartItems.map((item) => (
            <div key={item.product._id} className="cart-item-row">
              <img
                src={item.product.image}
                alt={item.product.title}
                className="cart-item-image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500';
                }}
              />
              <div className="cart-item-details">
                <span className="cart-item-category">{item.product.category}</span>
                <Link to={`/product/${item.product._id}`} className="cart-item-title-link">
                  <h3 className="cart-item-title">{item.product.title}</h3>
                </Link>
                <div className="cart-item-meta">
                  <span className="cart-item-price-unit">${item.product.price.toFixed(2)} each</span>
                  {item.product.stock <= 5 && (
                    <span className="cart-item-stock-warning">Only {item.product.stock} units left!</span>
                  )}
                </div>
              </div>

              {/* Quantity Changer */}
              <div className="cart-item-qty-panel">
                <div className="qty-selector">
                  <button
                    onClick={() => handleQtyChange(item.product._id, item.quantity, item.product.stock, 'dec')}
                    disabled={item.quantity <= 1}
                  >
                    -
                  </button>
                  <span className="qty-number">{item.quantity}</span>
                  <button
                    onClick={() => handleQtyChange(item.product._id, item.quantity, item.product.stock, 'inc')}
                    disabled={item.quantity >= item.product.stock}
                  >
                    +
                  </button>
                </div>
                <button
                  className="cart-item-remove-btn"
                  onClick={() => removeFromCart(item.product._id)}
                >
                  Remove
                </button>
              </div>

              <div className="cart-item-subtotal">
                <span>Total</span>
                <h4>${(item.product.price * item.quantity).toFixed(2)}</h4>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary & Checkout Form */}
        <div className="cart-summary-section">
          <div className="summary-card">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal Items</span>
              <span>
                {cartItems.reduce((acc, item) => acc + item.quantity, 0)} unit(s)
              </span>
            </div>
            <div className="summary-row">
              <span>Items Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping Fee</span>
              <span className="free-shipping">FREE</span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row total-row">
              <span>Estimated Total</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Checkout Info */}
          <div className="checkout-card">
            {user ? (
              <form className="checkout-address-form" onSubmit={handlePlaceOrder}>
                <h3>Shipping Information</h3>
                
                <div className="form-group">
                  <label htmlFor="shipping-address">Street Address</label>
                  <input
                    type="text"
                    id="shipping-address"
                    placeholder="123 Main St, Apt 4B"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="shipping-city">City</label>
                    <input
                      type="text"
                      id="shipping-city"
                      placeholder="New York"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="shipping-zip">Zip/Postal Code</label>
                    <input
                      type="text"
                      id="shipping-zip"
                      placeholder="10001"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="shipping-country">Country</label>
                  <input
                    type="text"
                    id="shipping-country"
                    placeholder="United States"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Payment Method</label>
                  <input
                    type="text"
                    value="Cash on Delivery (COD)"
                    disabled
                    className="disabled-input"
                  />
                </div>

                {checkoutError && (
                  <div className="alert alert-error">{checkoutError}</div>
                )}

                <button
                  type="submit"
                  className="btn-checkout-place"
                  disabled={checkingOut}
                >
                  {checkingOut ? 'Placing Order...' : 'Place Order (COD)'}
                </button>
              </form>
            ) : (
              <div className="checkout-guest-warning">
                <h3>Ready to Checkout?</h3>
                <p>Please log in or register a new user account to complete your transaction and shipping address details.</p>
                <Link to="/login?redirect=cart" className="btn-primary block-btn">
                  Sign In to Place Order
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
