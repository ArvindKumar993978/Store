import React, { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { trackPageView } from "./firebase";

import Entrance from './main/entrance.jsx';
import LoginPage from './auth/LoginPage.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import AdminDashboard from './admin/AdminDashboard.jsx';
import AddNewProductPage from './admin/AddNewProductPage.jsx';
import Sales from './admin/Sales.jsx';
import SettingsPage from "./admin/SettingsPage.jsx";
import Customer from "./admin/Customer.jsx";
import Billing from "./admin/Billing.jsx";
import CustomerReport from "./admin/CustomerReport.jsx";
import Reports from "./admin/Reports.jsx";
import StorefrontPage from "./customer/StorefrontPage.jsx";
import CreatePurchaseOrder from "./admin/CreatePurchaseOrderPage.jsx";
import CustomerProfilePage from "./admin/CustomerProfilePage.jsx";
import Billingdetails from "./admin/Billingdetails.jsx";
import StaffManagement from "./admin/StaffManagement.jsx";
import BackupData from "./admin/BackupData.jsx";
import SubscriptionPlans from "./admin/SubscriptionPlans.jsx";
import Product from "./admin/Product.jsx";
import ReportProgress from "./component/ReportProgress.jsx";
import ShoppingCart from "./customer/ShoppingCart.jsx";
import { CartProvider } from "./component/CartContext.jsx";
import { StoreProvider } from "./context/StoreContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import CheckoutPage from "./customer/CheckoutPage.jsx";
import OrderHistoryPage from "./customer/OrderHistoryPage.jsx";
import KhataBook from "./admin/KhataBook.jsx";
import CustomerSupportPage from "./customer/CustomerSupportPage.jsx";
import ShopNowPage from "./customer/ShopNowPage.jsx";
import ViewOffersPage from "./customer/ViewOffersPage.jsx";
import Employee from "./staff/employedashboard/Employe.jsx";
import EmployeeHandler from "./staff/employehandler/EmployeHandler.jsx";
import SmsNotificationBanner from "./component/SmsNotificationBanner.jsx";
import NetworkStatusBar from "./component/NetworkStatusBar.jsx";
import ErrorBoundary from "./component/ErrorBoundary.jsx";
import NotFoundPage from "./component/NotFoundPage.jsx";
import PrivacyPolicyPage from "./legal/PrivacyPolicyPage.jsx";
import TermsPage from "./legal/TermsPage.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";
import { NetworkProvider } from "./context/NetworkContext.jsx";

const withRole = (roles, element) => (
  <ProtectedRoute allowedRoles={roles}>{element}</ProtectedRoute>
);

function AnalyticsTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`, document.title);
  }, [location.pathname, location.search]);
  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <NetworkProvider>
        <AuthProvider>
          <NotificationProvider>
            <StoreProvider>
              <CartProvider>
                <AnalyticsTracker />
                <NetworkStatusBar />
                <SmsNotificationBanner />
                <Routes>
            {/* Public Portal & Auth Routes */}
            <Route path="/" element={<Entrance />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Admin Management Routes (Admin Only) */}
            <Route path="/admin" element={withRole(["admin"], <AdminDashboard />)} />
            <Route path="/dashboard" element={withRole(["admin"], <AdminDashboard />)} />
            <Route path="/product" element={withRole(["admin"], <Product />)} />
            <Route path="/add-product" element={withRole(["admin"], <AddNewProductPage />)} />
            <Route path="/sales" element={withRole(["admin"], <Sales />)} />
            <Route path="/billing" element={withRole(["admin", "staff"], <Billing />)} />
            <Route path="/khata" element={withRole(["admin"], <KhataBook />)} />
            <Route path="/customers" element={withRole(["admin"], <Customer />)} />
            <Route path="/customer" element={withRole(["admin"], <Customer />)} />
            <Route path="/customer-report" element={withRole(["admin"], <CustomerReport />)} />
            <Route path="/customer-profile" element={withRole(["admin"], <CustomerProfilePage />)} />
            <Route path="/reports" element={withRole(["admin"], <Reports />)} />
            <Route path="/settings" element={withRole(["admin"], <SettingsPage />)} />
            <Route path="/CreatePurchaseOrder" element={withRole(["admin"], <CreatePurchaseOrder />)} />
            <Route path="/billing-details" element={withRole(["admin"], <Billingdetails />)} />
            <Route path="/staff-management" element={withRole(["admin"], <StaffManagement />)} />
            <Route path="/backup-data" element={withRole(["admin"], <BackupData />)} />
            <Route path="/subscriptionPlans" element={withRole(["admin"], <SubscriptionPlans />)} />
            <Route path="/export-progress" element={withRole(["admin"], <ReportProgress isOpen={true} />)} />

            {/* Staff / Employee Portal (Staff & Admin) */}
            <Route path="/staff" element={withRole(["admin", "staff"], <Employee />)} />
            <Route path="/staff-handler" element={withRole(["admin", "staff"], <EmployeeHandler />)} />

            {/* Customer Storefront & Shopping Routes */}
            <Route path="/storefront" element={<StorefrontPage />} />
            <Route path="/shop" element={<ShoppingCart />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrderHistoryPage />} />
            <Route path="/help" element={<CustomerSupportPage />} />
            <Route path="/shopnow" element={<ShopNowPage />} />
            <Route path="/offers" element={<ViewOffersPage />} />

            {/* Legal & Compliance Pages */}
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
              </CartProvider>
            </StoreProvider>
          </NotificationProvider>
        </AuthProvider>
      </NetworkProvider>
    </ErrorBoundary>
  );
}

export default App;
