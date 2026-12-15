/**
 * @module frontend/src/pages/SignInPage
 * @description Existing-account sign-in page.
 */
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { API_BASE_URL, useApp } from '../context/AppContext'
import { AccountHeader, BackButton, PrivacyFooter } from '../components/Chrome'

export default function SignInPage() {
  const { user, signIn, authLoading } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (authLoading) return null
  if (user) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !password) {
      setError('Enter a valid email address and your password.')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Login failed.')
      }

      await signIn({ id: data.userId, email: data.email })
      navigate('/')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Login failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="account-layout">
      <AccountHeader />
      <main className="account-main">
        <div className="narrow">
          <BackButton className="back" />
          <div className="intro">
            <p className="eyebrow">YOUR ACCOUNT</p>
            <h1>Sign in</h1>
            <p className="muted">Access saved conversations and account settings.</p>
          </div>

          <form className="card form" onSubmit={submit} noValidate>
            <label className="field">
              <span>Email address</span>
              <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" disabled={submitting} />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" disabled={submitting} />
            </label>
            {error && <p className="form__error" role="alert">{error}</p>}
            <Link to="/forgot-password" state={{ email }} className="form__forgot">
              Forgot your password?
            </Link>
            <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="switch">
            Don’t have an account? <Link to="/register">Register</Link>
          </p>
          <p className="muted muted--small">Your history stays hidden until you sign in.</p>
        </div>
      </main>
      <PrivacyFooter />
    </div>
  )
}
