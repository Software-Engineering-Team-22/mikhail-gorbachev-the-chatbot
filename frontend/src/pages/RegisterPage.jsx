/**
 * @module frontend/src/pages/RegisterPage
 * @description New-account registration page.
 */
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { API_BASE_URL, useApp } from '../context/AppContext'
import { AccountHeader, BackButton, PrivacyFooter } from '../components/Chrome'

export default function RegisterPage() {
  const { user, authLoading } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (authLoading) return null
  if (user) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a valid email address.')
    if (password.length < 4) return setError('Choose a password with at least 4 characters.')
    if (password !== confirm) return setError('The two passwords do not match.')

    setSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed.')
      }
      navigate('/sign-in')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Registration failed.')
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
            <h1>Create your account</h1>
            <p className="muted">Save your conversations and manage your account.</p>
          </div>

          <form className="card form" onSubmit={submit} noValidate>
            <label className="field">
              <span>Email address</span>
              <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            </label>
            <label className="field">
              <span>Confirm password</span>
              <input type="password" placeholder="Re-enter your password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
            </label>
            {error && <p className="form__error" role="alert">{error}</p>}
            <button type="submit" className="btn btn--primary btn--block">
              Create account
            </button>
          </form>

          <p className="switch">
            Already have an account? <Link to="/sign-in">Sign in</Link>
          </p>
        </div>
      </main>
      <PrivacyFooter />
    </div>
  )
}
