import { BrowserRouter, Routes, Route } from "react-router-dom";
import React, { useEffect, useState } from "react";

/* ADMIN */
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminInvoices from "./pages/admin/AdminInvoices";
import AdminInvoiceDetail from "./pages/admin/AdminInvoiceDetail";
import CompanySettings from "./pages/admin/CompanySettings";
import CustomerManagement from "./pages/admin/CustomerManagement";
import ProductManagement from "./pages/admin/ProductManagement";

/* Auth */
import Login from "./pages/auth/Login";
import Unauthorized from "./pages/auth/Unauthorized";
import ProtectedRoute from "./routes/ProtectedRoute";
import ProtectedLayout from "./components/layout/ProtectedLayout";

/* Supplier */
import SupplierDashboard from "./pages/supplier/SupplierDashboard";
import SupplierInvoices from "./pages/supplier/SupplierInvoices";
import CreateInvoice from "./pages/supplier/CreateInvoice";
import SupplierInvoiceDetail from "./pages/supplier/SupplierInvoiceDetail";

/* ASP */
import ASPDashboard from "./pages/asp/ASPDashboard";
import ASPValidation from "./pages/asp/ASPValidation";

/* Buyer */
import BuyerDashboard from "./pages/buyer/BuyerDashboard";
import BuyerInvoiceDetail from "./pages/buyer/BuyerInvoiceDetail";

/* FTA */
import FTAReports from "./pages/tax/FTAReports";
import FTAInvoiceDetail from "./pages/tax/FTAInvoiceDetail";

import { Toaster } from "react-hot-toast";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" reverseOrder={false} />
      <Routes>

        {/* PUBLIC */}
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        {/* ADMIN */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <ProtectedLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="invoices" element={<AdminInvoices />} />
          <Route path="companies" element={<CompanySettings />} />
          <Route path="customers" element={<CustomerManagement />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="/admin/invoice/:id" element={<AdminInvoiceDetail />} />
        </Route>


        {/* SUPPLIER */}
        <Route
          path="/supplier"
          element={
            <ProtectedRoute allowedRoles={["SUPPLIER"]}>
              <ProtectedLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<SupplierDashboard />} />
          <Route path="invoices" element={<SupplierInvoices />} />
          <Route path="create-invoice" element={<CreateInvoice />} />
          <Route path="invoice/:id" element={<SupplierInvoiceDetail />} />
        </Route>

        {/* ASP */}
        <Route
          path="/asp"
          element={
            <ProtectedRoute allowedRoles={["ASP"]}>
              <ProtectedLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<ASPDashboard />} />
          <Route path="validate/:id" element={<ASPValidation />} />
        </Route>

        {/* BUYER */}
        <Route
          path="/buyer"
          element={
            <ProtectedRoute allowedRoles={["BUYER"]}>
              <ProtectedLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<BuyerDashboard />} />
          <Route path="invoice/:id" element={<BuyerInvoiceDetail />} />
        </Route>

        {/* FTA */}
        <Route
          path="/tax"
          element={
            <ProtectedRoute allowedRoles={["FTA"]}>
              <ProtectedLayout />
            </ProtectedRoute>
          }
        >
          <Route path="reports" element={<FTAReports />} />
          <Route path="invoice/:id" element={<FTAInvoiceDetail />} />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Login />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
