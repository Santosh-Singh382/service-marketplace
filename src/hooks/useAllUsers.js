// useAllUsers — fetches every user document for the admin management page.

import { useCallback, useEffect, useState } from 'react'
import { getAllUsers } from '../services/userService'

export const useAllUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getAllUsers()
      setUsers(data)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refetch()
  }, [refetch])

  return { users, loading, error, refetch }
}
