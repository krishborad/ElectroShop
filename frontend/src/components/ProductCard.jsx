import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

export const ProductCard = ({ product }) => {
  const { addToCart } = useContext(CartContext);
  const [adding, setAdding] = useState(false);
  const [btnText, setBtnText] = useState('Add to Cart');
  const [errorMsg, setErrorMsg] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault(); // Prevent navigating if wrapped in a Link, though we keep Link target specific
    setAdding(true);
    setErrorMsg('');
    setBtnText('Adding...');

    const result = await addToCart(product, 1);

    setAdding(false);
    if (result.success) {
      setBtnText('Added! ✔');
      setTimeout(() => {
        setBtnText('Add to Cart');
      }, 1500);
    } else {
      setBtnText('Add to Cart');
      setErrorMsg(result.error || 'Failed to add');
      setTimeout(() => {
        setErrorMsg('');
      }, 3000);
    }
  };

  // Helper to render stars
  const renderStars = (rating) => {
    const stars = [];
    const floor = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      if (i <= floor) {
        stars.push(<span key={i} className="star filled">★</span>);
      } else if (i - 0.5 <= rating) {
        stars.push(<span key={i} className="star half">★</span>);
      } else {
        stars.push(<span key={i} className="star empty">★</span>);
      }
    }
    return stars;
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`} className="product-card-image-link">
        <div className="product-image-container">
          <img src={product.image} alt={product.title} onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500';
          }} />
          {product.stock === 0 && <span className="badge-out-of-stock">Out of Stock</span>}
          {product.stock > 0 && product.stock <= 3 && <span className="badge-low-stock">Only {product.stock} left!</span>}
        </div>
      </Link>
      
      <div className="product-card-details">
        <span className="product-card-category">{product.category}</span>
        <Link to={`/product/${product._id}`} className="product-card-title-link">
          <h3 className="product-card-title">{product.title}</h3>
        </Link>
        
        <div className="product-card-rating">
          <div className="stars-wrapper">{renderStars(product.rating)}</div>
          <span className="rating-count">({product.reviewCount || 0})</span>
        </div>

        <div className="product-card-footer">
          <span className="product-card-price">${product.price.toFixed(2)}</span>
          <button
            className={`product-card-add-btn ${product.stock === 0 ? 'disabled' : ''} ${btnText.includes('Added') ? 'success' : ''}`}
            onClick={handleAdd}
            disabled={product.stock === 0 || adding}
          >
            {product.stock === 0 ? 'Sold Out' : btnText}
          </button>
        </div>
        
        {errorMsg && <div className="product-card-error">{errorMsg}</div>}
      </div>
    </div>
  );
};
