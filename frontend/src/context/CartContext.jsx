import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';
export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { token } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_URL = 'http://localhost:5000/api/cart';

  // Load cart: either from DB (if logged in) or localStorage (if guest)
  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      if (token) {
        try {
          // If there are guest cart items, sync them to the DB first
          const guestCart = localStorage.getItem('guestCartItems');
          if (guestCart) {
            const items = JSON.parse(guestCart);
            for (const item of items) {
              await fetch(`${API_URL}/add`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                  productId: item.product._id || item.product,
                  quantity: item.quantity
                })
              });
            }
            localStorage.removeItem('guestCartItems');
          }

          // Fetch cart from database
          const response = await fetch(API_URL, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (response.ok) {
            const data = await response.json();
            // In DB, cart items have product details populated
            setCartItems(data.items || []);
          }
        } catch (error) {
          console.error('Error fetching cart from DB:', error);
        }
      } else {
        // Load guest cart from localStorage
        const savedCart = localStorage.getItem('guestCartItems');
        if (savedCart) {
          setCartItems(JSON.parse(savedCart));
        } else {
          setCartItems([]);
        }
      }
      setLoading(false);
    };

    loadCart();
  }, [token]);

  // Save cart to local storage when it's updated (only for guests)
  useEffect(() => {
    if (!token && !loading) {
      localStorage.setItem('guestCartItems', JSON.stringify(cartItems));
    }
  }, [cartItems, token, loading]);

  // Add to cart
  const addToCart = async (product, quantity = 1) => {
    if (token) {
      try {
        const response = await fetch(`${API_URL}/add`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            productId: product._id,
            quantity
          })
        });
        const data = await response.json();
        if (response.ok) {
          setCartItems(data.items);
          return { success: true };
        } else {
          throw new Error(data.message || 'Failed to add to cart');
        }
      } catch (error) {
        return { success: false, error: error.message };
      }
    } else {
      // Guest logic
      const existingItemIndex = cartItems.findIndex(item => item.product._id === product._id);
      let updatedItems = [...cartItems];

      if (existingItemIndex > -1) {
        const newQty = updatedItems[existingItemIndex].quantity + quantity;
        if (product.stock < newQty) {
          return { success: false, error: `Cannot add more. Combined quantity exceeds stock limit of ${product.stock}.` };
        }
        updatedItems[existingItemIndex].quantity = newQty;
      } else {
        if (product.stock < quantity) {
          return { success: false, error: `Cannot add. Stock is only ${product.stock}.` };
        }
        updatedItems.push({ product, quantity });
      }

      setCartItems(updatedItems);
      return { success: true };
    }
  };

  // Update quantity
  const updateQuantity = async (productId, quantity) => {
    if (token) {
      try {
        const response = await fetch(`${API_URL}/update`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            productId,
            quantity
          })
        });
        const data = await response.json();
        if (response.ok) {
          setCartItems(data.items);
          return { success: true };
        } else {
          throw new Error(data.message || 'Failed to update quantity');
        }
      } catch (error) {
        return { success: false, error: error.message };
      }
    } else {
      // Guest logic
      const updatedItems = cartItems.map(item => {
        if (item.product._id === productId) {
          if (item.product.stock < quantity) {
            return item; // Don't change if exceeds stock
          }
          return { ...item, quantity };
        }
        return item;
      });
      setCartItems(updatedItems);
      return { success: true };
    }
  };

  // Remove from cart
  const removeFromCart = async (productId) => {
    if (token) {
      try {
        const response = await fetch(`${API_URL}/remove/${productId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (response.ok) {
          setCartItems(data.items);
          return { success: true };
        } else {
          throw new Error(data.message || 'Failed to remove item');
        }
      } catch (error) {
        return { success: false, error: error.message };
      }
    } else {
      // Guest logic
      const updatedItems = cartItems.filter(item => item.product._id !== productId);
      setCartItems(updatedItems);
      return { success: true };
    }
  };

  // Clear cart
  const clearCart = async () => {
    if (token) {
      try {
        const response = await fetch(`${API_URL}/clear`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          setCartItems([]);
        }
      } catch (error) {
        console.error('Error clearing cart from DB:', error);
      }
    } else {
      setCartItems([]);
      localStorage.removeItem('guestCartItems');
    }
  };

  // Helper values
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
