import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface AuthContextType {
  isAuthenticated: boolean
  organizationId: string | null
  organizationName: string | null
  userEmail: string | null
  login: (orgId: string, orgName: string, email?: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [organizationId, setOrganizationId] = useState<string | null>(null)
  const [organizationName, setOrganizationName] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)

  useEffect(() => {
    const storedAuth = localStorage.getItem('isAuthenticated')
    const storedOrgId = localStorage.getItem('organizationId')
    const storedOrgName = localStorage.getItem('organizationName')
    const storedEmail = localStorage.getItem('userEmail')

    if (storedAuth === 'true' && storedOrgId) {
      setIsAuthenticated(true)
      setOrganizationId(storedOrgId)
      setOrganizationName(storedOrgName)
      setUserEmail(storedEmail)
    }
  }, [])

  const login = (orgId: string, orgName: string, email?: string) => {
    setIsAuthenticated(true)
    setOrganizationId(orgId)
    setOrganizationName(orgName)
    setUserEmail(email || null)
    localStorage.setItem('isAuthenticated', 'true')
    localStorage.setItem('organizationId', orgId)
    localStorage.setItem('organizationName', orgName)
    if (email) {
      localStorage.setItem('userEmail', email)
    }
  }

  const logout = () => {
    setIsAuthenticated(false)
    setOrganizationId(null)
    setOrganizationName(null)
    setUserEmail(null)
    localStorage.removeItem('isAuthenticated')
    localStorage.removeItem('organizationId')
    localStorage.removeItem('organizationName')
    localStorage.removeItem('userEmail')
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, organizationId, organizationName, userEmail, login, logout }}>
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


