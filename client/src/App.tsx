import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AdminRouteGuard } from "./components/admin/AdminRouteGuard";
import { Shell } from "./components/Shell";
import { AdminLayout } from "./components/admin/AdminLayout";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";
import { AdminApplicantDetailPage } from "./pages/admin/AdminApplicantDetailPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { AdminSettingsPage } from "./pages/admin/AdminSettingsPage";
import { ApplyPage } from "./pages/ApplyPage";
import { LandingPage } from "./pages/LandingPage";
import { RoleDetailsPage } from "./pages/RoleDetailsPage";
import { SuccessPage } from "./pages/SuccessPage";

export default function App() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminRouteGuard>
              <AdminLayout>
                <Outlet />
              </AdminLayout>
            </AdminRouteGuard>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="applicants/:id" element={<AdminApplicantDetailPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
        <Route
          path="/"
          element={
            <Shell>
              <Outlet />
            </Shell>
          }
        >
          <Route index element={<LandingPage />} />
          <Route path="roles/:roleId" element={<RoleDetailsPage />} />
          <Route path="apply/:roleId" element={<ApplyPage />} />
          <Route path="success" element={<SuccessPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AdminAuthProvider>
  );
}
