import React from 'react';

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h4>ElectroShop</h4>
          <p>
            Your ultimate destination for top-quality consumer electronics, modern fashion accessories, and premium home goods.
          </p>
        </div>
        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/">About Us</a></li>
            <li><a href="/">Contact Support</a></li>
            <li><a href="/">Privacy Policy</a></li>
            <li><a href="/">Terms of Service</a></li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>We Accept</h4>
          <div className="payment-icons">
            <span className="payment-icon">💳 Credit Card</span>
            <span className="payment-icon">💵 Cash on Delivery</span>
            <span className="payment-icon">📱 Mobile UPI</span>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} ElectroShop. All rights reserved. Developed with ❤️.</p>
      </div>
    </footer>
  );
};
