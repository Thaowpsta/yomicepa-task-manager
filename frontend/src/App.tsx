import { Navigate, Route, Routes } from "react-router-dom";
import { GuestRoute, ProtectedRoute } from "./components/RouteGuards";
import { SigninPage } from "./pages/SigninPage";
import { SignupPage } from "./pages/SignupPage";
import { TaskDashboardPage } from "./pages/TaskDashboardPage";
import { useAuth } from "./auth/useAuth";

const HomeRedirect = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? "/dashboard" : "/signin"} replace />;
};

export const App = () => (
  <Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route path="/signup" element={<GuestRoute><SignupPage /></GuestRoute>} />
    <Route path="/signin" element={<GuestRoute><SigninPage /></GuestRoute>} />
    <Route path="/dashboard" element={<ProtectedRoute><TaskDashboardPage /></ProtectedRoute>} />
    <Route path="*" element={<HomeRedirect />} />
  </Routes>
);