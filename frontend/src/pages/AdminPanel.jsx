import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const AdminPanel = () => {
  const { token } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('products');

  // Stats
  const [stats, setStats] = useState({ totalSales: 0, orderCount: 0, productCount: 0 });

  // Products state
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);

  // Orders state
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Form state (for Add/Edit product)
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [stock, setStock] = useState('');

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, [token]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const response = await fetch('http://localhost:5000/api/products');
      const data = await response.json();
      if (response.ok) {
        setProducts(data);
        setStats(prev => ({ ...prev, productCount: data.length }));
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchOrders = async () => {
    if (!token) return;
    setLoadingOrders(true);
    try {
      const response = await fetch('http://localhost:5000/api/orders/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setOrders(data);
        // Calculate totals
        const total = data.reduce((acc, order) => acc + order.totalAmount, 0);
        setStats(prev => ({ ...prev, orderCount: data.length, totalSales: total }));
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  // Product CRUD Handlers
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!title || !price || !description || !category || stock === '') {
      setFormError('Please fill out all required fields');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      title,
      price: Number(price),
      description,
      image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      category,
      stock: Number(stock)
    };

    try {
      let response;
      if (editingProduct) {
        // Edit mode
        response = await fetch(`http://localhost:5000/api/products/${editingProduct._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        // Create mode
        response = await fetch('http://localhost:5000/api/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Action failed');
      }

      setFormSuccess(editingProduct ? 'Product updated successfully!' : 'Product added successfully!');
      clearForm();
      fetchProducts();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setTitle(product.title);
    setPrice(product.price);
    setDescription(product.description);
    setImage(product.image);
    setCategory(product.category);
    setStock(product.stock);
    setFormError('');
    setFormSuccess('');
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed');
      }

      alert('Product deleted successfully');
      fetchProducts();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status');
      }

      fetchOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  const clearForm = () => {
    setEditingProduct(null);
    setTitle('');
    setPrice('');
    setDescription('');
    setImage('');
    setCategory('Electronics');
    setStock('');
  };

  return (
    <div className="admin-page">
      <h1 className="admin-page-title">Admin Dashboard</h1>

      {/* Stats Cards Section */}
      <div className="admin-stats-grid">
        <div className="stat-card">
          <div className="stat-card-info">
            <span className="stat-label">Total Revenue</span>
            <h2 className="stat-value">${stats.totalSales.toFixed(2)}</h2>
          </div>
          <span className="stat-icon">💰</span>
        </div>
        <div className="stat-card">
          <div className="stat-card-info">
            <span className="stat-label">Customer Orders</span>
            <h2 className="stat-value">{stats.orderCount}</h2>
          </div>
          <span className="stat-icon">📦</span>
        </div>
        <div className="stat-card">
          <div className="stat-card-info">
            <span className="stat-label">Catalog Items</span>
            <h2 className="stat-value">{stats.productCount}</h2>
          </div>
          <span className="stat-icon">🏷</span>
        </div>
      </div>

      {/* Dashboard Section Switcher */}
      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          Manage Products
        </button>
        <button
          className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Manage Orders
        </button>
      </div>

      <div className="admin-content-section">
        {activeTab === 'products' ? (
          <div className="admin-products-layout">
            {/* Form Column */}
            <div className="admin-product-form-card">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              
              <form onSubmit={handleProductSubmit}>
                {formError && <div className="alert alert-error">{formError}</div>}
                {formSuccess && <div className="alert alert-success">{formSuccess}</div>}

                <div className="form-group">
                  <label htmlFor="product-title">Product Title *</label>
                  <input
                    type="text"
                    id="product-title"
                    placeholder="e.g. Ergonomic Office Desk"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="product-price">Price ($) *</label>
                    <input
                      type="number"
                      step="0.01"
                      id="product-price"
                      placeholder="99.99"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="product-stock">Stock Qty *</label>
                    <input
                      type="number"
                      id="product-stock"
                      placeholder="10"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="product-category">Category *</label>
                  <select
                    id="product-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home & Office">Home & Office</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="product-image">Image URL</label>
                  <input
                    type="text"
                    id="product-image"
                    placeholder="https://images.unsplash.com/..."
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="product-desc">Description *</label>
                  <textarea
                    id="product-desc"
                    placeholder="Provide a detailed description of the item features..."
                    rows="4"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  ></textarea>
                </div>

                <div className="form-actions-row">
                  <button type="submit" className="btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : editingProduct ? 'Update Product' : 'Add Product'}
                  </button>
                  {editingProduct && (
                    <button type="button" className="btn-outline" onClick={clearForm}>
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List Column */}
            <div className="admin-product-list-card">
              <h3>Product Catalog</h3>
              
              {loadingProducts ? (
                <div className="loader-container"><div className="loader"></div></div>
              ) : products.length === 0 ? (
                <p>No products in database. Add one on the left!</p>
              ) : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((prod) => (
                        <tr key={prod._id}>
                          <td>
                            <img
                              src={prod.image}
                              alt=""
                              className="table-img"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500';
                              }}
                            />
                          </td>
                          <td className="font-semibold">{prod.title}</td>
                          <td>{prod.category}</td>
                          <td>${prod.price.toFixed(2)}</td>
                          <td>
                            <span className={prod.stock === 0 ? 'text-red font-bold' : ''}>
                              {prod.stock}
                            </span>
                          </td>
                          <td>
                            <div className="table-actions">
                              <button
                                className="table-btn-edit"
                                onClick={() => handleEditClick(prod)}
                              >
                                Edit
                              </button>
                              <button
                                className="table-btn-delete"
                                onClick={() => handleDeleteClick(prod._id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Manage Orders Tab */
          <div className="admin-orders-layout">
            <h3>Customer Orders Panel</h3>
            
            {loadingOrders ? (
              <div className="loader-container"><div className="loader"></div></div>
            ) : orders.length === 0 ? (
              <p>No orders placed yet in the database.</p>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items Purchased</th>
                      <th>Total Amount</th>
                      <th>Address</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((ord) => (
                      <tr key={ord._id}>
                        <td className="font-mono text-sm">{ord._id}</td>
                        <td>
                          <div className="customer-info-cell">
                            <strong>{ord.user?.name || 'Guest User'}</strong>
                            <span>{ord.user?.email || 'N/A'}</span>
                          </div>
                        </td>
                        <td>
                          <div className="purchased-items-cell">
                            {ord.items.map((item, index) => (
                              <div key={index} className="purchased-item-tag">
                                {item.title} <span className="text-light">(x{item.quantity})</span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="font-bold">${ord.totalAmount.toFixed(2)}</td>
                        <td>
                          <div className="address-cell">
                            <span>{ord.shippingAddress.address}</span>
                            <span>
                              {ord.shippingAddress.city}, {ord.shippingAddress.zipCode}
                            </span>
                            <span>{ord.shippingAddress.country}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`status-select ${
                              ord.status === 'Delivered'
                                ? 'status-delivered'
                                : ord.status === 'Shipped'
                                ? 'status-shipped'
                                : 'status-pending'
                            }`}
                            value={ord.status}
                            onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
