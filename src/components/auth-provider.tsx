'use client'

import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react'
import type { AuthUser } from '@/lib/auth'
import AuthService from '@/lib/auth'
import { usePathname, useRouter } from 'next/navigation'

interface AuthContextType {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, role: 'admin' | 'voter') => Promise<void>
  logout: () => Promise<void>
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: PropsWithChildren) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const auth = AuthService.getInstance()

  // Check authentication status when the app loads
  useEffect(() => {
    const currentUser = auth.getCurrentUser()
    setUser(currentUser)
    setIsLoading(false)

    // Redirect if not authenticated and trying to access protected routes
    if (!currentUser && (pathname?.startsWith('/admin') || pathname?.startsWith('/voter'))) {
      router.push('/')
    }

    // Redirect if authenticated user tries to access wrong role's routes
    if (currentUser) {
      if (currentUser.role === 'admin' && pathname?.startsWith('/voter')) {
        router.push('/admin/dashboard')
      } else if (currentUser.role === 'voter' && pathname?.startsWith('/admin')) {
        router.push('/voter/dashboard')
      }
    }
  }, [pathname])

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true)
      const user = await auth.login(email, password)
      setUser(user)

      // Redirect to appropriate dashboard
      if (user.role === 'admin') {
        router.push('/admin/dashboard')
      } else {
        router.push('/voter/dashboard')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (email: string, password: string, role: 'admin' | 'voter') => {
    try {
      setIsLoading(true)
      const user = await auth.register(email, password, role)
      setUser(user)

      // Redirect to appropriate dashboard
      if (user.role === 'admin') {
        router.push('/admin/dashboard')
      } else {
        router.push('/voter/dashboard')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      setIsLoading(true)
      await auth.logout()
      setUser(null)
      router.push('/')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}