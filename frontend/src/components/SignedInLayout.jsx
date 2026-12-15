/**
 * @module frontend/src/components/SignedInLayout
 * @description Route layout that requires an authenticated account.
 */
import { Navigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

// Wraps pages that need an account (history, settings): no side bar, redirects to sign in when signed out.
export default function SignedInLayout({ children }) {
  const { user, authLoading } = useApp()

  // wait for the saved session to be restored, otherwise a page reload would bounce you to sign in
  if (authLoading) return null
  if (!user) return <Navigate to="/sign-in" replace />

  return (
    <div className="app">
      <main className="page">{children}</main>
    </div>
  )
}
