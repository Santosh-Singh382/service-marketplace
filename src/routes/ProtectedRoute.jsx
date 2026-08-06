// ProtectedRoute — gates a route behind authentication.
// While auth state is being resolved, shows a loader instead of flashing the login page.

import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PageLoader from '../components/common/PageLoader'

const ProtectedRoute = () => {
  const { isAuthenticated, authReady } = useAuth()
  const location = useLocation()

  if (!authReady) return <PageLoader label="Checking your session…" />

  if (!isAuthenticated) {
    // Save the original location so we can redirect back after login.
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
