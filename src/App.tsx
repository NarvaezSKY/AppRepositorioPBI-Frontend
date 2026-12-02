import { Navigate, Route, Routes } from "react-router-dom"
import { useAuth } from "./context/auth-context"
import { AppLayout } from "./components/app-layout"
import { ModuleSidebarLayout } from "./components/module-sidebar-layout"
import { LoginPage } from "./pages/login-page"
import { ModulesPage } from "./pages/modules-page"
import { ReportsPage } from "./pages/reports-page"
import { ReportViewerPage } from "./pages/report-viewer-page"
import type { ReactNode } from "react"

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isHydrated } = useAuth()
  if (!isHydrated) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-muted">Cargando...</div>
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  const { isAuthenticated, isHydrated } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={
          !isHydrated ? (
            <div className="flex min-h-screen items-center justify-center text-sm text-muted">Cargando...</div>
          ) : isAuthenticated ? (
            <Navigate to="/modulos" replace />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/modulos" element={<ModulesPage />} />
        <Route element={<ModuleSidebarLayout />}>
          <Route path="/modulos/:moduleId" element={<ReportsPage />} />
          <Route
            path="/modulos/:moduleId/reportes/:reportId"
            element={<ReportViewerPage />}
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/modulos" replace />} />
    </Routes>
  )
}
