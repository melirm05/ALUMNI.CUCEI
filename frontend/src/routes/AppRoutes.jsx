
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'

// Páginas públicas
import InicioPage from '../features/inicio/pages/InicioPage'
import LoginPage from '../features/auth/pages/LoginPage'
import RegistroPage from '../features/auth/pages/RegistroPage'
import RegistroEgresadoPage from '../features/auth/pages/RegistroEgresadoPage'
import RegistroEmpresaPage from '../features/auth/pages/RegistroEmpresaPage'

// Paneles principales
import DashboardEgresadoPage from '../features/egresado/pages/DashboardEgresadoPage'
import DashboardEmpresaPage from '../features/reclutador/pages/DashboardEmpresaPage'
import PostulacionesEmpresaPage from '../features/reclutador/pages/PostulacionesEmpresaPage'
import DashboardAdminPage from '../features/admin/pages/DashboardAdminPage'

// Módulos del egresado
import OportunidadesPage from '../features/egresado/pages/OportunidadesPage'
import MisPostulacionesPage from '../features/egresado/pages/MisPostulacionesPage'
import PerfilEgresadoPage from '../features/egresado/pages/PerfilEgresadoPage'
import EncuestaAnualPage from '../features/egresado/pages/EncuestaAnualPage'

// Módulos administrativos
import EmpresasPage from '../features/admin/pages/EmpresasPage'
import EgresadosPage from '../features/admin/pages/EgresadosPage'
import PostulacionesPage from '../features/admin/pages/PostulacionesPage'
import SeguimientoPage from '../features/admin/pages/SeguimientoPage'
import UsuariosPage from '../features/admin/pages/UsuariosPage'
import ReportesPage from '../features/admin/pages/ReportesPage'
import AuditoriaPage from '../features/admin/pages/AuditoriaPage'

// Módulos de vacantes
import VacantesPage from '../features/vacantes/pages/VacantesPage'
import NuevaVacantePage from '../features/vacantes/pages/NuevaVacantePage'
import EditarVacantePage from '../features/vacantes/pages/EditarVacantePage'

function AppRoutes() {
  return (
    <Routes>
      {/* Páginas públicas */}
      <Route path="/" element={<InicioPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegistroPage />} />
      <Route path="/registro/egresado" element={<RegistroEgresadoPage />} />
      <Route path="/registro/empresa" element={<RegistroEmpresaPage />} />

      {/* Paneles principales */}
      <Route path="/egresado/dashboard" element={<ProtectedRoute role="egresado"><DashboardEgresadoPage /></ProtectedRoute>} />
      <Route path="/empresa/dashboard" element={<ProtectedRoute role="reclutador"><DashboardEmpresaPage /></ProtectedRoute>} />
      <Route path="/admin/dashboard" element={<ProtectedRoute role="administrador"><DashboardAdminPage /></ProtectedRoute>} />

      {/* Módulos del egresado */}
      <Route path="/egresado/oportunidades" element={<ProtectedRoute role="egresado"><OportunidadesPage /></ProtectedRoute>} />
<Route path="/egresado/postulaciones" element={<ProtectedRoute role="egresado"><MisPostulacionesPage /></ProtectedRoute>} />
<Route path="/egresado/perfil" element={<ProtectedRoute role="egresado"><PerfilEgresadoPage /></ProtectedRoute>} />
       <Route path="/egresado/encuesta" element={<ProtectedRoute role="egresado"><EncuestaAnualPage /></ProtectedRoute>} />

      {/* Administración */}
      <Route path="/admin/egresados" element={<ProtectedRoute role="administrador"><EgresadosPage /></ProtectedRoute>} />
      <Route path="/admin/empresas" element={<ProtectedRoute role="administrador"><EmpresasPage /></ProtectedRoute>} />
      <Route path="/admin/usuarios" element={<ProtectedRoute role="administrador"><UsuariosPage /></ProtectedRoute>} />
      <Route path="/admin/postulaciones" element={<ProtectedRoute role="administrador"><PostulacionesPage /></ProtectedRoute>} />
      <Route path="/admin/seguimiento" element={<ProtectedRoute role="administrador"><SeguimientoPage /></ProtectedRoute>} />
      <Route path="/admin/reportes" element={<ProtectedRoute role="administrador"><ReportesPage /></ProtectedRoute>} />
      <Route path="/admin/auditoria" element={<ProtectedRoute role="administrador"><AuditoriaPage /></ProtectedRoute>} />

      {/* Vacantes */}
      <Route path="/admin/vacantes" element={<ProtectedRoute role="administrador"><VacantesPage /></ProtectedRoute>} />
      <Route path="/admin/vacantes/nueva" element={<ProtectedRoute role="administrador"><NuevaVacantePage /></ProtectedRoute>} />
      <Route path="/admin/vacantes/editar/:id" element={<ProtectedRoute role="administrador"><EditarVacantePage /></ProtectedRoute>} />

      <Route path="/empresa/vacantes" element={<ProtectedRoute role="reclutador"><VacantesPage empresa /></ProtectedRoute>} />
      <Route path="/empresa/vacantes/nueva" element={<ProtectedRoute role="reclutador"><NuevaVacantePage empresa /></ProtectedRoute>} />
      <Route path="/empresa/vacantes/editar/:id" element={<ProtectedRoute role="reclutador"><EditarVacantePage empresa /></ProtectedRoute>} />

      <Route path="/empresa/postulaciones" element={<ProtectedRoute role="reclutador"><PostulacionesEmpresaPage /></ProtectedRoute>} />

      {/* Ruta no encontrada */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
