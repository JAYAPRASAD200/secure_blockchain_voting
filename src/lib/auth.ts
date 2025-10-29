'use client'

import { db } from './in-memory-db'
import Cookies from 'js-cookie'

export type UserRole = 'admin' | 'voter'

export interface AuthUser {
  id: string
  email: string
  role: UserRole
  name: string
}

// Cookie names and settings
const AUTH_TOKEN_COOKIE = 'auth-token'
const USER_ROLE_COOKIE = 'user-role'
const USER_DATA_COOKIE = 'user-data'
const COOKIE_MAX_AGE = 60 * 60 * 24 // 1 day in seconds

export default class AuthService {
  private static instance: AuthService
  private currentUser: AuthUser | null = null

  private constructor() {
    // Try to restore session from cookies
    if (typeof window !== 'undefined') {
      const savedUserData = Cookies.get(USER_DATA_COOKIE)
      if (savedUserData) {
        try {
          this.currentUser = JSON.parse(savedUserData)
        } catch (e) {
          this.clearCookies()
        }
      }
    }
  }

  private clearCookies() {
    Cookies.remove(AUTH_TOKEN_COOKIE)
    Cookies.remove(USER_ROLE_COOKIE)
    Cookies.remove(USER_DATA_COOKIE)
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  async register(email: string, password: string, role: UserRole): Promise<AuthUser> {
    if (!email || !password) {
      throw new Error('Email and password are required')
    }

    if (role === 'admin') {
      // Check if admin already exists
      const admins = db.getAdmins()
      if (admins.some(a => a.email === email)) {
        throw new Error('Admin account already exists')
      }
      db.addAdmin({ email, password })
    } else {
      // Check if voter already exists
      const voters = db.getVoters()
      if (voters.some(v => v.email === email)) {
        throw new Error('Voter account already exists')
      }
      const voterId = Math.random().toString(36).substring(2, 15)
      // Ensure password is passed as a required field
      const newVoter = {
        voterId,
        email,
        password // Add password explicitly
      }
      db.addVoter(newVoter)
    }

    return this.login(email, password)
  }

  async login(email: string, password: string): Promise<AuthUser> {
    if (!email || !password) {
      throw new Error('Email and password are required')
    }

    // Check admin credentials
    const admins = db.getAdmins()
    const admin = admins.find(a => a.email === email && a.password === password)
    if (admin) {
      const user: AuthUser = {
        id: email,
        email: admin.email,
        role: 'admin',
        name: admin.email.split('@')[0]
      }
      this.currentUser = user
      
      // Set auth cookies
      const token = Math.random().toString(36).substring(2) // Replace with proper token generation
      Cookies.set(AUTH_TOKEN_COOKIE, token, { expires: 1 })
      Cookies.set(USER_ROLE_COOKIE, 'admin', { expires: 1 })
      Cookies.set(USER_DATA_COOKIE, JSON.stringify(user), { expires: 1 })
      
      return user
    }

    // Check voter credentials
    const voters = db.getVoters()
    const voter = voters.find(v => v.email === email && v.password === password)
    if (voter) {
      const user: AuthUser = {
        id: voter.voterId,
        email: voter.email,
        role: 'voter',
        name: voter.email.split('@')[0]
      }
      this.currentUser = user
      
      // Set auth cookies
      const token = Math.random().toString(36).substring(2) // Replace with proper token generation
      Cookies.set(AUTH_TOKEN_COOKIE, token, { expires: 1 })
      Cookies.set(USER_ROLE_COOKIE, 'voter', { expires: 1 })
      Cookies.set(USER_DATA_COOKIE, JSON.stringify(user), { expires: 1 })
      
      return user
    }

    throw new Error('Invalid email or password')
  }

  async logout(): Promise<void> {
    // Clear the user from state and cookies
    this.currentUser = null
    this.clearCookies()
    
    // Redirect to login page
    window.location.href = '/'
  }

  getCurrentUser(): AuthUser | null {
    if (!this.currentUser) {
      const savedUserData = Cookies.get(USER_DATA_COOKIE)
      if (savedUserData) {
        try {
          this.currentUser = JSON.parse(savedUserData)
        } catch (e) {
          this.clearCookies()
        }
      }
    }
    return this.currentUser
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === 'admin'
  }

  isVoter(): boolean {
    return this.getCurrentUser()?.role === 'voter'
  }
}