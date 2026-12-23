import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MarketplacePage from "./pages/MarketplacePage";
import EquipmentDetailsPage from "./pages/EquipmentDetailsPage";
import MyListingsPage from "./pages/MyListingsPage";
import CreateEquipmentPage from "./pages/CreateEquipmentPage";
import CreateExchangePage from "./pages/CreateExchangePage";
import ExchangesPage from "./pages/ExchangesPage";
import EditEquipmentPage from "./pages/EditEquipmentPage";

import { demo } from "./services/demo";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/marketplace" replace />} />
      {demo ? <Route path="/login" element={<Navigate to="/dashboard" replace />} /> : <Route path="/login" element={<LoginPage />} />}
      <Route path="/register" element={demo ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />
      <Route path="/marketplace" element={<MarketplacePage />} />
      <Route path="/saved" element={<MarketplacePage saved />} />
      <Route path="/equipment/:id" element={<EquipmentDetailsPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/equipment/mine" element={<MyListingsPage />} />
        <Route path="/equipment/new" element={<CreateEquipmentPage />} />
        <Route path="/equipment/:id/edit" element={<EditEquipmentPage />} />
        <Route path="/equipment/:id/exchange" element={<CreateExchangePage />} />
        <Route path="/exchanges" element={<ExchangesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
