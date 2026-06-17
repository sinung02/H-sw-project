import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminPage } from "./pages/AdminPage";
import { LoginPage, RegisterPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { DiaryCreatePage, DiaryDetailPage } from "./pages/DiaryPages";
import { ProfilePage } from "./pages/ProfilePage";
import { SpecialDatesPage } from "./pages/SpecialDatesPage";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<ProtectedRoute />}>
              <Route index element={<DashboardPage />} />
              <Route path="/diaries/new" element={<DiaryCreatePage />} />
              <Route path="/diaries/:id" element={<DiaryDetailPage />} />
              <Route path="/special-dates" element={<SpecialDatesPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/admin" element={<AdminPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
