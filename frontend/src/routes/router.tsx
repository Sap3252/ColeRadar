import { ADMIN_ROLE } from '@coleradar/shared'
import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { AdminPage } from '@/pages/admin/AdminPage'
import { AdminNoticesPage } from '@/pages/admin/notices/AdminNoticesPage'
import { DeactivatedNoticesPage } from '@/pages/admin/notices/DeactivatedNoticesPage'
import { EditNoticePage } from '@/pages/admin/notices/EditNoticePage'
import { NewNoticePage } from '@/pages/admin/notices/NewNoticePage'
import { AdminPlacesPage } from '@/pages/admin/places/AdminPlacesPage'
import { DeactivatedPlacesPage } from '@/pages/admin/places/DeactivatedPlacesPage'
import { EditPlacePage } from '@/pages/admin/places/EditPlacePage'
import { NewPlacePage } from '@/pages/admin/places/NewPlacePage'
import { AdminSessionsPage } from '@/pages/admin/sessions/AdminSessionsPage'
import { AdminUsersPage } from '@/pages/admin/users/AdminUsersPage'
import { HomePage } from '@/pages/HomePage'
import { LinePage } from '@/pages/LinePage'
import { LinesPage } from '@/pages/LinesPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlacesPage } from '@/pages/PlacesPage'
import { PlannerPage } from '@/pages/PlannerPage'
import { PrivacyPage } from '@/pages/PrivacyPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { StopPage } from '@/pages/StopPage'
import { StopsPage } from '@/pages/StopsPage'
import { GuestOnlyRoute } from './GuestOnlyRoute'
import { PATHS } from './paths'
import { ProtectedRoute } from './ProtectedRoute'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    // Si falla el propio layout (el encabezado o el pie), el error se muestra solo, sin él.
    errorElement: (
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-10">
        <RouteErrorPage />
      </div>
    ),
    children: [
      {
        // Si falla una pantalla, el error se muestra dentro del layout, para poder seguir navegando.
        errorElement: <RouteErrorPage />,
        children: [
          { path: PATHS.home, element: <HomePage /> },
          { path: PATHS.lines, element: <LinesPage /> },
          { path: PATHS.line, element: <LinePage /> },
          { path: PATHS.places, element: <PlacesPage /> },
          { path: PATHS.stops, element: <StopsPage /> },
          { path: PATHS.stop, element: <StopPage /> },
          { path: PATHS.planner, element: <PlannerPage /> },
          { path: PATHS.privacy, element: <PrivacyPage /> },
          {
            element: <GuestOnlyRoute />,
            children: [
              { path: PATHS.login, element: <LoginPage /> },
              { path: PATHS.register, element: <RegisterPage /> },
            ],
          },
          {
            element: <ProtectedRoute requiredRole={ADMIN_ROLE} />,
            children: [
              { path: PATHS.admin, element: <AdminPage /> },
              { path: PATHS.adminPlaces, element: <AdminPlacesPage /> },
              { path: PATHS.adminNewPlace, element: <NewPlacePage /> },
              { path: PATHS.adminEditPlace, element: <EditPlacePage /> },
              { path: PATHS.adminDeactivatedPlaces, element: <DeactivatedPlacesPage /> },
              { path: PATHS.adminNotices, element: <AdminNoticesPage /> },
              { path: PATHS.adminNewNotice, element: <NewNoticePage /> },
              { path: PATHS.adminEditNotice, element: <EditNoticePage /> },
              { path: PATHS.adminDeactivatedNotices, element: <DeactivatedNoticesPage /> },
              { path: PATHS.adminUsers, element: <AdminUsersPage /> },
              { path: PATHS.adminSessions, element: <AdminSessionsPage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
