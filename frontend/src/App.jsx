import { useEffect } from "react";
import { Outlet, Route, Routes, useLocation } from "react-router";
import { useAuthStore } from "./store/useAuthStore";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";
import ChatBot from "./components/ChatBot";
import ProtectedRoute from "./components/ProtectedRoute";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Company from "./pages/Company";
import NotFound from "./pages/NotFound";

function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="min-h-screen">
      <Navbar />
      <main><Outlet /></main>
      <ChatBot />
      <Toast />
    </div>
  );
}

export default function App() {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  useEffect(() => { fetchMe(); }, [fetchMe]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Jobs />} />
        <Route path="jobs/:id" element={<JobDetail />} />
        <Route path="company/:id" element={<Company />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
