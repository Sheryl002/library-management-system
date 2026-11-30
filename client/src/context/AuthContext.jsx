import { createContext, useContext, useState } from 'react'

const TOKEN_KEY = 'token'

const AuthContext = createContext(null)

function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken)

  function login(newToken) {
    try {
      localStorage.setItem(TOKEN_KEY, newToken)
    } catch {
      // Storage can be blocked; the token still lives in memory.
    }
    setToken(newToken)
  }

  function logout() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      // Nothing to remove if storage is blocked.
    }
    setToken(null)
  }

  const value = { token, isLoggedIn: Boolean(token), login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}