// Hook — redirects authenticated users away from pages like /login or /register.

import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../constants'

/**
 * @param {string} [fallback] — explicit route to redirect to.
 *        If not provided, redirects to the role-based dashboard.
 */
const useRedirectIfAuthenticated = (fallback) => {
  const { isAuthenticated, role, authReady } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!authReady || !isAuthenticated) return

    const target =
      fallback ??
      (role === ROLES.ADMIN
        ? '/admin/dashboard'
        : role === ROLES.PROVIDER
        ? '/provider/dashboard'
        : '/customer/dashboard')

    navigate(target, { replace: true })
  }, [authReady, isAuthenticated, role, fallback, navigate])
}

export default useRedirectIfAuthenticated
