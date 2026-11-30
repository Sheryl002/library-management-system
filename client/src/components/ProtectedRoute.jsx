import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute({ children }) {
  const { token } = useAuth()
  const location = useLocation()

  if (!token) {
    // Remember where the person was going so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}