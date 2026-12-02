import { Routes, Route, Navigate } from 'react-router-dom'
import InicioPage from '../features/inicio/pages/InicioPage'
import LoginPage from '../features/auth/pages/LoginPage'
import RegistroPage from '../features/auth/pages/RegistroPage'
import RegistroEgresadoPage from '../features/auth/pages/RegistroEgresadoPage'
import RegistroEmpresaPage from '../features/auth/pages/RegistroEmpresaPage'
import DashboardEgresadoPage from '../features/egresado/pages/DashboardEgresadoPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<InicioPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegistroPage />} />
      <Route path="/registro/egresado" element={<RegistroEgresadoPage />} />
      <Route path="/registro/empresa" element={<RegistroEmpresaPage />} />
      <Route path="/egresado/dashboard" element={<DashboardEgresadoPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
