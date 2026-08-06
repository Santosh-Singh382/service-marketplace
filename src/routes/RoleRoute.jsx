// RoleRoute — gates a route to specific roles.
// Must be used as a child of <ProtectedRoute>.

import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PageLoader from '../components/common/PageLoader'
import { ROLES } from '../constants'

/**
 * @param {{ allowedRoles: string[] }} props
 *
 * Behaviour:
 *  - If the user's role is in `allowedRoles` → render children.
 *  - If authenticated but role is not allowed → redirect to the user's home dashboard.
 *  - If unauthenticated → ProtectedRoute (parent) handles it.
 */
const RoleRoute = ({ allowedRoles = [ROLES.CUSTOMER, ROLES.PROVIDER, ROLES.ADMIN] }) => {
  const { isAuthenticated, role, authReady } = useAuth()
  const location = useLocation()

  if (!authReady) return <PageLoader label="Verifying access…" />

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (!role || !allowedRoles.includes(role)) {
    // Send the user to the dashboard they DO have access to.
    const fallback =
      role === ROLES.ADMIN
        ? '/admin/dashboard'
        : role === ROLES.PROVIDER
        ? '/provider/dashboard'
        : '/customer/dashboard'
    return <Navigate to={fallback} replace />
  }

  return <Outlet />
}

export default RoleRoute
