'use client'

import { useCallback, useEffect, useState } from 'react'
import AuthService from '@/lib/auth'

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const auth = AuthService.getInstance()

  useEffect(() => {
    // Check authentication status on mount
    setIsAuthenticated(auth.isAuthenticated())
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const user = await auth.login(email, password)
    setIsAuthenticated(true)
    return user
  }, [])

  const logout = useCallback(async () => {
    await auth.logout()
    setIsAuthenticated(false)
  }, [])

  const user = auth.getCurrentUser()
  const isAdmin = auth.isAdmin()
  const isVoter = auth.isVoter()

  return {
    isAuthenticated,
    isAdmin,
    isVoter,
    user,
    login,
    logout,
  }
}