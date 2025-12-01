import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import LoginPage from "@/pages/LoginPage"
import RegisterPage from "@/pages/RegisterPage" // <--- Import et
import DashboardLayout from "@/pages/DashboardLayout"
import DashboardPage from "@/pages/DashboardPage"
import ClientsPage from "@/pages/ClientsPage" // Bunu zaten eklemiştik
import ProtectedRoute from "@/components/ProtectedRoute"
import CasesPage from "./pages/CasesPage"
import TasksPage from "./pages/TasksPage"
import DocumentsPage from "./pages/DocumentsPage"
import { Toaster } from "@/components/ui/sonner"
import CalendarPage from "./pages/CalendarPage"
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} /> {/* <--- Yeni Rota */}

        {/* KORUMALI ALAN */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="cases" element={<CasesPage />} />
            <Route path="tasks" element={<TasksPage />} />
            <Route path="documents" element={<DocumentsPage />} />
            <Route path="calendar" element={<CalendarPage />} />
          </Route>
        </Route>

      </Routes>
      <Toaster position="top-right" richColors />
    </BrowserRouter>
  )
}

export default App