
import { Routes, Route, Navigate } from 'react-router-dom'

// Páginas públicas
import InicioPage from '../features/inicio/pages/InicioPage'
import LoginPage from '../features/auth/pages/LoginPage'
import RegistroPage from '../features/auth/pages/RegistroPage'
import RegistroEgresadoPage from '../features/auth/pages/RegistroEgresadoPage'
import RegistroEmpresaPage from '../features/auth/pages/RegistroEmpresaPage'

// Paneles principales
import DashboardEgresadoPage from '../features/egresado/pages/DashboardEgresadoPage'
import DashboardEmpresaPage from '../features/reclutador/pages/DashboardEmpresaPage'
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
      <Route path="/egresado/dashboard" element={<DashboardEgresadoPage />} />
      <Route path="/empresa/dashboard" element={<DashboardEmpresaPage />} />
      <Route path="/admin/dashboard" element={<DashboardAdminPage />} />

      {/* Módulos del egresado */}
      <Route path="/egresado/oportunidades" element={<OportunidadesPage />} />
<Route path="/egresado/postulaciones" element={<MisPostulacionesPage />} />
<Route path="/egresado/perfil" element={<PerfilEgresadoPage />} />
       <Route path="/egresado/encuesta" element={<EncuestaAnualPage />} />

      {/* Administración */}
      <Route path="/admin/egresados" element={<EgresadosPage />} />
      <Route path="/admin/empresas" element={<EmpresasPage />} />
      <Route path="/admin/usuarios" element={<UsuariosPage />} />
      <Route path="/admin/postulaciones" element={<PostulacionesPage />} />
      <Route path="/admin/seguimiento" element={<SeguimientoPage />} />
      <Route path="/admin/reportes" element={<ReportesPage />} />
      <Route path="/admin/auditoria" element={<AuditoriaPage />} />

      {/* Vacantes */}
      <Route path="/admin/vacantes" element={<VacantesPage />} />
      <Route path="/admin/vacantes/nueva" element={<NuevaVacantePage />} />
      <Route path="/admin/vacantes/editar/:id" element={<EditarVacantePage />} />

      {/* Ruta no encontrada */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
