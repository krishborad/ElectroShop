import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';

export const Home = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters State
  const [category, setCategory] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [rating, setRating] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Search keyword from URL
  const keyword = searchParams.get('keyword') || '';

  // Standard Categories list matching seed
  const categories = ['All', 'Electronics', 'Fashion', 'Home & Office'];

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        let url = `http://localhost:5000/api/products?`;
        
        if (keyword) url += `keyword=${encodeURIComponent(keyword)}&`;
        if (category && category !== 'All') url += `category=${encodeURIComponent(category)}&`;
        if (minPrice) url += `minPrice=${minPrice}&`;
        if (maxPrice) url += `maxPrice=${maxPrice}&`;
        if (rating) url += `rating=${rating}&`;

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }
        const data = await response.json();
        
        // Apply frontend sorting
        let sortedData = [...data];
        if (sortBy === 'price-asc') {
          sortedData.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price-desc') {
          sortedData.sort((a, b) => b.price - a.price);
        } else if (sortBy === 'rating') {
          sortedData.sort((a, b) => b.rating - a.rating);
        } // 'newest' is sorted by backend (createdAt desc) by default
        
        setProducts(sortedData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [keyword, category, minPrice, maxPrice, rating, sortBy]);

  const handleResetFilters = () => {
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setSortBy('newest');
  };

  return (
    <div className="home-page">
      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="hero-content">
          <h1>Upgrade Your Lifestyle</h1>
          <p>Find the best deals on premium electronics, trendy fashion, and modern home decor.</p>
        </div>
      </div>

      <div className="catalog-container">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          <div className="filter-group">
            <h3>Categories</h3>
            <div className="category-list">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`category-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>Price Range</h3>
            <div className="price-inputs">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <span>to</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <h3>Minimum Rating</h3>
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              <option value="">Any Rating</option>
              <option value="4.5">★ 4.5 & Up</option>
              <option value="4.0">★ 4.0 & Up</option>
              <option value="3.5">★ 3.5 & Up</option>
            </select>
          </div>

          <button className="reset-filters-btn" onClick={handleResetFilters}>
            Clear All Filters
          </button>
        </aside>

        {/* Main Content Area */}
        <main className="catalog-content">
          <div className="catalog-header">
            <h2 className="results-title">
              {keyword ? `Search Results for "${keyword}"` : `${category} Products`}
              <span className="results-count"> ({products.length} items found)</span>
            </h2>

            <div className="catalog-sort">
              <label htmlFor="sort-select">Sort By:</label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loader-container">
              <div className="loader"></div>
            </div>
          ) : error ? (
            <div className="alert alert-error">Error loading products: {error}</div>
          ) : products.length === 0 ? (
            <div className="empty-catalog-state">
              <h3>No Products Found</h3>
              <p>We couldn't find any items matching your current filters or search term.</p>
              <button className="btn-primary" onClick={handleResetFilters}>
                View All Products
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
