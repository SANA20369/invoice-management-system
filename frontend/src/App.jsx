import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import InvoiceList from "./pages/InvoiceList";
import CreateInvoice from "./pages/CreateInvoice";
import EditInvoice from "./pages/EditInvoice"; 

function App() {
  return (
    <Routes>

      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Clients */}
      <Route
        path="/clients"
        element={
          <ProtectedRoute>
            <Layout>
              <Clients />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Invoice List */}
      <Route
        path="/invoices"
        element={
          <ProtectedRoute>
            <Layout>
              <InvoiceList />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Create Invoice */}
      <Route
        path="/create-invoice"
        element={
          <ProtectedRoute>
            <Layout>
              <CreateInvoice />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Edit Invoice */}
      <Route
  path="/edit-invoice/:id"
  element={
    <ProtectedRoute>
      <Layout>
        <EditInvoice />
      </Layout>
    </ProtectedRoute>
  }
/>
      

      {/* Default Redirect */}
      <Route path="*" element={<Navigate to="/login" />} />

    </Routes>
  );
}

export default App;