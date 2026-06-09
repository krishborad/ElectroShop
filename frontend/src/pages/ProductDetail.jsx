import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

export const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Local quantity state
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [btnText, setBtnText] = useState('Add to Cart');
  const [feedbackMsg, setFeedbackMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`http://localhost:5000/api/products/${id}`);
        if (!response.ok) {
          throw new Error('Product not found or network error');
        }
        const data = await response.json();
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleQtyChange = (type) => {
    if (type === 'inc') {
      if (quantity < product.stock) {
        setQuantity(quantity + 1);
      }
    } else {
      if (quantity > 1) {
        setQuantity(quantity - 1);
      }
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    setBtnText('Adding to Cart...');
    setFeedbackMsg({ type: '', text: '' });

    const result = await addToCart(product, quantity);

    setAdding(false);
    if (result.success) {
      setBtnText('Added! ✔');
      setFeedbackMsg({ type: 'success', text: `Successfully added ${quantity} item(s) to your cart!` });
      setTimeout(() => {
        setBtnText('Add to Cart');
      }, 2000);
    } else {
      setBtnText('Add to Cart');
      setFeedbackMsg({ type: 'error', text: result.error || 'Failed to add item to cart.' });
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const floor = Math.floor(rating || 0);
    for (let i = 1; i <= 5; i++) {
      if (i <= floor) {
        stars.push(<span key={i} className="detail-star filled">★</span>);
      } else if (i - 0.5 <= (rating || 0)) {
        stars.push(<span key={i} className="detail-star half">★</span>);
      } else {
        stars.push(<span key={i} className="detail-star empty">★</span>);
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="detail-error-container">
        <h2>Oops! Product not found</h2>
        <p>{error}</p>
        <Link to="/" className="btn-primary">Back to Homepage</Link>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="product-detail-page">
      <div className="breadcrumb">
        <Link to="/">Home</Link> &gt; <span>{product.category}</span> &gt; <span>{product.title}</span>
      </div>

      <div className="detail-grid">
        {/* Product Image Column */}
        <div className="detail-image-sec">
          <div className="detail-image-card">
            <img src={product.image} alt={product.title} onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500';
            }} />
          </div>
        </div>

        {/* Product Info Column */}
        <div className="detail-info-sec">
          <span className="detail-category-badge">{product.category}</span>
          <h1 className="detail-title">{product.title}</h1>
          
          <div className="detail-rating-container">
            <div className="stars-wrapper">{renderStars(product.rating)}</div>
            <span className="rating-value">{product.rating.toFixed(1)}</span>
            <span className="rating-separator">|</span>
            <span className="detail-review-count">{product.reviewCount} customer reviews</span>
          </div>

          <div className="detail-price-box">
            <span className="detail-price">${product.price.toFixed(2)}</span>
            <span className="detail-tax-notice">Inclusive of all local taxes</span>
          </div>

          <div className="detail-divider"></div>

          <div className="detail-description">
            <h3>Product Overview</h3>
            <p>{product.description}</p>
          </div>

          <div className="detail-divider"></div>

          {/* Cart Actions Panel */}
          <div className="detail-actions-panel">
            <div className="stock-status">
              Status:{' '}
              {product.stock > 0 ? (
                <span className="stock-in">In Stock ({product.stock} available)</span>
              ) : (
                <span className="stock-out">Out of Stock</span>
              )}
            </div>

            {product.stock > 0 && (
              <div className="qty-selector-container">
                <span className="qty-label">Quantity:</span>
                <div className="qty-selector">
                  <button onClick={() => handleQtyChange('dec')} disabled={quantity <= 1}>
                    -
                  </button>
                  <span className="qty-number">{quantity}</span>
                  <button onClick={() => handleQtyChange('inc')} disabled={quantity >= product.stock}>
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="action-buttons">
              <button
                className={`btn-add-to-cart ${product.stock === 0 ? 'disabled' : ''} ${btnText.includes('Added') ? 'success' : ''}`}
                onClick={handleAddToCart}
                disabled={product.stock === 0 || adding}
              >
                {product.stock === 0 ? 'Out of Stock' : btnText}
              </button>
              
              <Link to="/cart" className="btn-go-to-cart">
                Go to Cart
              </Link>
            </div>

            {feedbackMsg.text && (
              <div className={`detail-feedback alert alert-${feedbackMsg.type}`}>
                {feedbackMsg.text}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
