import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useSocket from './hooks/useSocket'

import CustomerLayout from './layouts/CustomerLayout'
import HomePage from './pages/customer/HomePage'
import ProductsPage from './pages/customer/ProductsPage'
import ProductDetailPage from './pages/customer/ProductDetailPage'
import AboutPage from './pages/customer/AboutPage'
import ContactPage from './pages/customer/ContactPage'
import VisualizerPage from './pages/customer/VisualizerPage'
import RoomUploadPage from './pages/customer/RoomUploadPage'

import AdminLayout from './layouts/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/admin/LoginPage'
import ForgotPasswordPage from './pages/admin/ForgotPasswordPage'
import ResetPasswordPage from './pages/admin/ResetPasswordPage'
import DashboardPage from './pages/admin/DashboardPage'
import AdminProductsPage from './pages/admin/ProductsPage'
import ProductFormPage from './pages/admin/ProductFormPage'
import ProductImportPage from './pages/admin/ProductImportPage'
import CategoriesPage from './pages/admin/CategoriesPage'
import InventoryPage from './pages/admin/InventoryPage'
import EnquiriesPage from './pages/admin/EnquiriesPage'
import EnquiryDetailPage from './pages/admin/EnquiryDetailPage'
import SettingsPage from './pages/admin/SettingsPage'

// Inner component so hooks (useSocket) run inside BrowserRouter context
function AppRoutes() {
  useSocket()
  return (
    <Routes>
      {/* Customer site */}
      <Route element={<CustomerLayout />}>
        <Route path="/"             element={<HomePage />} />
        <Route path="/products"     element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/about"        element={<AboutPage />} />
        <Route path="/contact"      element={<ContactPage />} />
      </Route>

      {/* Full-screen pages (no footer) */}
      <Route path="/visualizer"   element={<VisualizerPage />} />
      <Route path="/room-upload"  element={<RoomUploadPage />} />

      {/* Admin auth pages (no layout) */}
      <Route path="/admin/login"            element={<LoginPage />} />
      <Route path="/admin/forgot-password"  element={<ForgotPasswordPage />} />
      <Route path="/admin/reset-password"   element={<ResetPasswordPage />} />

      {/* Admin panel — protected */}
      <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard"            element={<DashboardPage />} />
        <Route path="products"             element={<AdminProductsPage />} />
        <Route path="products/add"         element={<ProductFormPage />} />
        <Route path="products/import"      element={<ProductImportPage />} />
        <Route path="products/edit/:id"    element={<ProductFormPage />} />
        <Route path="categories"           element={<CategoriesPage />} />
        <Route path="inventory"            element={<InventoryPage />} />
        <Route path="enquiries"            element={<EnquiriesPage />} />
        <Route path="enquiries/:id"        element={<EnquiryDetailPage />} />
        <Route path="settings"             element={<SettingsPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
