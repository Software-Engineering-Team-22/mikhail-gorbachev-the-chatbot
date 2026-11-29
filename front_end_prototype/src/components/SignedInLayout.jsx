import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

// Wraps pages that need an account (history, settings): no side bar, redirects to sign in when signed out.
export default function SignedInLayout({ children }) {
  const { user } = useApp()
  const location = useLocation()
  if (!user) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />

  return (
    <div className="app">
      <main className="page">{children}</main>
    </div>
  )
}
