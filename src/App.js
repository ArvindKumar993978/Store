import React from "react";
import { Routes, Route } from "react-router-dom";

import Entrance from './main/entrance.jsx';
import LoginPage from './auth/LoginPage.jsx';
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

function App() {
  return (
    <ErrorBoundary>
      <NetworkProvider>
        <AuthProvider>
          <NotificationProvider>
            <StoreProvider>
              <CartProvider>
                <NetworkStatusBar />
                <SmsNotificationBanner />
                <Routes>
            {/* Public Portal & Auth Routes */}
            <Route path="/" element={<Entrance />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Admin Management & POS Routes */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/dashboard" element={<AdminDashboard />} />
            <Route path="/product" element={<Product />} />
            <Route path="/add-product" element={<AddNewProductPage />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/khata" element={<KhataBook />} />
            <Route path="/customers" element={<Customer />} />
            <Route path="/customer" element={<Customer />} />
            <Route path="/customer-report" element={<CustomerReport />} />
            <Route path="/customer-profile" element={<CustomerProfilePage />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/CreatePurchaseOrder" element={<CreatePurchaseOrder />} />
            <Route path="/billing-details" element={<Billingdetails />} />
            <Route path="/staff-management" element={<StaffManagement />} />
            <Route path="/backup-data" element={<BackupData />} />
            <Route path="/subscriptionPlans" element={<SubscriptionPlans />} />
            <Route path="/export-progress" element={<ReportProgress isOpen={true} />} />

            {/* Staff / Employee Portal */}
            <Route path="/staff" element={<Employee />} />
            <Route path="/staff-handler" element={<EmployeeHandler />} />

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
