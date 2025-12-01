import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {
  // Token var mı diye bakıyoruz
  const token = localStorage.getItem("token");

  // Token yoksa Login sayfasına şutla
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Token varsa içeriği (Outlet) göster
  return <Outlet />;
}