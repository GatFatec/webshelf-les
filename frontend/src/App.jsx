import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ChatWidget from './components/layout/ChatWidget';

import { AuthProvider }     from './contexts/AuthContext';
import { CartProvider }     from './contexts/CartContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { CheckoutProvider } from './contexts/CheckoutContext';
import { ProductsProvider } from './contexts/ProductsContext';
import { ProtectedRoute }   from './components/ProtectedRoute';

import HomePage          from './pages/HomePage';
import CatalogPage       from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage          from './pages/CartPage';
import CheckoutPage      from './pages/CheckoutPage';
import LoginPage         from './pages/LoginPage';
import ProfilePage       from './pages/ProfilePage';
import WishlistPage      from './pages/WishlistPage';
import FaqPage           from './pages/FaqPage';
import AdminPage         from './pages/AdminPage';
import ReturnsPage       from './pages/ReturnsPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ProductsProvider>
          <CartProvider>
            <WishlistProvider>
              <CheckoutProvider>
                <Toaster
                  position="top-right"
                  containerStyle={{
                    top: 80,
                    right: 20,
                  }}
                  toastOptions={{
                    style: {
                      background: 'var(--card)',
                      color: 'var(--text)',
                      border: '1px solid var(--border2)',
                      fontSize: '13px',
                      fontFamily: 'Nunito, sans-serif',
                      zIndex: 200,
                    },
                  }}
                />
                <Routes>
                  <Route path="/"           element={<HomePage />} />
                  <Route path="/catalog"    element={<CatalogPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/cart"       element={<CartPage />} />
                  <Route path="/checkout"   element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                  <Route path="/login"      element={<LoginPage />} />
                  <Route path="/profile"    element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                  <Route path="/wishlist"   element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
                  <Route path="/faq"        element={<FaqPage />} />
                  <Route path="/returns"    element={<ProtectedRoute><ReturnsPage /></ProtectedRoute>} />
                  <Route path="/order/:orderId" element={<ProtectedRoute><OrderConfirmationPage /></ProtectedRoute>} />
                  <Route path="/admin"      element={<AdminPage />} />
                  <Route path="*"           element={<Navigate to="/" replace />} />
                </Routes>
                <ChatWidget />
              </CheckoutProvider>
            </WishlistProvider>
          </CartProvider>
        </ProductsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
