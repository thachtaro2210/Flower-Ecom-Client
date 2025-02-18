import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Layout
import MainLayout from '../components/layout/MainLayout.jsx';

// Pages
import HomePage from '../pages/HomePage.jsx';
import ProductListPage from '../pages/ProductListPage.jsx';
import ProductDetailPage from '../pages/ProductDetailPage.jsx';
import CartPage from '../pages/CartPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import VNPayReturnPage from '../pages/VNPayReturnPage.jsx';

// Protected pages
import CheckoutPage from '../pages/CheckoutPage.jsx';
import OrderHistoryPage from '../pages/OrderHistoryPage.jsx';
import OrderDetailPage from '../pages/OrderDetailPage.jsx';

// Protected Route Wrapper
import ProtectedRoute from './ProtectedRoute.jsx';

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/checkout/vnpay-return" element={<VNPayReturnPage />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrderHistoryPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Route>

        {/* Fallback not found */}
        <Route path="*" element={<div style={{ textAlign: 'center', padding: '5rem 0' }}>Trang không tồn tại.</div>} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
