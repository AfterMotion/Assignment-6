import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { CheckoutPage } from './pages/CheckoutPage';
import { GadgetFormPage } from './pages/GadgetFormPage';
import { InventoryPage } from './pages/InventoryPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SalesHistoryPage } from './pages/SalesHistoryPage';

export function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<InventoryPage />} />
            <Route path="/gadgets/new" element={<GadgetFormPage />} />
            <Route path="/gadgets/:id/edit" element={<GadgetFormPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/sales" element={<SalesHistoryPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
