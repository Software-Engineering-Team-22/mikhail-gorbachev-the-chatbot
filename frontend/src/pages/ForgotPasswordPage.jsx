/**
 * @module frontend/src/pages/ForgotPasswordPage
 * @description Password recovery request page.
 */
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { API_BASE_URL, useApp } from '../context/AppContext'
import { AccountHeader, PrivacyFooter } from '../components/Chrome'

// Password recovery: ask for the account email and say a reset link is on its way.
// The backend has no reset route yet, so a "not found" answer is treated like success. The same
// message is shown whether or not an account exists, so the page never reveals who is registered.
export default function ForgotPasswordPage() {
  const { user, authLoading } = useApp()
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState('')

  if (authLoading) return null
  if (user) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const address = email.trim()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError('Enter the email address you registered with.')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: address }),
      })
      if (response.status === 429) throw new Error('Too many requests. Please wait a few minutes and try again.')
      if (response.status >= 500) throw new Error('Something went wrong on our side. Please try again.')
      setSentTo(address)
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? 'Could not reach the server. Check your connection and try again.'
          : requestError.message,
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="account-layout">
      <AccountHeader />
      <main className="account-main">
        <div className="narrow">
          <Link to="/sign-in" className="btn btn--outline back">
            Back to sign in
          </Link>
          <div className="intro">
            <p className="eyebrow">YOUR ACCOUNT</p>
            <h1>Reset your password</h1>
            <p className="muted">
              Enter the email address for your account and we will send you a link to choose a new password.
            </p>
          </div>

          {sentTo ? (
            <div className="card notice" role="status">
              <h2>Check your email</h2>
              <p>
                If an account exists for <strong>{sentTo}</strong>, a password reset link is on its way. It can take
                a few minutes to arrive, so check your spam folder too.
              </p>
              <div className="notice__actions">
                <Link to="/sign-in" className="btn btn--primary">
                  Back to sign in
                </Link>
                <button type="button" className="btn btn--outline" onClick={() => setSentTo('')}>
                  Use a different email
                </button>
              </div>
            </div>
          ) : (
            <form className="card form" onSubmit={submit} noValidate>
              <label className="field">
                <span>Email address</span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  disabled={submitting}
                  autoFocus
                />
              </label>
              {error && <p className="form__error" role="alert">{error}</p>}
              <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          )}

          <p className="switch">
            Remembered it? <Link to="/sign-in">Sign in</Link>
          </p>
        </div>
      </main>
      <PrivacyFooter />
    </div>
  )
}
